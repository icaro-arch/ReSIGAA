/**
 * Parser da Turma Virtual / AVA (SIGAA/UFC).
 * Extrai cabeçalho da disciplina, seletor rápido de turmas, menu lateral (#barraEsquerda),
 * tópicos de aula (.topico-aula), materiais/arquivos, notícias e boletim de notas.
 */
import { normalizeSpace } from '@/src/recon/util';

export interface AvaTurmaOption {
  idTurma: string;
  codigo: string;
  nome: string;
  turma: string;
  fullLabel: string;
}

export interface AvaMenuItem {
  label: string;
  group: string;
  element: HTMLElement;
}

export interface AvaMenuGroup {
  title: string;
  items: AvaMenuItem[];
}

export interface AvaMaterialItem {
  label: string;
  descricao?: string;
  kind: 'pdf' | 'file' | 'link' | 'task' | 'forum';
  element: HTMLElement;
}

export interface AvaTopicoAula {
  titulo: string;
  periodo?: string;
  bullets: string[];
  materiais: AvaMaterialItem[];
}

export interface AvaNoticiaSide {
  id: string;
  data: string;
  titulo: string;
  element: HTMLElement;
}

export interface AvaAtividadeSide {
  data: string;
  descricao: string;
}

export interface AvaBoletimAvaliacao {
  label: string;
  valor: number | null;
}

export interface AvaBoletim {
  turmaTitle: string;
  headers: string[];
  rows: string[][];
  avaliacoes: AvaBoletimAvaliacao[];
  notaFinal: number | null;
  resultado: string;
  faltas: number | null;
  situacao: string;
}

export interface AvaFrequenciaResumo {
  totalFaltas: number;
  maxFaltas?: number;
}

export interface AvaModel {
  codigoDisciplina: string;
  nomeDisciplina: string;
  subtituloTurma: string;
  fullTitle: string;
  semestreAtual: string;
  tempoSessao: string;
  turmasDisponiveis: AvaTurmaOption[];
  menuGroups: AvaMenuGroup[];
  topicos: AvaTopicoAula[];
  noticias: AvaNoticiaSide[];
  atividadesRecentes: AvaAtividadeSide[];
  boletim?: AvaBoletim;
  frequencia?: AvaFrequenciaResumo;
  actions: {
    portalDiscente: HTMLElement | null;
    avaHome: HTMLElement | null;
    imprimirTopicos: HTMLElement | null;
    sair: HTMLElement | null;
  };
}

function parseTurmaHeader(raw: string): { codigoDisciplina: string; nomeDisciplina: string; subtituloTurma: string } {
  // Ex. Boletim: "CB0706 - ÁLGEBRA LINEAR - Turma: 03 (2026.2) - ABERTA"
  const mRel = /^([A-Z]{2,4}\d{3,4})\s*-\s*(.+?)\s*-\s*Turma:\s*([^(]+?)(?:\s*\(([^)]+)\))?(?:\s*-\s*.+)?$/i.exec(
    raw.trim(),
  );
  if (mRel) {
    const turma = mRel[3]?.trim() ?? '';
    const sem = mRel[4]?.trim() ?? '';
    return {
      codigoDisciplina: mRel[1]!.trim(),
      nomeDisciplina: mRel[2]!.trim(),
      subtituloTurma: sem ? `${sem} - T${turma}` : `T${turma}`,
    };
  }
  // Ex.: "CB0706 - ÁLGEBRA LINEAR (2026.2 - T03)"
  const m = /^([A-Z]{2,4}\d{3,4})\s*-\s*([^(]+?)(?:\s*\(([^)]+)\))?$/.exec(raw.trim());
  if (m) {
    return {
      codigoDisciplina: m[1]!.trim(),
      nomeDisciplina: m[2]!.trim(),
      subtituloTurma: (m[3] ?? '').trim(),
    };
  }
  return { codigoDisciplina: 'AVA', nomeDisciplina: raw || 'Turma Virtual', subtituloTurma: '' };
}

function parseTurmasSwitcher(doc: Document): AvaTurmaOption[] {
  const out: AvaTurmaOption[] = [];
  doc.querySelectorAll<HTMLInputElement>('#formTurma input.radioTurma').forEach((radio) => {
    const idTurma = radio.value;
    const labelEl = radio.id ? doc.querySelector(`label[for="${CSS.escape(radio.id)}"]`) : null;
    const fullLabel = normalizeSpace(labelEl?.textContent);
    // Ex.: "CB0706 - ÁLGEBRA LINEAR - Turma: 03 (2026.2) - ABERTA"
    const m = /^([A-Z]{2,4}\d{3,4})\s*-\s*(.+?)\s*-\s*Turma:\s*(\S+)/i.exec(fullLabel);
    out.push({
      idTurma,
      codigo: m?.[1] ?? 'TURMA',
      nome: m?.[2] ?? fullLabel,
      turma: m?.[3] ?? '',
      fullLabel,
    });
  });
  return out;
}

function parseMenuGroups(doc: Document): AvaMenuGroup[] {
  const groups: AvaMenuGroup[] = [];
  doc.querySelectorAll('#barraEsquerda .rich-panelbar-interior').forEach((panel) => {
    const header = panel.querySelector('.rich-panelbar-header');
    const title = normalizeSpace(header?.textContent) || 'Menu';
    const items: AvaMenuItem[] = [];

    panel.querySelectorAll('.itemMenu').forEach((itemDiv) => {
      const label = normalizeSpace(itemDiv.textContent);
      const link = (itemDiv.closest('a') ?? itemDiv) as HTMLElement;
      if (label) {
        items.push({ label, group: title, element: link });
      }
    });

    if (items.length) groups.push({ title, items });
  });
  return groups;
}

function detectMaterialKind(a: Element, label: string): AvaMaterialItem['kind'] {
  const img = a.querySelector('img');
  const icon = (img?.getAttribute('data-img') ?? img?.getAttribute('src') ?? '').toLowerCase();
  if (icon.includes('pdf') || label.toLowerCase().endsWith('.pdf')) return 'pdf';
  if (icon.includes('tarefa') || icon.includes('nota')) return 'task';
  if (icon.includes('forum')) return 'forum';
  if (a.getAttribute('onclick')?.includes('idInserirMaterialArquivo')) return 'file';
  return 'link';
}

function parseTopicos(doc: Document): AvaTopicoAula[] {
  const out: AvaTopicoAula[] = [];
  doc.querySelectorAll('.topico-aula').forEach((topicoEl) => {
    const rawTitulo = normalizeSpace(topicoEl.querySelector('.titulo')?.textContent);
    const perMatch = /^(.*?)\s*\((\d{2}\/\d{2}\/\d{4}\s*-\s*\d{2}\/\d{2}\/\d{4})\)\s*$/.exec(rawTitulo);
    const titulo = perMatch ? perMatch[1]!.trim() : rawTitulo;
    const periodo = perMatch?.[2];

    const conteudoEl = topicoEl.querySelector('.conteudo');
    const bullets = Array.from(conteudoEl?.querySelectorAll(':scope > ul > li, :scope > ol > li') ?? [])
      .map((li) => normalizeSpace(li.textContent))
      .filter(Boolean);

    const materiais: AvaMaterialItem[] = [];
    conteudoEl?.querySelectorAll('.item a, a[id*="Material"], a[onclick*="jsfcljs"]').forEach((a) => {
      const label = normalizeSpace(a.textContent);
      if (!label) return;
      const itemContainer = a.closest('.item') ?? a.parentElement;
      const descEl = itemContainer?.querySelector('.descricao-item');
      const descricao = normalizeSpace(descEl?.textContent) || undefined;
      materiais.push({
        label,
        descricao,
        kind: detectMaterialKind(a, label),
        element: a as HTMLElement,
      });
    });

    out.push({ titulo, periodo, bullets, materiais });
  });
  return out;
}

function parseSidebarRight(doc: Document): { noticias: AvaNoticiaSide[]; atividades: AvaAtividadeSide[] } {
  const noticias: AvaNoticiaSide[] = [];
  doc.querySelectorAll('#barraDireita form').forEach((form) => {
    const idInput = form.querySelector<HTMLInputElement>('input[name="id"]');
    const link = form.querySelector<HTMLElement>('a');
    if (!idInput || !link) return;

    // O título da notícia fica no <i> imediatamente anterior ao <form>
    let prev: Node | null = form.previousSibling;
    let titulo = '';
    let data = '';
    while (prev) {
      if (prev.nodeType === 1 && (prev as Element).tagName === 'I' && !titulo) {
        titulo = normalizeSpace(prev.textContent);
      } else if (prev.nodeType === 3) {
        const t = normalizeSpace(prev.nodeValue);
        if (/\d{2}\/\d{2}\/\d{4}/.test(t) && !data) {
          data = t;
          break;
        }
      }
      prev = prev.previousSibling;
    }

    noticias.push({
      id: idInput.value,
      data,
      titulo: titulo || `Notícia #${idInput.value}`,
      element: link,
    });
  });

  const atividades: AvaAtividadeSide[] = [];
  doc.querySelectorAll('#barraDireita ul.menu-direita li').forEach((li) => {
    const data = normalizeSpace(li.querySelector('.data')?.textContent);
    const descricao = normalizeSpace(li.querySelector('.descricao')?.textContent) || normalizeSpace(li.textContent);
    if (descricao) atividades.push({ data, descricao });
  });

  return { noticias, atividades };
}

function parseGradeNum(raw: string | undefined): number | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(',', '.');
  if (!cleaned || /^(-+|—|em branco)$/i.test(cleaned)) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num < 0 || num > 10) return null;
  return num;
}

function parseIntCell(raw: string | undefined): number | null {
  if (!raw) return null;
  const m = /^\d+$/.exec(raw.trim());
  return m ? Number(m[0]) : null;
}

function isBoletimGradeHeader(header: string, idx: number, nomeIdx: number, summaryStartIdx: number): boolean {
  const low = header.trim().toLowerCase();
  if (!low) return false;
  if (/^(matr[ií]cula|nome|nota\s*final|resultado|faltas|sit(\.|ua[cç][aã]o)?)$/.test(low)) {
    return false;
  }
  if (/^(unid|nota\s*\d|ap\s*\d|avalia|parcial|n\d|p\d|recup|repos)/i.test(low)) {
    return true;
  }
  return nomeIdx >= 0 && idx > nomeIdx && (summaryStartIdx < 0 || idx < summaryStartIdx);
}

function parseBoletim(doc: Document): AvaBoletim | undefined {
  // Busca a tabela visual (fora de .sr-only) ou qualquer .tabelaRelatorio disponível
  const tables = Array.from(doc.querySelectorAll<HTMLTableElement>('table.tabelaRelatorio'));
  const table = tables.find((t) => !t.closest('.sr-only')) ?? tables[0];
  if (!table) return undefined;

  const h3s = Array.from(doc.querySelectorAll('#relatorio h3')).filter((h) => !h.closest('.sr-only'));
  const turmaTitle = normalizeSpace(h3s[0]?.textContent) || 'Boletim da Turma';
  const headers = Array.from(table.querySelectorAll('thead th')).map((th) => normalizeSpace(th.textContent));
  const rows = Array.from(table.querySelectorAll('tbody tr')).map((tr) =>
    Array.from(tr.querySelectorAll('td')).map((td) => normalizeSpace(td.textContent) || '—'),
  );

  const firstRow = rows[0] ?? [];
  const lowerHeaders = headers.map((h) => h.toLowerCase());
  const nomeIdx = lowerHeaders.findIndex((h) => h === 'nome');
  const notaFinalIdx = lowerHeaders.findIndex((h) => /^nota\s*final$/.test(h));
  const resultadoIdx = lowerHeaders.findIndex((h) => h === 'resultado');
  const faltasIdx = lowerHeaders.findIndex((h) => h === 'faltas');
  const sitIdx = lowerHeaders.findIndex((h) => /^sit(\.|ua[cç][aã]o)?$/.test(h));
  const summaryCandidates = [notaFinalIdx, resultadoIdx, faltasIdx, sitIdx].filter((i) => i >= 0);
  const summaryStartIdx = summaryCandidates.length ? Math.min(...summaryCandidates) : -1;

  const avaliacoes: AvaBoletimAvaliacao[] = [];
  headers.forEach((header, idx) => {
    if (isBoletimGradeHeader(header, idx, nomeIdx, summaryStartIdx)) {
      avaliacoes.push({
        label: header,
        valor: parseGradeNum(firstRow[idx]),
      });
    }
  });

  return {
    turmaTitle,
    headers,
    rows,
    avaliacoes,
    notaFinal: notaFinalIdx >= 0 ? parseGradeNum(firstRow[notaFinalIdx]) : null,
    resultado: resultadoIdx >= 0 ? (firstRow[resultadoIdx] ?? '—') : '—',
    faltas: faltasIdx >= 0 ? parseIntCell(firstRow[faltasIdx]) : null,
    situacao: sitIdx >= 0 ? (firstRow[sitIdx] ?? '—') : '—',
  };
}

function parseFrequencia(doc: Document, boletim?: AvaBoletim): AvaFrequenciaResumo | undefined {
  const containers = Array.from(doc.querySelectorAll('#conteudo .botoes-show, #conteudo fieldset'));
  for (const el of containers) {
    const text = normalizeSpace(el.textContent);
    const totalMatch = /Total de Faltas:\s*(\d+)/i.exec(text);
    if (totalMatch) {
      const maxMatch = /M[aá]ximo de Faltas Permitido:\s*(\d+)/i.exec(text);
      return {
        totalFaltas: Number(totalMatch[1]),
        maxFaltas: maxMatch ? Number(maxMatch[1]) : undefined,
      };
    }
  }
  if (boletim && boletim.faltas !== null) {
    return { totalFaltas: boletim.faltas };
  }
  return undefined;
}

export function parseAva(doc: Document): AvaModel {
  const relH3 = Array.from(doc.querySelectorAll('#relatorio h3')).find((h) => !h.closest('.sr-only'));
  const fullTitle =
    normalizeSpace(doc.querySelector('#nomeTurma')?.textContent) ||
    normalizeSpace(relH3?.textContent) ||
    'Turma Virtual';
  const { codigoDisciplina, nomeDisciplina, subtituloTurma } = parseTurmaHeader(fullTitle);
  const { noticias, atividades: atividadesRecentes } = parseSidebarRight(doc);
  const boletim = parseBoletim(doc);
  const frequencia = parseFrequencia(doc, boletim);

  return {
    codigoDisciplina,
    nomeDisciplina,
    subtituloTurma,
    fullTitle,
    semestreAtual: normalizeSpace(doc.querySelector('#info-usuario .periodo .negrito')?.textContent) || '2026.2',
    tempoSessao: normalizeSpace(doc.querySelector('#spanRelogio')?.textContent) || '--:--',
    turmasDisponiveis: parseTurmasSwitcher(doc),
    menuGroups: parseMenuGroups(doc),
    topicos: parseTopicos(doc),
    noticias,
    atividadesRecentes,
    boletim,
    frequencia,
    actions: {
      portalDiscente: doc.querySelector<HTMLElement>(
        'a[href*="verPortalDiscente.do"], #relatorio-cabecalho a[href*="ava/index.jsf"]',
      ),
      avaHome: doc.querySelector<HTMLElement>('#nomeTurma a, #relatorio-cabecalho a[href*="ava/index.jsf"]'),
      imprimirTopicos: doc.querySelector<HTMLElement>('#formAva\\:imprimirTopicos, .naoImprimir a'),
      sair: doc.querySelector<HTMLElement>('#sair-sistema a, .sair-sistema a'),
    },
  };
}
