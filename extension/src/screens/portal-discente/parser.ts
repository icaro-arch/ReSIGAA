/**
 * Parser do Portal do Discente (SIGAA/UFC).
 * Extrai dados do estudante, turmas do semestre, grade horária, menu completo e ações rápidas
 * sem depender de IDs voláteis j_id.
 */
import { DEFAULT_NOTICIAS_PORTAL, sanitizeNoticiasPortal } from '@/src/core/portal-noticias';
import { normalizeSpace } from '@/src/recon/util';

export type Weekday = 'SEG' | 'TER' | 'QUA' | 'QUI' | 'SEX' | 'SAB';

export interface ScheduleSlot {
  dia: Weekday;
  inicio: string;
  fim: string;
}

export interface TurmaItem {
  idTurma: string;
  codigoDisciplina: string;
  nomeDisciplina: string;
  codigoTurma: string;
  local: string;
  horarioRaw: string;
  vigencia?: string;
  slots: ScheduleSlot[];
  triggerEl: HTMLElement | null;
  calendarioEl: HTMLElement | null;
}

export interface PortalMenuItem {
  label: string;
  category: string;
  subcategory?: string;
  element: HTMLElement;
}

export interface PortalMenuCategory {
  title: string;
  items: PortalMenuItem[];
}

export interface NoticiaPortal {
  id: string;
  titulo: string;
  resumo: string;
  element: HTMLElement | null;
}

export interface StudentProfile {
  nome: string;
  matricula: string;
  curso: string;
  nivel: string;
  status: string;
  email: string;
  entrada: string;
  semestreAtual: string;
  unidade: string;
  chExigida: string;
  tempoSessao: string;
  fotoUrl: string | null;
}

export interface PortalDiscenteModel {
  student: StudentProfile;
  turmas: TurmaItem[];
  menuCategories: PortalMenuCategory[];
  allMenuItems: PortalMenuItem[];
  noticias: NoticiaPortal[];
  noticiasPortalToken: string;
  atividadesTexto: string;
  minhaBibliotecaUrl: string;
  actions: {
    meusDadosPessoais: HTMLElement | null;
    atualizarFoto: HTMLElement | null;
    turmasAnteriores: HTMLElement | null;
    agendaTurmas: HTMLElement | null;
    alterarSenha: HTMLElement | null;
    modulos: HTMLElement | null;
    sair: HTMLElement | null;
  };
}

const SLOT_RE = /\b(SEG|TER|QUA|QUI|SEX|SAB)\s+(\d{2}:\d{2})\s*-\s*(\d{2}:\d{2})/g;
const VIGENCIA_RE = /\((\d{2}\/\d{2}\/\d{4}\s*-\s*\d{2}\/\d{2}\/\d{4})\)/;

export function parseSchedule(raw: string): { slots: ScheduleSlot[]; vigencia?: string } {
  const slots: ScheduleSlot[] = [];
  SLOT_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = SLOT_RE.exec(raw))) {
    slots.push({ dia: m[1] as Weekday, inicio: m[2]!, fim: m[3]! });
  }
  const vig = VIGENCIA_RE.exec(raw)?.[1];
  return { slots, vigencia: vig };
}

function parseStudent(doc: Document): StudentProfile {
  const kv = new Map<string, string>();
  doc.querySelectorAll('#agenda-docente tr').forEach((tr) => {
    const cells = tr.querySelectorAll(':scope > td');
    if (cells.length === 2) {
      const k = normalizeSpace(cells[0]?.textContent).replace(/:$/, '').toLowerCase();
      const v = normalizeSpace(cells[1]?.textContent);
      if (k && v) kv.set(k, v);
    }
  });

  const nome =
    normalizeSpace(doc.querySelector('#perfil-docente .info-docente .nome')?.textContent) ||
    normalizeSpace(doc.querySelector('#info-usuario .nome_usuario')?.textContent) ||
    'Discente';

  const fotoImg = doc.querySelector<HTMLImageElement>('#perfil-docente .foto img');
  const src = fotoImg?.getAttribute('src') ?? '';
  const dataImg = fotoImg?.getAttribute('data-img') ?? '';
  const hasRealPhoto = Boolean(src && !src.includes('no_picture') && dataImg !== 'no_picture.png');

  return {
    nome,
    matricula: kv.get('matrícula') ?? kv.get('matricula') ?? '—',
    curso: kv.get('curso') ?? '—',
    nivel: kv.get('nível') ?? kv.get('nivel') ?? 'GRADUAÇÃO',
    status: kv.get('status') ?? 'ATIVO',
    email: kv.get('e-mail') ?? kv.get('email') ?? '',
    entrada: kv.get('entrada') ?? '—',
    semestreAtual: normalizeSpace(doc.querySelector('#info-usuario .periodo .negrito')?.textContent) || 'Atual',
    unidade: normalizeSpace(doc.querySelector('#info-usuario .info_unidade')?.textContent),
    chExigida: kv.get('ch. total exigida do curriculo') ?? '—',
    tempoSessao: normalizeSpace(doc.querySelector('#spanRelogio')?.textContent) || '--:--',
    fotoUrl: hasRealPhoto ? src : null,
  };
}

function parseTurmas(doc: Document): TurmaItem[] {
  const out: TurmaItem[] = [];
  const rows = doc.querySelectorAll('#turmas-portal table tbody tr');

  rows.forEach((tr) => {
    const idInput = tr.querySelector<HTMLInputElement>('form input[name="idTurma"]');
    if (!idInput) return;

    const idTurma = idInput.value;
    const triggerEl = tr.querySelector<HTMLElement>('form a');
    const rawTitle = normalizeSpace(triggerEl?.textContent);
    const dashIdx = rawTitle.indexOf(' - ');
    const codigoDisciplina = dashIdx > 0 ? rawTitle.slice(0, dashIdx).trim() : rawTitle;
    const nomeDisciplina = dashIdx > 0 ? rawTitle.slice(dashIdx + 3).trim() : rawTitle;

    const cells = tr.querySelectorAll(':scope > td');
    const codigoTurma = normalizeSpace(cells[1]?.textContent);
    const local = normalizeSpace(cells[2]?.textContent);
    const horarioCell = cells[3];
    const horarioRaw = normalizeSpace(horarioCell?.innerHTML.replace(/<br\s*\/?>/gi, ' ') ?? horarioCell?.textContent);
    const { slots, vigencia } = parseSchedule(horarioRaw);
    const calendarioEl = cells[4]?.querySelector<HTMLElement>('a') ?? null;

    out.push({
      idTurma,
      codigoDisciplina,
      nomeDisciplina,
      codigoTurma,
      local,
      horarioRaw,
      vigencia,
      slots,
      triggerEl,
      calendarioEl,
    });
  });

  return out;
}

function parseMenu(doc: Document): { categories: PortalMenuCategory[]; all: PortalMenuItem[] } {
  const categories: PortalMenuCategory[] = [];
  const all: PortalMenuItem[] = [];
  const rootItems = doc.querySelectorAll('#jscookmenu-screen-reader > ul > li');

  rootItems.forEach((rootLi) => {
    const catBtn = rootLi.querySelector(':scope > button');
    const categoryTitle = normalizeSpace(catBtn?.textContent) || 'Menu';
    const catItems: PortalMenuItem[] = [];

    function walkList(ul: Element | null, subcategory?: string) {
      if (!ul) return;
      Array.from(ul.children).forEach((li) => {
        if (li.tagName !== 'LI') return;
        const subBtn = li.querySelector(':scope > button');
        const subUl = li.querySelector(':scope > ul');
        if (subBtn && subUl) {
          walkList(subUl, normalizeSpace(subBtn.textContent));
          return;
        }
        const link = li.querySelector<HTMLElement>(':scope > a');
        const label = normalizeSpace(link?.textContent);
        if (link && label) {
          const item: PortalMenuItem = { label, category: categoryTitle, subcategory, element: link };
          catItems.push(item);
          all.push(item);
        }
      });
    }

    walkList(rootLi.querySelector(':scope > ul'));
    if (catItems.length) {
      categories.push({ title: categoryTitle, items: catItems });
    }
  });

  return { categories, all };
}

function parseNoticias(doc: Document): NoticiaPortal[] {
  const out: NoticiaPortal[] = [];
  const scroller = doc.querySelector('#noticias-portal #fscroller');
  if (!scroller) return out;

  const destaques = scroller.querySelectorAll('p.noticia.destaque');
  destaques.forEach((p) => {
    const a = p.querySelector<HTMLElement>('a');
    const titulo = normalizeSpace(a?.textContent);
    const descP = p.nextElementSibling;
    const resumo = normalizeSpace(descP?.textContent);
    if (titulo) {
      out.push({
        id: a?.id ?? titulo,
        titulo,
        resumo,
        element: a,
      });
    }
  });
  return out;
}

function parseNoticiasPortalToken(doc: Document): string {
  const scripts = doc.querySelectorAll('#noticias-portal script');
  for (const s of Array.from(scripts)) {
    const match = (s.textContent ?? '').match(/\bportal\s*=\s*["']([a-f0-9]{32})["']/i);
    if (match?.[1]) {
      return sanitizeNoticiasPortal(match[1]);
    }
  }
  return DEFAULT_NOTICIAS_PORTAL;
}

export function parsePortalDiscente(doc: Document): PortalDiscenteModel {
  const student = parseStudent(doc);
  const turmas = parseTurmas(doc);
  const { categories: menuCategories, all: allMenuItems } = parseMenu(doc);
  const noticias = parseNoticias(doc);
  const noticiasPortalToken = parseNoticiasPortalToken(doc);
  const atividadesTexto =
    normalizeSpace(doc.querySelector('#avaliacao-portal p, #avaliacao-portal table')?.textContent) ||
    'Nenhuma atividade próxima cadastrada.';

  const bibLink = doc.querySelector<HTMLAnchorElement>(
    'a:has(#banner-biblioteca-digital), a[href*="mbsibiufc"], a[href*="minhabiblioteca"]',
  );
  const rawBibHref = bibLink?.getAttribute('href')?.trim() || '';
  const minhaBibliotecaUrl = /^https?:\/\//i.test(rawBibHref)
    ? rawBibHref
    : 'https://linkbio.co/mbsibiufc';

  return {
    student,
    turmas,
    menuCategories,
    allMenuItems,
    noticias,
    noticiasPortalToken,
    atividadesTexto,
    minhaBibliotecaUrl,
    actions: {
      meusDadosPessoais: doc.querySelector<HTMLElement>('#perfil-docente a[id$="meusDadosPessoais"]'),
      atualizarFoto: doc.querySelector<HTMLElement>('#perfil-docente a.perfil'),
      turmasAnteriores: doc.querySelector<HTMLElement>('#turmas-portal a[href*="turmas.jsf"]'),
      agendaTurmas: doc.querySelector<HTMLElement>('#formDiscenteAgendaTurma a'),
      alterarSenha: doc.querySelector<HTMLElement>('#menu-usuario li.dados-pessoais a'),
      modulos: doc.querySelector<HTMLElement>('#show-modulos'),
      sair: doc.querySelector<HTMLElement>('.sair-sistema a, #sair-sistema a'),
    },
  };
}
