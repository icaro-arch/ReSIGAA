import { inferCourseMeta } from '@/src/core/course-meta';
import { normalizeSpace } from '@/src/recon/util';
import {
  computeEffectiveStatuses,
  extractExprCodes,
  formatCourseDisplayName,
  parseRequirementExpr,
} from './prereq-engine';
import type {
  CatalogCourseItem,
  CourseNature,
  CurriculumCatalogCache,
  CurriculumCourse,
  CurriculumEdge,
  CurriculumGoals,
  ProgressoCursoModel,
  RawCourseStatus,
} from './types';

function stripAccents(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function normalizeTextKey(value: string): string {
  return stripAccents(normalizeSpace(value)).toUpperCase();
}

export function extractEstruturaCodigo(raw: string): string {
  const clean = normalizeSpace(raw);
  if (!clean) return '';
  // Ex.: "2024.1 - 2024.1" -> "2024.1" (ou "2024.1 - 2024.1 (Vigência)" -> primeiro código)
  const firstPart = clean.split(/\s+-\s+/)[0]?.trim() || clean;
  return firstPart.toUpperCase();
}

export function buildCurriculumCacheKey(curso: string, matriz: string, estrutura: string): string {
  const estCode = extractEstruturaCodigo(estrutura);
  const cursoKey = normalizeTextKey(curso);
  // Em `dados_progresso_discente.jsf`, matriz vem como "MTN - BACHARELADO".
  // No relatório de Estrutura Curricular, vem "ENGENHARIA DE COMPUTAÇÃO - FORTALEZA - Presencial - MTN - BACHARELADO".
  // Pegamos os últimos 2 segmentos quando houver " - " longo para manter paridade.
  const matrizParts = normalizeTextKey(matriz)
    .split(/\s+-\s+/)
    .filter(Boolean);
  const matrizTail = matrizParts.length >= 2 ? matrizParts.slice(-2).join(' - ') : matrizParts.join(' - ');
  return `${cursoKey}::${matrizTail}::${estCode}`;
}

export function buildPlanStorageKey(matricula: string, curso: string, estrutura: string): string {
  const mat = normalizeSpace(matricula).replace(/[^A-Za-z0-9_-]/g, '') || 'anon';
  const cur = normalizeTextKey(curso).replace(/[^A-Z0-9]+/g, '_').slice(0, 40) || 'curso';
  const est = extractEstruturaCodigo(estrutura).replace(/[^A-Z0-9._-]+/g, '') || 'curr';
  return `${mat}::${cur}::${est}`;
}

function parseIntegerHours(raw: string | null | undefined): number {
  if (!raw) return 0;
  const m = raw.match(/(\d+)\s*(?:h|hrs|hora|horas)?\b/i);
  return m?.[1] ? Number.parseInt(m[1], 10) : 0;
}

function parseRawStatusFromRect(rect: Element | null): RawCourseStatus {
  if (!rect) return 'a_cursar';
  const cls = rect.getAttribute('class') ?? '';
  if (/\bcursado\b/.test(cls)) return 'cursado';
  if (/\bcursando\b/.test(cls)) return 'cursando';
  return 'a_cursar';
}

function extractDescFields(descEl: Element): Map<string, string> {
  const fields = new Map<string, string>();
  const paragraphs = descEl.querySelectorAll('p');
  for (const p of paragraphs) {
    const labelEl = p.querySelector('b, strong');
    const rawLabel = normalizeTextKey(labelEl?.textContent ?? '').replace(/:$/, '');
    if (!rawLabel) continue;
    const fullText = normalizeSpace(p.textContent);
    const labelText = normalizeSpace(labelEl?.textContent);
    const val = normalizeSpace(fullText.slice(labelText.length).replace(/^:\s*/, ''));
    fields.set(rawLabel, val);
  }
  return fields;
}

function splitCodeAndName(rawComponente: string): { codigo: string; nome: string } {
  const clean = normalizeSpace(rawComponente);
  const match = clean.match(/^([A-Z]{2,6}\d{2,5}[A-Z]?)\s*-\s*(.+)$/i);
  if (match?.[1] && match[2]) {
    return { codigo: match[1].toUpperCase(), nome: normalizeSpace(match[2]) };
  }
  const codeOnly = clean.match(/^([A-Z]{2,6}\d{2,5}[A-Z]?)\b/i);
  return {
    codigo: codeOnly?.[1] ? codeOnly[1].toUpperCase() : clean.toUpperCase(),
    nome: clean,
  };
}

function addCourseIntoMap(
  coursesMap: Map<string, CurriculumCourse>,
  incoming: CurriculumCourse,
): void {
  const existing = coursesMap.get(incoming.codigo);
  if (!existing) {
    coursesMap.set(incoming.codigo, incoming);
    return;
  }
  // Preserva melhor status já observado (cursado > cursando > a_cursar)
  const rank: Record<RawCourseStatus, number> = { cursado: 3, cursando: 2, a_cursar: 1 };
  const rawStatus = rank[incoming.rawStatus] > rank[existing.rawStatus] ? incoming.rawStatus : existing.rawStatus;
  coursesMap.set(incoming.codigo, {
    ...existing,
    ...incoming,
    rawStatus,
    prereqRaw: incoming.prereqRaw || existing.prereqRaw,
    coreqRaw: incoming.coreqRaw || existing.coreqRaw,
    equivRaw: incoming.equivRaw || existing.equivRaw,
    prereqExpr: incoming.prereqExpr ?? existing.prereqExpr,
    coreqExpr: incoming.coreqExpr ?? existing.coreqExpr,
    prereqCodes: incoming.prereqCodes.length > 0 ? incoming.prereqCodes : existing.prereqCodes,
    coreqCodes: incoming.coreqCodes.length > 0 ? incoming.coreqCodes : existing.coreqCodes,
    equivCodes: incoming.equivCodes.length > 0 ? incoming.equivCodes : existing.equivCodes,
    svgId: incoming.svgId ?? existing.svgId,
  });
}

function parseDescContainer(
  doc: Document,
  containerSelector: string,
  natureza: CourseNature,
  coursesMap: Map<string, CurriculumCourse>,
): void {
  const container = doc.querySelector(containerSelector);
  if (!container) return;

  const descEls = container.querySelectorAll('.descricaoComponente');
  for (const descEl of descEls) {
    const id = descEl.getAttribute('id') ?? '';
    // Ex.: desc_g_periodo_1_cc_75580417 ou desc_g_optativo_cc_12345
    const idMatch = id.match(/^desc_g_(?:periodo_(\d+)_)?cc_(\d+)$/);
    const ccId = idMatch?.[2];
    const periodFromId = idMatch?.[1] ? Number.parseInt(idMatch[1], 10) : 0;

    const fields = extractDescFields(descEl);
    const compRaw = fields.get('COMPONENTE') ?? '';
    if (!compRaw) continue;

    const { codigo, nome } = splitCodeAndName(compRaw);
    const ch = parseIntegerHours(fields.get('CARGA HORARIA'));
    const periodText = fields.get('PERIODO') ?? '';
    const periodParsed = periodText.match(/(\d+)/);
    const periodo = periodParsed?.[1] ? Number.parseInt(periodParsed[1], 10) : periodFromId;

    const prereqRaw = fields.get('PRE-REQUISITOS') ?? '';
    const coreqRaw = fields.get('CO-REQUISITOS') ?? '';

    const rectSelector = ccId
      ? periodFromId
        ? `#rect_periodo_${periodFromId}_cc_${ccId}`
        : `g[id$="_cc_${ccId}"] rect:not(.rect_trans)`
      : '';
    const rectEl = rectSelector ? doc.querySelector(rectSelector) : null;
    const rawStatus = parseRawStatusFromRect(rectEl);

    const prereqExpr = parseRequirementExpr(prereqRaw);
    const coreqExpr = parseRequirementExpr(coreqRaw);

    addCourseIntoMap(coursesMap, {
      codigo,
      nome,
      displayName: formatCourseDisplayName(nome),
      ch,
      periodo,
      natureza,
      rawStatus,
      effectiveStatus: rawStatus === 'cursado' ? 'cursado' : rawStatus === 'cursando' ? 'cursando' : 'bloqueado',
      svgId: ccId,
      prereqRaw,
      coreqRaw,
      equivRaw: '',
      prereqExpr,
      coreqExpr,
      equivCodes: [],
      prereqCodes: extractExprCodes(prereqExpr),
      coreqCodes: extractExprCodes(coreqExpr),
      areaMeta: inferCourseMeta(codigo, nome),
    });
  }
}

export function buildCurriculumEdges(courses: CurriculumCourse[], doc?: Document): CurriculumEdge[] {
  const edgeMap = new Map<string, CurriculumEdge>();
  const bySvgId = new Map<string, string>();
  const byCode = new Map<string, CurriculumCourse>();

  for (const c of courses) {
    byCode.set(c.codigo, c);
    if (c.svgId) bySvgId.set(c.svgId, c.codigo);
  }

  for (const c of courses) {
    for (const pre of c.prereqCodes) {
      if (!byCode.has(pre) || pre === c.codigo) continue;
      const key = `pre:${pre}->${c.codigo}`;
      edgeMap.set(key, { from: pre, to: c.codigo, kind: 'pre' });
    }
    for (const co of c.coreqCodes) {
      if (!byCode.has(co) || co === c.codigo) continue;
      const key = `co:${co}->${c.codigo}`;
      edgeMap.set(key, { from: co, to: c.codigo, kind: 'co' });
    }
  }

  // Fallback complementar para ligações desenhadas no SVG do SIGAA
  if (doc) {
    const polylines = doc.querySelectorAll('svg#progressoObrigatorias polyline[id^="line_cc_"]');
    for (const line of polylines) {
      const id = line.getAttribute('id') ?? '';
      const match = id.match(/^line_cc_(\d+)_(pre|co)_(\d+)$/);
      if (!match?.[1] || !match[3]) continue;
      const targetCode = bySvgId.get(match[1]);
      const sourceCode = bySvgId.get(match[3]);
      const kind = match[2] === 'co' ? 'co' : 'pre';
      if (!targetCode || !sourceCode || targetCode === sourceCode) continue;
      const key = `${kind}:${sourceCode}->${targetCode}`;
      if (!edgeMap.has(key)) {
        edgeMap.set(key, { from: sourceCode, to: targetCode, kind });
      }
    }
  }

  return [...edgeMap.values()];
}

export function computeCurriculumStats(courses: CurriculumCourse[]) {
  let obrigatoriaTotalCh = 0;
  let obrigatoriaConcluidaCh = 0;
  let obrigatoriaEmCursoCh = 0;
  let optativaConcluidaCh = 0;
  let optativaEmCursoCh = 0;

  for (const c of courses) {
    if (c.natureza === 'OBRIGATORIA') {
      obrigatoriaTotalCh += c.ch;
      if (c.rawStatus === 'cursado') obrigatoriaConcluidaCh += c.ch;
      else if (c.rawStatus === 'cursando') obrigatoriaEmCursoCh += c.ch;
    } else {
      if (c.rawStatus === 'cursado') optativaConcluidaCh += c.ch;
      else if (c.rawStatus === 'cursando') optativaEmCursoCh += c.ch;
    }
  }

  return {
    obrigatoriaTotalCh,
    obrigatoriaConcluidaCh,
    obrigatoriaEmCursoCh,
    optativaConcluidaCh,
    optativaEmCursoCh,
  };
}

export function parseProgressoCurso(doc: Document): ProgressoCursoModel {
  const form = doc.querySelector('form[action*="dados_progresso_discente"]') ?? doc;
  const studentRows = form.querySelectorAll('table.formulario tr');

  let matricula = '';
  let nome = '';
  let curso = '';
  let matriz = '';
  let estrutura = '';

  for (const tr of studentRows) {
    const th = normalizeTextKey(tr.querySelector('th')?.textContent ?? '').replace(/:$/, '');
    const td = normalizeSpace(tr.querySelector('td')?.textContent);
    if (!th || !td) continue;
    if (th.startsWith('MATRICULA')) matricula = td;
    else if (th.startsWith('DISCENTE')) nome = td;
    else if (th === 'CURSO') curso = td;
    else if (th.startsWith('MATRIZ CURRICULAR')) matriz = td;
    else if (th.startsWith('ESTRUTURA CURRICULAR')) estrutura = td;
  }

  const portalLink = doc.querySelector<HTMLAnchorElement>('a[href*="verPortalDiscente"]');
  const portalHref = portalLink?.getAttribute('href') ?? '/sigaa/verPortalDiscente.do';

  const coursesMap = new Map<string, CurriculumCourse>();
  parseDescContainer(doc, '#descricaoComponenteObrigatorio', 'OBRIGATORIA', coursesMap);
  parseDescContainer(doc, '#descricaoComponenteOptativo', 'OPTATIVA', coursesMap);

  // Fallback caso alguma disciplina no SVG não tenha div desc_*
  const svgGroups = doc.querySelectorAll('svg#progressoObrigatorias g[id^="g_periodo_"]');
  const periodSet = new Set<number>();

  for (const g of svgGroups) {
    const id = g.getAttribute('id') ?? '';
    const pHeader = id.match(/^g_periodo_(\d+)$/);
    if (pHeader?.[1]) {
      periodSet.add(Number.parseInt(pHeader[1], 10));
      continue;
    }
    const cMatch = id.match(/^g_periodo_(\d+)_cc_(\d+)$/);
    if (!cMatch?.[1] || !cMatch[2]) continue;
    const periodo = Number.parseInt(cMatch[1], 10);
    const ccId = cMatch[2];
    periodSet.add(periodo);

    const codeText = normalizeSpace(g.querySelector('text')?.textContent).toUpperCase();
    if (!codeText || coursesMap.has(codeText)) continue;
    const rawStatus = parseRawStatusFromRect(g.querySelector('rect:not(.rect_trans)'));
    addCourseIntoMap(coursesMap, {
      codigo: codeText,
      nome: codeText,
      displayName: codeText,
      ch: 0,
      periodo,
      natureza: 'OBRIGATORIA',
      rawStatus,
      effectiveStatus: rawStatus === 'cursado' ? 'cursado' : rawStatus === 'cursando' ? 'cursando' : 'bloqueado',
      svgId: ccId,
      prereqRaw: '',
      coreqRaw: '',
      equivRaw: '',
      prereqExpr: null,
      coreqExpr: null,
      equivCodes: [],
      prereqCodes: [],
      coreqCodes: [],
      areaMeta: inferCourseMeta(codeText, codeText),
    });
  }

  const computedCourses = computeEffectiveStatuses([...coursesMap.values()]);
  for (const c of computedCourses) {
    if (c.natureza === 'OBRIGATORIA' && c.periodo > 0) periodSet.add(c.periodo);
  }
  const periods = [...periodSet].sort((a, b) => a - b);
  const edges = buildCurriculumEdges(computedCourses, doc);

  return {
    student: {
      matricula,
      nome,
      curso,
      matriz,
      estrutura,
      portalHref,
    },
    periods,
    courses: computedCourses,
    edges,
    goals: {},
    catalogSyncedAt: null,
    stats: computeCurriculumStats(computedCourses),
  };
}

function parseComponentTitleAndCh(cellText: string): { nome: string; ch: number } {
  const clean = normalizeSpace(cellText);
  // Ex.: "CÁLCULO FUNDAMENTAL I - 64h (4cr) - 1 período letivo"
  const m = clean.match(/^(.*?)\s*-\s*(\d+)\s*h\b/i);
  if (m?.[1] && m[2]) {
    return {
      nome: normalizeSpace(m[1]),
      ch: Number.parseInt(m[2], 10),
    };
  }
  return { nome: clean, ch: 0 };
}

function parseDetailedCh(cellText: string): number {
  const clean = normalizeSpace(cellText);
  const matches = [...clean.matchAll(/(\d+)\s*h\b/gi)];
  if (matches.length === 0) return 0;
  let total = 0;
  for (const m of matches) {
    total += m[1] ? Number.parseInt(m[1], 10) : 0;
  }
  return total;
}

/**
 * Faz o parse de uma página de relatório da Estrutura Curricular (`/sigaa/graduacao/curriculo/...`)
 * extraindo metas de carga horária e todas as disciplinas obrigatórias e optativas.
 */
export function parseEstruturaCurricularDoc(doc: Document): CurriculumCatalogCache | null {
  const relatorio = doc.querySelector('#relatorio');
  if (!relatorio) return null;

  const mainTable = relatorio.querySelector('table.formulario');
  if (!mainTable) return null;

  let codigoEstrutura = '';
  let matrizCurricular = '';
  const goals: CurriculumGoals = {};

  const topRows = mainTable.querySelectorAll('tbody > tr');
  for (const tr of topRows) {
    const th = normalizeTextKey(tr.querySelector(':scope > th')?.textContent ?? '').replace(/:$/, '');
    const td = tr.querySelector(':scope > td');
    const tdText = normalizeSpace(td?.textContent);
    if (!th || !tdText) continue;

    if (th === 'CODIGO') {
      codigoEstrutura = extractEstruturaCodigo(tdText);
    } else if (th.startsWith('MATRIZ CURRICULAR')) {
      matrizCurricular = tdText;
    } else if (th === 'CARGA HORARIA') {
      const innerTd = td?.querySelector('td');
      const total = parseIntegerHours(innerTd?.textContent ?? tdText);
      if (total > 0) goals.totalMinimaCh = total;
    } else if (th.startsWith('CARGA HORARIA OBRIGATORIA DE ATIVIDADE')) {
      const ch = parseIntegerHours(tdText);
      if (ch > 0) goals.atividadeEspecificaCh = ch;
    } else if (th.startsWith('CARGA HORARIA OBRIGATORIA')) {
      const ch = parseIntegerHours(tdText);
      if (ch > 0) goals.obrigatoriaCh = ch;
    } else if (th.startsWith('CARGA HORARIA OPTATIVA MINIMA')) {
      const ch = parseIntegerHours(tdText);
      if (ch > 0) goals.optativaMinimaCh = ch;
    } else if (th.startsWith('CARGA HORARIA MAXIMA DE COMPONENTES CURRICULARES OPTATIVOS LIVRES')) {
      const ch = parseIntegerHours(tdText);
      if (ch > 0) goals.optativaLivreMaxCh = ch;
    }
  }

  if (!codigoEstrutura && !matrizCurricular) return null;

  const subTables = relatorio.querySelectorAll('table.subFormulario');
  const coursesByCode = new Map<string, CatalogCourseItem>();

  for (const sub of subTables) {
    const captionText = normalizeTextKey(sub.querySelector('caption')?.textContent ?? '');
    const defaultNatureza: CourseNature = captionText.includes('OPTATIVO') ? 'OPTATIVA' : 'OBRIGATORIA';

    let currentPeriodo = 0;
    const rows = sub.querySelectorAll('tr');
    for (const tr of rows) {
      if (tr.classList.contains('tituloRelatorio')) {
        const pMatch = normalizeSpace(tr.textContent).match(/(\d+)/);
        if (pMatch?.[1]) currentPeriodo = Number.parseInt(pMatch[1], 10);
        continue;
      }
      if (!tr.classList.contains('componentes')) continue;

      const tds = Array.from(tr.querySelectorAll('td'));
      if (tds.length < 8) continue;

      const codigo = normalizeSpace(tds[0]?.textContent).toUpperCase();
      if (!codigo) continue;

      const { nome, ch: titleCh } = parseComponentTitleAndCh(tds[1]?.textContent ?? '');
      const ch = titleCh > 0 ? titleCh : parseDetailedCh(tds[2]?.textContent ?? '');
      const natText = normalizeTextKey(tds[4]?.textContent ?? '');
      const natureza: CourseNature = natText.includes('OPTATIV')
        ? 'OPTATIVA'
        : natText.includes('OBRIGATOR')
          ? 'OBRIGATORIA'
          : defaultNatureza;

      const prereqRaw = normalizeSpace(tds[5]?.textContent);
      const equivRaw = normalizeSpace(tds[6]?.textContent);
      const coreqRaw = normalizeSpace(tds[7]?.textContent);

      coursesByCode.set(codigo, {
        codigo,
        nome,
        displayName: formatCourseDisplayName(nome),
        ch,
        periodo: currentPeriodo,
        natureza,
        prereqRaw,
        coreqRaw,
        equivRaw,
      });
    }
  }

  if (coursesByCode.size === 0) return null;

  const matrizParts = normalizeTextKey(matrizCurricular).split(/\s+-\s+/).filter(Boolean);
  const cursoPart = matrizParts[0] ?? '';
  const key = buildCurriculumCacheKey(cursoPart, matrizCurricular, codigoEstrutura);

  return {
    key,
    codigoEstrutura,
    matrizCurricular,
    syncedAt: Date.now(),
    goals,
    courses: [...coursesByCode.values()],
  };
}
