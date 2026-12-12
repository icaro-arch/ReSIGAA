import { browser } from 'wxt/browser';
import { inferCourseMeta } from '@/src/core/course-meta';
import { normalizeSpace } from '@/src/recon/util';
import {
  buildCurriculumCacheKey,
  buildCurriculumEdges,
  computeCurriculumStats,
  extractEstruturaCodigo,
  normalizeTextKey,
  parseEstruturaCurricularDoc,
} from './parser';
import {
  computeEffectiveStatuses,
  extractExprCodes,
  parseRequirementExpr,
} from './prereq-engine';
import type {
  CurriculumCatalogCache,
  CurriculumCourse,
  PlannerSemester,
  PlannerStore,
  ProgressoCursoModel,
  SavedPlan,
} from './types';

export const DEFAULT_PLAN_MAX_CH = 384;
const CATALOG_STORAGE_PREFIX = 'sigaa_progresso_catalog_v1::';
const PLANNER_STORAGE_PREFIX = 'sigaa_progresso_planner_v1::';
const DEFAULT_CURRICULO_LIST_URL = '/sigaa/graduacao/curriculo/lista.jsf?aba=consultas';

let activeSyncPromise: Promise<CurriculumCatalogCache> | null = null;

async function storageGet<T>(key: string): Promise<T | null> {
  try {
    const res = await browser.storage.local.get(key);
    if (res && key in res && res[key] !== undefined) {
      return res[key] as T;
    }
  } catch {
    // Fallback abaixo para ambientes de teste ou restrição de contexto
  }
  try {
    const raw = globalThis.localStorage?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

async function storageSet<T>(key: string, value: T): Promise<void> {
  try {
    await browser.storage.local.set({ [key]: value });
  } catch {
    // Fallback para localStorage
  }
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value));
  } catch {
    // Ignora quota/ausência de localStorage
  }
}

export async function loadCurriculumCatalog(
  curso: string,
  matriz: string,
  estrutura: string,
): Promise<CurriculumCatalogCache | null> {
  const key = buildCurriculumCacheKey(curso, matriz, estrutura);
  return storageGet<CurriculumCatalogCache>(`${CATALOG_STORAGE_PREFIX}${key}`);
}

export async function saveCurriculumCatalog(catalog: CurriculumCatalogCache): Promise<void> {
  await storageSet(`${CATALOG_STORAGE_PREFIX}${catalog.key}`, catalog);
}

/**
 * Captura passivamente o relatório de Estrutura Curricular caso o usuário visite
 * a tela no SIGAA em modo Nível 1 (`relatorio`), alimentando o cache local.
 */
export async function tryPassiveCaptureEstruturaCurricular(
  doc: Document,
): Promise<CurriculumCatalogCache | null> {
  const catalog = parseEstruturaCurricularDoc(doc);
  if (!catalog) return null;
  await saveCurriculumCatalog(catalog);
  return catalog;
}

export function mergeCatalogIntoModel(
  model: ProgressoCursoModel,
  catalog: CurriculumCatalogCache,
): ProgressoCursoModel {
  const titlesByCode = new Map<string, string>();
  for (const c of model.courses) titlesByCode.set(c.codigo, c.displayName);
  for (const c of catalog.courses) {
    if (!titlesByCode.has(c.codigo)) titlesByCode.set(c.codigo, c.displayName);
  }

  const byCode = new Map<string, CurriculumCourse>();
  for (const c of model.courses) {
    byCode.set(c.codigo, { ...c });
  }

  for (const item of catalog.courses) {
    const existing = byCode.get(item.codigo);
    const prereqRaw = item.prereqRaw || existing?.prereqRaw || '';
    const coreqRaw = item.coreqRaw || existing?.coreqRaw || '';
    const equivRaw = item.equivRaw || existing?.equivRaw || '';

    const prereqExpr = parseRequirementExpr(prereqRaw, titlesByCode);
    const coreqExpr = parseRequirementExpr(coreqRaw, titlesByCode);
    const equivExpr = parseRequirementExpr(equivRaw, titlesByCode);

    if (existing) {
      byCode.set(item.codigo, {
        ...existing,
        ch: existing.ch > 0 ? existing.ch : item.ch,
        periodo: existing.periodo > 0 ? existing.periodo : item.periodo,
        prereqRaw,
        coreqRaw,
        equivRaw,
        prereqExpr: prereqExpr ?? existing.prereqExpr,
        coreqExpr: coreqExpr ?? existing.coreqExpr,
        prereqCodes: prereqExpr ? extractExprCodes(prereqExpr) : existing.prereqCodes,
        coreqCodes: coreqExpr ? extractExprCodes(coreqExpr) : existing.coreqCodes,
        equivCodes: extractExprCodes(equivExpr),
      });
    } else {
      byCode.set(item.codigo, {
        codigo: item.codigo,
        nome: item.nome,
        displayName: item.displayName,
        ch: item.ch,
        periodo: item.periodo,
        natureza: item.natureza,
        rawStatus: 'a_cursar',
        effectiveStatus: 'bloqueado',
        prereqRaw,
        coreqRaw,
        equivRaw,
        prereqExpr,
        coreqExpr,
        equivCodes: extractExprCodes(equivExpr),
        prereqCodes: extractExprCodes(prereqExpr),
        coreqCodes: extractExprCodes(coreqExpr),
        areaMeta: inferCourseMeta(item.codigo, item.nome),
      });
    }
  }

  const courses = computeEffectiveStatuses([...byCode.values()]);
  const periodSet = new Set(model.periods);
  for (const c of courses) {
    if (c.natureza === 'OBRIGATORIA' && c.periodo > 0) periodSet.add(c.periodo);
  }

  return {
    ...model,
    periods: [...periodSet].sort((a, b) => a - b),
    courses,
    edges: buildCurriculumEdges(courses),
    goals: { ...model.goals, ...catalog.goals },
    catalogSyncedAt: catalog.syncedAt,
    stats: computeCurriculumStats(courses),
  };
}

function parseDetachedHtml(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html');
}

function resolveSameOriginAction(form: HTMLFormElement, baseUrl: string): string {
  const rawAction = form.getAttribute('action') || baseUrl;
  const parsed = new URL(rawAction, globalThis.location?.origin ?? 'https://si3.ufc.br');
  if (globalThis.location?.origin && parsed.origin !== globalThis.location.origin) {
    throw new Error('Ação fora da origem do SIGAA bloqueada por segurança.');
  }
  return parsed.toString();
}

function collectHiddenInputs(form: HTMLFormElement): URLSearchParams {
  const params = new URLSearchParams();
  const hiddens = form.querySelectorAll<HTMLInputElement>('input[type="hidden"][name]');
  for (const input of hiddens) {
    params.set(input.name, input.value);
  }
  return params;
}

/**
 * Extrai pares chave/valor do atributo `onclick="jsfcljs(form, {'k':'v',...}, '')"` sem usar `eval`.
 */
export function parseJsfcljsParams(onclick: string): Array<[string, string]> {
  const pairs: Array<[string, string]> = [];
  const objMatch = onclick.match(/jsfcljs\([^,]+,\s*\{([\s\S]*?)\}/);
  if (objMatch?.[1]) {
    const kvRegex = /['"]([^'"]+)['"]\s*:\s*['"]([^'"]*)['"]/g;
    let m: RegExpExecArray | null;
    while ((m = kvRegex.exec(objMatch[1])) !== null) {
      if (m[1] !== undefined) pairs.push([m[1], m[2] ?? '']);
    }
    return pairs;
  }
  const strMatch = onclick.match(/jsfcljs\([^,]+,\s*['"]([^'"]+)['"]/);
  if (strMatch?.[1]) {
    const tokens = strMatch[1].split(',');
    for (let i = 0; i + 1 < tokens.length; i += 2) {
      const k = tokens[i];
      const v = tokens[i + 1];
      if (k !== undefined && v !== undefined) pairs.push([k, v]);
    }
  }
  return pairs;
}

function scoreCourseOption(optionText: string, cursoNorm: string): number {
  const optNorm = normalizeTextKey(optionText);
  if (!optNorm || optNorm.includes('SELECIONE')) return -1;
  if (optNorm === cursoNorm) return 100;
  if (optNorm.startsWith(`${cursoNorm}/`) || optNorm.startsWith(`${cursoNorm} -`)) return 90;
  if (optNorm.includes(cursoNorm)) return 70;
  const words = cursoNorm.split(/\s+/).filter((w) => w.length > 2);
  if (words.length > 0 && words.every((w) => optNorm.includes(w))) return 50;
  return 0;
}

function pickBestResultRow(
  rows: HTMLTableRowElement[],
  estruturaCode: string,
  matrizNorm: string,
  cursoNorm: string,
): HTMLTableRowElement | null {
  const matrizTokens = matrizNorm
    .split(/\s+-\s+|\s+/)
    .filter((t) => t.length >= 2);
  let bestRow: HTMLTableRowElement | null = null;
  let bestScore = -1;

  for (const row of rows) {
    if (!row.querySelector('a[title*="Relatório"], a[onclick*="relatorio"]')) continue;
    const textNorm = normalizeTextKey(row.textContent);
    if (!textNorm) continue;

    let score = 0;
    if (estruturaCode && textNorm.includes(normalizeTextKey(estruturaCode))) score += 100;
    if (cursoNorm && textNorm.includes(cursoNorm)) score += 30;
    for (const tok of matrizTokens) {
      if (textNorm.includes(tok)) score += 10;
    }
    if (score > bestScore) {
      bestScore = score;
      bestRow = row;
    }
  }

  return bestScore >= 100 ? bestRow : bestRow && bestScore >= 30 ? bestRow : null;
}

/**
 * Sincroniza o catálogo completo da Estrutura Curricular (optativas, equivalências e metas de CH)
 * via requisições same-origin em documentos HTML destacados, sem tocar no DOM nem no ViewState
 * da página visível.
 */
export async function syncEstruturaCurricular(
  model: ProgressoCursoModel,
  options?: {
    onStatus?: (message: string) => void;
    fetchImpl?: typeof fetch;
    listUrl?: string;
  },
): Promise<CurriculumCatalogCache> {
  if (activeSyncPromise) return activeSyncPromise;

  const run = async (): Promise<CurriculumCatalogCache> => {
    const doFetch = options?.fetchImpl ?? globalThis.fetch.bind(globalThis);
    const origin = globalThis.location?.origin ?? 'https://si3.ufc.br';
    const listUrl = new URL(options?.listUrl ?? DEFAULT_CURRICULO_LIST_URL, origin).toString();
    const estruturaCode = extractEstruturaCodigo(model.student.estrutura);
    const cursoNorm = normalizeTextKey(model.student.curso);
    const matrizNorm = normalizeTextKey(model.student.matriz);

    options?.onStatus?.('Consultando estruturas curriculares no SIGAA...');
    const res1 = await doFetch(listUrl, { credentials: 'same-origin' });
    if (!res1.ok) {
      throw new Error(`Falha ao abrir consulta de currículos (HTTP ${res1.status}).`);
    }
    const doc1 = parseDetachedHtml(await res1.text());
    const buscaForm = doc1.querySelector<HTMLFormElement>('form#busca, form[name="busca"]');
    if (!buscaForm) {
      throw new Error('Sessão do SIGAA expirada ou formulário de currículos indisponível.');
    }

    const courseSelect = buscaForm.querySelector<HTMLSelectElement>('select[name="busca:curso"]');
    if (!courseSelect) {
      throw new Error('Lista de cursos não encontrada na consulta de currículos.');
    }

    const candidates = Array.from(courseSelect.options)
      .map((opt) => ({
        value: opt.value,
        text: normalizeSpace(opt.textContent),
        score: scoreCourseOption(opt.textContent ?? '', cursoNorm),
      }))
      .filter((c) => c.value && c.score > 0)
      .sort((a, b) => b.score - a.score);

    if (candidates.length === 0) {
      throw new Error(`Curso "${model.student.curso}" não localizado na consulta de currículos.`);
    }

    let matchedRow: HTMLTableRowElement | null = null;
    let resultDoc: Document | null = null;
    let step2Url = resolveSameOriginAction(buscaForm, listUrl);

    for (const candidate of candidates.slice(0, 3)) {
      options?.onStatus?.(`Buscando estrutura ${estruturaCode || 'curricular'}...`);
      const params2 = collectHiddenInputs(buscaForm);
      if (!params2.has('busca')) params2.set('busca', 'busca');
      params2.set('busca:checkCurso', 'on');
      params2.set('busca:curso', candidate.value);

      const submitBtn = buscaForm.querySelector<HTMLInputElement>('input[type="submit"][name*="Buscar"], input[name="busca:btnBuscar"]');
      params2.set(submitBtn?.name || 'busca:btnBuscar', submitBtn?.value || 'Buscar');

      const res2 = await doFetch(step2Url, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
        body: params2.toString(),
      });
      if (!res2.ok) continue;

      const doc2 = parseDetachedHtml(await res2.text());
      const rows = Array.from(doc2.querySelectorAll<HTMLTableRowElement>('form#resultado table.listagem tr'));
      const found = pickBestResultRow(rows, estruturaCode, matrizNorm, cursoNorm);
      if (found) {
        matchedRow = found;
        resultDoc = doc2;
        break;
      }
    }

    if (!matchedRow || !resultDoc) {
      throw new Error(`Estrutura curricular "${estruturaCode}" não encontrada para este curso.`);
    }

    const resultadoForm = resultDoc.querySelector<HTMLFormElement>('form#resultado, form[name="resultado"]');
    const relLink = matchedRow.querySelector<HTMLAnchorElement>(
      'a[title*="Relatório"], a[onclick*="relatorio"], a[onclick*="jsfcljs"]',
    );
    if (!resultadoForm || !relLink) {
      throw new Error('Link do relatório da estrutura curricular não encontrado.');
    }

    const jsfPairs = parseJsfcljsParams(relLink.getAttribute('onclick') ?? '');
    if (jsfPairs.length === 0) {
      throw new Error('Parâmetros JSF do relatório não reconhecidos.');
    }

    const step3Url = resolveSameOriginAction(resultadoForm, step2Url);
    const params3 = collectHiddenInputs(resultadoForm);
    if (!params3.has('resultado')) params3.set('resultado', 'resultado');
    for (const [k, v] of jsfPairs) {
      params3.set(k, v);
    }

    options?.onStatus?.('Baixando optativas e equivalências...');
    const res3 = await doFetch(step3Url, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
      body: params3.toString(),
    });
    if (!res3.ok) {
      throw new Error(`Falha ao abrir relatório da estrutura (HTTP ${res3.status}).`);
    }

    const doc3 = parseDetachedHtml(await res3.text());
    const catalog = parseEstruturaCurricularDoc(doc3);
    if (!catalog) {
      throw new Error('Não foi possível extrair os componentes do relatório da estrutura.');
    }

    // Reindexa pela chave exata do discente para garantir hit imediato na próxima abertura
    const studentKey = buildCurriculumCacheKey(
      model.student.curso,
      model.student.matriz,
      model.student.estrutura,
    );
    const normalizedCatalog: CurriculumCatalogCache = {
      ...catalog,
      key: studentKey,
      syncedAt: Date.now(),
    };
    await saveCurriculumCatalog(normalizedCatalog);
    return normalizedCatalog;
  };

  activeSyncPromise = run().finally(() => {
    activeSyncPromise = null;
  });

  return activeSyncPromise;
}

export function relabelSemesters(
  semesters: PlannerSemester[],
  startSemester = 1,
): PlannerSemester[] {
  const safeStart = Number.isFinite(startSemester) && startSemester >= 1 ? Math.floor(startSemester) : 1;
  return semesters.map((sem, idx) => {
    const isAutoLabel = /^(?:Próximo semestre|\d+º semestre(?: planejado)?)$/i.test(sem.label.trim());
    return isAutoLabel ? { ...sem, label: `${safeStart + idx}º semestre` } : sem;
  });
}

export function createDefaultPlan(name = 'Plano principal', startSemester = 1): SavedPlan {
  const safeStart = Number.isFinite(startSemester) && startSemester >= 1 ? Math.floor(startSemester) : 1;
  const id = `plan_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  return {
    id,
    name,
    maxCh: DEFAULT_PLAN_MAX_CH,
    updatedAt: Date.now(),
    startSemester: safeStart,
    failedCurrentCodes: [],
    semesters: [
      { id: `${id}_s1`, label: `${safeStart}º semestre`, courses: [] },
      { id: `${id}_s2`, label: `${safeStart + 1}º semestre`, courses: [] },
      { id: `${id}_s3`, label: `${safeStart + 2}º semestre`, courses: [] },
    ],
  };
}

export async function loadPlannerStore(
  planStorageKey: string,
  defaultStartSemester = 1,
): Promise<PlannerStore> {
  const existing = await storageGet<PlannerStore>(`${PLANNER_STORAGE_PREFIX}${planStorageKey}`);
  if (existing && Array.isArray(existing.plans) && existing.plans.length > 0) {
    const normalizedPlans = existing.plans.map((p) => {
      const start = p.startSemester ?? defaultStartSemester;
      const isAllEmpty = p.semesters.every((s) => s.courses.length === 0);
      return {
        ...p,
        startSemester: start,
        failedCurrentCodes: p.failedCurrentCodes ?? [],
        semesters:
          p.startSemester === undefined && isAllEmpty
            ? relabelSemesters(p.semesters, start)
            : p.semesters,
      };
    });
    return { ...existing, plans: normalizedPlans };
  }
  const initial = createDefaultPlan('Plano principal', defaultStartSemester);
  return {
    version: 1,
    activePlanId: initial.id,
    plans: [initial],
  };
}

export async function savePlannerStore(planStorageKey: string, store: PlannerStore): Promise<void> {
  await storageSet(`${PLANNER_STORAGE_PREFIX}${planStorageKey}`, store);
}
