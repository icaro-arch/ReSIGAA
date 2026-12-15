/**
 * Metadados inferidos de disciplinas da UFC (departamento/área e carga horária)
 * e cache progressivo local do AVA (armazenado apenas localmente no navegador).
 */
import {
  type FavoriteNoticiaItem,
  loadFavoriteNoticiasSync,
  saveFavoriteNoticias,
} from '@/src/core/portal-noticias';
import type { AvaBoletimAvaliacao, AvaModel } from '@/src/screens/ava/parser';
import type { ScheduleSlot, TurmaItem, Weekday } from '@/src/screens/portal-discente/parser';

export type CourseFilterKey = 'computacao' | 'matematica' | 'fisica' | 'engenharia' | 'outros';
export type CourseTone = 'amber' | 'jade' | 'coral' | 'gold' | 'teal';

export interface CourseMeta {
  area: string;
  dept: string;
  filterKey: CourseFilterKey;
  filterLabel: string;
  tone: CourseTone;
  color: string;
  bgBadge: string;
  textBadge: string;
}

export interface CourseWorkload {
  weeklyHours: number;
  semesterHours: number;
  badgeLabel: string;
}

export interface AvaDeadlineItem {
  title: string;
  dateLabel: string;
  isoDate?: string;
  timeLabel?: string;
  source?: 'atividade' | 'tarefa' | 'avaliacao';
}

export interface AvaCourseSnapshot {
  codigo: string;
  nomeDisciplina?: string;
  ultimoMaterial?: string;
  proximaAtividade?: string;
  ultimoAviso?: string;
  ultimoAvisoData?: string;
  ultimoAvisoId?: string;
  deadlines?: AvaDeadlineItem[];
  officialFaltas?: number;
  topicosCount: number;
  materiaisCount: number;
  updatedAt: number;
}

const AVA_CACHE_KEY = 'sigaa_nocturne_ava_cache_v1';
const TOPICS_DONE_KEY = 'sigaa_nocturne_topics_done_v1';
const ATTENDANCE_KEY = 'sigaa_attendance_v1';
const GRADE_CALC_KEY = 'sigaa_grade_calc_v1';
export const PORTAL_NEWS_FAVORITES = 'sigaa_portal_noticias_favs_v1';
export const LOCAL_BACKUP_SCHEMA = 'resigaa.local-backup';
export const LOCAL_BACKUP_VERSION = 1;

/**
 * Serializa JSON com segurança mesmo quando o Prototype.js legado do SIGAA
 * sobrescreve `Array.prototype.toJSON`.
 */
export function safeJsonStringify(value: unknown, space?: number): string {
  const arrProto = Array.prototype as unknown as { toJSON?: unknown };
  if (typeof arrProto.toJSON === 'function') {
    const origToJson = arrProto.toJSON;
    try {
      delete arrProto.toJSON;
      return JSON.stringify(value, null, space);
    } catch {
      /* segue para fallback padrão */
    } finally {
      arrProto.toJSON = origToJson;
    }
  }
  return JSON.stringify(value, null, space);
}

export function inferCourseMeta(codigoDisciplina: string, nomeDisciplina = ''): CourseMeta {
  const code = codigoDisciplina.trim().toUpperCase();
  const name = nomeDisciplina.trim().toUpperCase();
  const prefix = code.slice(0, 2);

  if (prefix === 'CK') {
    return {
      area: 'Computação',
      dept: 'DC/UFC',
      filterKey: 'computacao',
      filterLabel: 'Computação (CK)',
      tone: 'amber',
      color: 'var(--dept-ck)',
      bgBadge: 'var(--dept-ck-soft)',
      textBadge: 'var(--dept-ck-text)',
    };
  }

  if (prefix === 'CB') {
    return {
      area: 'Matemática',
      dept: 'DMAT/UFC',
      filterKey: 'matematica',
      filterLabel: 'Matemática (CB)',
      tone: 'jade',
      color: 'var(--dept-cb)',
      bgBadge: 'var(--dept-cb-soft)',
      textBadge: 'var(--dept-cb-text)',
    };
  }

  if (prefix === 'CD') {
    const isExp =
      name.includes('EXPERIMENTAL') ||
      name.includes('LABORATÓRIO') ||
      name.includes('LABORATORIO') ||
      name.includes('LAB.');
    return {
      area: isExp ? 'Física · Lab' : 'Física',
      dept: isExp ? 'DF/Pici' : 'DF/UFC',
      filterKey: 'fisica',
      filterLabel: 'Física (CD)',
      tone: 'gold',
      color: 'var(--dept-cd)',
      bgBadge: 'var(--dept-cd-soft)',
      textBadge: 'var(--dept-cd-text)',
    };
  }

  if (['CT', 'TI', 'TD', 'TE', 'TC', 'TM', 'TP'].includes(prefix)) {
    return {
      area: 'Engenharia',
      dept: 'CT/UFC',
      filterKey: 'engenharia',
      filterLabel: 'Engenharia',
      tone: 'coral',
      color: 'var(--dept-eng)',
      bgBadge: 'var(--dept-eng-soft)',
      textBadge: 'var(--dept-eng-text)',
    };
  }

  return {
    area: 'Acadêmico',
    dept: 'UFC',
    filterKey: 'outros',
    filterLabel: 'Outras Áreas',
    tone: 'teal',
    color: 'var(--dept-outros)',
    bgBadge: 'var(--dept-outros-soft)',
    textBadge: 'var(--dept-outros-text)',
  };
}

export function timeToMinutes(hhmm: string): number {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!m) return -1;
  return Number(m[1]) * 60 + Number(m[2]);
}

export function computeWorkload(slots: ScheduleSlot[]): CourseWorkload {
  if (!slots.length) {
    return { weeklyHours: 4, semesterHours: 64, badgeLabel: '4h/sem · 64h' };
  }
  let totalMinutes = 0;
  for (const s of slots) {
    const start = timeToMinutes(s.inicio);
    const end = timeToMinutes(s.fim);
    if (start >= 0 && end > start) {
      totalMinutes += end - start;
    }
  }
  const weeklyHours = totalMinutes > 0 ? Math.max(1, Math.round(totalMinutes / 60)) : slots.length * 2;
  const semesterHours = weeklyHours * 16;
  return {
    weeklyHours,
    semesterHours,
    badgeLabel: `${weeklyHours}h/sem · ${semesterHours}h`,
  };
}

function formatRoomPart(part: string): string {
  const clean = part.replace(/\s+/g, ' ').trim();
  const blockSlash = /^(\d{3})\s*\/\s*(.+)$/.exec(clean);
  if (blockSlash) {
    const block = blockSlash[1]!;
    const roomRaw = blockSlash[2]!.trim();
    const room = /^\d+$/.test(roomRaw) ? `Sala ${roomRaw}` : roomRaw;
    return `Bloco ${block} · ${room}`;
  }
  const blockSpaceSala = /^(Bloco\s+\d{3})\s+(Sala\s+.+)$/i.exec(clean);
  if (blockSpaceSala) {
    return `${blockSpaceSala[1]} · ${blockSpaceSala[2]}`;
  }
  return clean.replace(/\s+-\s+/g, ' · ');
}

export function formatLocationDisplay(raw: string, activeDay?: Weekday): string {
  const clean = raw.replace(/\s+/g, ' ').trim();
  if (!clean) return 'Local a definir';

  // Ex.: "Bloco 707 - SEG: Sala 15/QUA: Sala 44"
  const prefixedMulti = /^(.+?)\s+-\s+((?:SEG|TER|QUA|QUI|SEX|SAB)\s*[:\-].+)$/i.exec(clean);
  if (prefixedMulti) {
    const prefix = formatRoomPart(prefixedMulti[1]!);
    const rest = prefixedMulti[2]!;
    const dayChunks: RegExpMatchArray[] = [];
    for (const m of rest.matchAll(
      /\b(SEG|TER|QUA|QUI|SEX|SAB)\s*[:\-]\s*([^/]+?)(?=\s*\/?\s*\b(?:SEG|TER|QUA|QUI|SEX|SAB)\s*[:\-]|$)/gi,
    )) {
      dayChunks.push(m);
    }
    if (dayChunks.length) {
      if (activeDay) {
        const match = dayChunks.find((m) => m[1]!.toUpperCase() === activeDay);
        if (match) {
          return `${prefix} · ${formatRoomPart(match[2]!.replace(/\/$/, ''))}`;
        }
      }
      const joined = dayChunks
        .map((m) => `${formatRoomPart(m[2]!.replace(/\/$/, ''))} (${m[1]!.toUpperCase()})`)
        .join(' / ');
      return `${prefix} · ${joined}`;
    }
  }

  // Ex.: "Seg- 717/LACT 1 Qua - 707/32"
  const multiDayPairs: RegExpMatchArray[] = [];
  for (const m of clean.matchAll(
    /\b(SEG|TER|QUA|QUI|SEX|SAB)\s*[-:]\s*(.+?)(?=\s+\b(?:SEG|TER|QUA|QUI|SEX|SAB)\s*[-:]|$)/gi,
  )) {
    multiDayPairs.push(m);
  }
  if (multiDayPairs.length) {
    if (activeDay) {
      const match = multiDayPairs.find((m) => m[1]!.toUpperCase() === activeDay);
      if (match) {
        return formatRoomPart(match[2]!);
      }
    }
    return multiDayPairs
      .map((m) => `${formatRoomPart(m[2]!)} (${m[1]!.toUpperCase()})`)
      .join(' / ');
  }

  return formatRoomPart(clean);
}

function readJsonMap<T>(key: string): Record<string, T> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, T>)
      : {};
  } catch {
    return {};
  }
}

function writeJsonMap<T>(key: string, data: Record<string, T>) {
  try {
    localStorage.setItem(key, safeJsonStringify(data));
  } catch {
    /* ignore storage quota / restricted context */
  }
}

function parseBrDateMs(raw: string): number {
  const m = raw.match(/(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?/);
  if (!m) return 0;
  return new Date(
    Number(m[3]),
    Number(m[2]) - 1,
    Number(m[1]),
    Number(m[4] ?? 0),
    Number(m[5] ?? 0),
  ).getTime();
}

function formatShortBrDate(raw: string): string | undefined {
  const m = raw.match(/(\d{2}\/\d{2})(?:\/\d{2,4})?/);
  return m ? m[1] : undefined;
}

function parseDeadlineDateParts(
  rawDate: string,
  existingIso?: string,
  fallbackYear = new Date().getFullYear(),
): { isoDate?: string; dateLabel: string; timeLabel?: string } {
  const trimmed = rawDate.replace(/\s+/g, ' ').trim();
  const timeMatch = /(\d{2}:\d{2})/.exec(trimmed);
  const timeLabel = timeMatch?.[1];

  if (existingIso && /^\d{4}-\d{2}-\d{2}$/.test(existingIso)) {
    return {
      isoDate: existingIso,
      dateLabel: trimmed || existingIso,
      timeLabel,
    };
  }

  const isoDirect = /(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (isoDirect) {
    return {
      isoDate: `${isoDirect[1]}-${isoDirect[2]}-${isoDirect[3]}`,
      dateLabel: trimmed,
      timeLabel,
    };
  }

  const br = /(\d{2})\/(\d{2})(?:\/(\d{2,4}))?/.exec(trimmed);
  if (!br) {
    return { dateLabel: trimmed };
  }
  const day = Number(br[1]);
  const month = Number(br[2]);
  const rawYear = br[3];
  const year = rawYear
    ? rawYear.length === 2
      ? 2000 + Number(rawYear)
      : Number(rawYear)
    : fallbackYear;
  const check = new Date(year, month - 1, day);
  if (check.getFullYear() !== year || check.getMonth() !== month - 1 || check.getDate() !== day) {
    return { dateLabel: trimmed };
  }
  const isoDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return {
    isoDate,
    dateLabel: trimmed || `${br[1]}/${br[2]}/${year}`,
    timeLabel,
  };
}

const MATERIAL_NOISE_RE =
  /^adicionad[oa]\s+(arquivo|link|refer[êe]ncia|conte[úu]do|t[óo]pico|f[óo]rum|chat|enquete)|^nova\s+not[ií]cia|^novo\s+t[óo]pico/i;
const REAL_DEADLINE_RE = /tarefa|avalia[çc][ãa]o|prova|exame|entrega|prazo/i;

function isValidAvaDeadline(title: string, source?: AvaDeadlineItem['source']): boolean {
  const clean = title.replace(/\s+/g, ' ').trim();
  if (!clean || MATERIAL_NOISE_RE.test(clean)) return false;
  if (source === 'tarefa' || source === 'avaliacao') return true;
  return REAL_DEADLINE_RE.test(clean);
}

function normalizeDeadlines(items: AvaDeadlineItem[]): AvaDeadlineItem[] {
  const out: AvaDeadlineItem[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    const title = item.title.replace(/\s+/g, ' ').trim();
    if (!isValidAvaDeadline(title, item.source)) continue;
    const parsed = parseDeadlineDateParts(item.dateLabel, item.isoDate);
    const dateKey = parsed.isoDate ?? parsed.dateLabel;
    if (!dateKey) continue;
    const dedupKey = `${dateKey}::${title.toLowerCase()}`;
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);
    out.push({
      title,
      dateLabel: parsed.dateLabel || parsed.isoDate || '',
      isoDate: parsed.isoDate,
      timeLabel: item.timeLabel ?? parsed.timeLabel,
      source: item.source,
    });
  }
  return out
    .sort((a, b) => (a.isoDate ?? '9999-99-99').localeCompare(b.isoDate ?? '9999-99-99'))
    .slice(0, 30);
}

export function saveAvaSnapshot(model: AvaModel, extraDeadlines?: AvaDeadlineItem[]): void {
  const codigo = model.codigoDisciplina.trim().toUpperCase();
  if (!codigo || codigo === 'AVA') return;

  let ultimoMaterial: string | undefined;
  let proximaAtividade: string | undefined;
  let materiaisCount = 0;

  // Os tópicos do AVA vêm em ordem cronológica crescente (do início ao fim do semestre),
  // portanto percorremos de trás para frente para capturar a postagem mais recente primeiro.
  for (let i = model.topicos.length - 1; i >= 0; i--) {
    const topico = model.topicos[i]!;
    materiaisCount += topico.materiais.length;
    for (let j = topico.materiais.length - 1; j >= 0; j--) {
      const mat = topico.materiais[j]!;
      if (!ultimoMaterial && (mat.kind === 'pdf' || mat.kind === 'file' || mat.kind === 'link')) {
        ultimoMaterial = mat.label;
      }
      if (!proximaAtividade && mat.kind === 'task') {
        proximaAtividade = mat.label;
      }
    }
  }

  const extractedDeadlines: AvaDeadlineItem[] = [];
  for (const act of model.atividadesRecentes) {
    const desc = act.descricao.replace(/\s+/g, ' ').trim();
    if (!desc || /^nova not[ií]cia cadastrada$/i.test(desc)) continue;
    if (!proximaAtividade) {
      proximaAtividade = `${act.data ? `${act.data} · ` : ''}${desc}`;
    }
    if (!isValidAvaDeadline(desc, 'atividade')) continue;
    const parsed = parseDeadlineDateParts(act.data || desc);
    if (parsed.isoDate) {
      extractedDeadlines.push({
        title: desc,
        dateLabel: parsed.dateLabel,
        isoDate: parsed.isoDate,
        timeLabel: parsed.timeLabel,
        source: /avalia|prova|exame/i.test(desc) ? 'avaliacao' : 'atividade',
      });
    }
  }

  const latestNoticia = model.noticias.length
    ? [...model.noticias].sort((a, b) => parseBrDateMs(b.data) - parseBrDateMs(a.data))[0]
    : undefined;
  const ultimoAviso = latestNoticia?.titulo;
  const ultimoAvisoData = latestNoticia?.data ? formatShortBrDate(latestNoticia.data) : undefined;
  const ultimoAvisoId = latestNoticia?.id;

  const existing = readJsonMap<AvaCourseSnapshot>(AVA_CACHE_KEY);
  const prev = existing[codigo];

  const normalizedExtra: AvaDeadlineItem[] = [];
  for (const dl of extraDeadlines ?? []) {
    normalizedExtra.push({
      ...dl,
      source: dl.source ?? (/avalia|prova|exame/i.test(dl.title) ? 'avaliacao' : 'tarefa'),
    });
  }

  const mergedDeadlines = normalizeDeadlines([
    ...normalizedExtra,
    ...extractedDeadlines,
    ...(prev?.deadlines ?? []),
  ]);

  const officialFaltas =
    model.frequencia && Number.isFinite(model.frequencia.totalFaltas)
      ? Math.round(model.frequencia.totalFaltas)
      : model.boletim && model.boletim.faltas !== null && Number.isFinite(model.boletim.faltas)
        ? Math.round(model.boletim.faltas)
        : prev?.officialFaltas;

  // Preserva campos já sincronizados caso esteja em uma subpágina sem tópicos visíveis
  const nextSnapshot: AvaCourseSnapshot = {
    codigo,
    nomeDisciplina: model.nomeDisciplina || prev?.nomeDisciplina,
    ultimoMaterial: ultimoMaterial ?? prev?.ultimoMaterial,
    proximaAtividade: proximaAtividade ?? prev?.proximaAtividade,
    ultimoAviso: ultimoAviso ?? prev?.ultimoAviso,
    ultimoAvisoData: ultimoAviso ? ultimoAvisoData : prev?.ultimoAvisoData,
    ultimoAvisoId: ultimoAviso ? ultimoAvisoId : prev?.ultimoAvisoId,
    deadlines: mergedDeadlines.length ? mergedDeadlines : undefined,
    officialFaltas,
    topicosCount: model.topicos.length || prev?.topicosCount || 0,
    materiaisCount: materiaisCount || prev?.materiaisCount || 0,
    updatedAt: Date.now(),
  };

  existing[codigo] = nextSnapshot;
  writeJsonMap(AVA_CACHE_KEY, existing);

  if (model.frequencia) {
    syncCourseAttendanceFromAva(
      codigo,
      model.frequencia.totalFaltas,
      model.frequencia.maxFaltas ?? null,
    );
  } else if (model.boletim && model.boletim.faltas !== null) {
    syncCourseAttendanceFromAva(codigo, model.boletim.faltas, null);
  }
}

export interface AvaScheduledDeadline extends AvaDeadlineItem {
  codigo: string;
  courseName?: string;
}

export function getAllAvaDeadlines(turmas: TurmaItem[] = []): AvaScheduledDeadline[] {
  const snapshots = readJsonMap<AvaCourseSnapshot>(AVA_CACHE_KEY);
  const courseNameByCode = new Map<string, string>();
  for (const t of turmas) {
    courseNameByCode.set(t.codigoDisciplina.trim().toUpperCase(), t.nomeDisciplina);
  }

  const out: AvaScheduledDeadline[] = [];
  for (const snap of Object.values(snapshots)) {
    if (!snap || !Array.isArray(snap.deadlines)) continue;
    const code = snap.codigo.trim().toUpperCase();
    const courseName = courseNameByCode.get(code) ?? snap.nomeDisciplina;
    for (const dl of snap.deadlines) {
      if (!dl || !dl.title) continue;
      if (!isValidAvaDeadline(dl.title, dl.source)) continue;
      out.push({
        ...dl,
        codigo: code,
        courseName,
      });
    }
  }

  return out.sort((a, b) => (a.isoDate ?? '9999-99-99').localeCompare(b.isoDate ?? '9999-99-99'));
}

export function getAvaDeadlinesForDate(
  date: Date,
  turmas: TurmaItem[] = [],
): AvaScheduledDeadline[] {
  const iso = toIsoDate(date);
  return getAllAvaDeadlines(turmas).filter((dl) => dl.isoDate === iso);
}

export interface PendingAvaNotice {
  codigo: string;
  noticeId?: string;
  noticeTitle?: string;
  createdAt: number;
}

const PENDING_AVA_NOTICE_KEY = 'sigaa_pending_ava_notice_v1';
const PENDING_AVA_NOTICE_TTL_MS = 60_000;

export function setPendingAvaNotice(codigoDisciplina: string, noticeId?: string, noticeTitle?: string): void {
  const codigo = codigoDisciplina.trim().toUpperCase();
  if (!codigo) return;
  try {
    const payload: PendingAvaNotice = {
      codigo,
      noticeId: noticeId || undefined,
      noticeTitle: noticeTitle || undefined,
      createdAt: Date.now(),
    };
    localStorage.setItem(PENDING_AVA_NOTICE_KEY, safeJsonStringify(payload));
  } catch {
    /* ignore */
  }
}

export function consumePendingAvaNotice(codigoDisciplina: string): PendingAvaNotice | null {
  const codigo = codigoDisciplina.trim().toUpperCase();
  if (!codigo) return null;
  try {
    const raw = localStorage.getItem(PENDING_AVA_NOTICE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingAvaNotice;
    if (Date.now() - parsed.createdAt > PENDING_AVA_NOTICE_TTL_MS) {
      localStorage.removeItem(PENDING_AVA_NOTICE_KEY);
      return null;
    }
    if (parsed.codigo !== codigo) return null;
    localStorage.removeItem(PENDING_AVA_NOTICE_KEY);
    return parsed;
  } catch {
    return null;
  }
}

export function getAvaSnapshot(codigoDisciplina: string): AvaCourseSnapshot | null {
  const codigo = codigoDisciplina.trim().toUpperCase();
  if (!codigo) return null;
  const map = readJsonMap<AvaCourseSnapshot>(AVA_CACHE_KEY);
  return map[codigo] ?? null;
}

function topicDoneKey(codigo: string, titulo: string): string {
  return `${codigo.trim().toUpperCase()}::${titulo.trim()}`;
}

export function isTopicDone(codigo: string, titulo: string): boolean {
  const map = readJsonMap<boolean>(TOPICS_DONE_KEY);
  return Boolean(map[topicDoneKey(codigo, titulo)]);
}

export function toggleTopicDone(codigo: string, titulo: string): boolean {
  const map = readJsonMap<boolean>(TOPICS_DONE_KEY);
  const k = topicDoneKey(codigo, titulo);
  const next = !map[k];
  if (next) {
    map[k] = true;
  } else {
    delete map[k];
  }
  writeJsonMap(TOPICS_DONE_KEY, map);
  return next;
}

export interface CustomScheduleEvent {
  id: string;
  titulo: string;
  inicio: string;
  fim: string;
  turma?: string;
  sala?: string;
  bloco?: string;
  recorrente: boolean;
  diasSemana: Weekday[];
  dataUnica?: string;
}

const CUSTOM_EVENTS_KEY = 'sigaa_nocturne_custom_events_v1';

export function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getCustomEvents(): CustomScheduleEvent[] {
  try {
    const raw = localStorage.getItem(CUSTOM_EVENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CustomScheduleEvent[]) : [];
  } catch {
    return [];
  }
}

function saveCustomEvents(events: CustomScheduleEvent[]): void {
  try {
    localStorage.setItem(CUSTOM_EVENTS_KEY, safeJsonStringify(events));
  } catch {
    /* ignore */
  }
}

export function addCustomEvent(ev: Omit<CustomScheduleEvent, 'id'>): CustomScheduleEvent {
  const events = getCustomEvents();
  const item: CustomScheduleEvent = {
    ...ev,
    id: `ev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
  };
  events.push(item);
  saveCustomEvents(events);
  return item;
}

export function removeCustomEvent(id: string): void {
  const events = getCustomEvents().filter((e) => e.id !== id);
  saveCustomEvents(events);
}

export function getCustomEventsForDate(date: Date, weekday: Weekday): CustomScheduleEvent[] {
  const iso = toIsoDate(date);
  return getCustomEvents().filter((ev) =>
    ev.recorrente ? ev.diasSemana.includes(weekday) : ev.dataUnica === iso,
  );
}

/* --------------------------------------------------------------------------
 * Controle de Faltas (SIGAA AVA + ajuste manual local)
 * ------------------------------------------------------------------------ */

export interface CourseAttendanceRecord {
  avaFaltas: number | null;
  avaMaxFaltas: number | null;
  manualOffset: number;
  pendingOfficialFaltas?: number | null;
  updatedAt: number;
}

export interface CourseAttendanceView {
  totalFaltas: number;
  maxFaltas: number;
  remainingHours: number;
  remainingClasses2h: number;
  exceededHours: number;
  limitReached: boolean;
  statusHint: string;
  avaFaltas: number | null;
  manualOffset: number;
  officialFaltas: number | null;
  hasOfficialDiff: boolean;
  ratio: number;
  level: 'ok' | 'warn' | 'danger';
}

function buildAttendanceHint(
  maxFaltas: number,
  totalFaltas: number,
): Pick<
  CourseAttendanceView,
  'remainingHours' | 'remainingClasses2h' | 'exceededHours' | 'limitReached' | 'statusHint'
> {
  const remainingHours = Math.max(0, maxFaltas - totalFaltas);
  const remainingClasses2h = Math.floor(remainingHours / 2);
  const exceededHours = Math.max(0, totalFaltas - maxFaltas);
  const limitReached = totalFaltas >= maxFaltas;

  let statusHint: string;
  if (exceededHours > 0) {
    statusHint = `Limite de 25% atingido (+${exceededHours}h)`;
  } else if (remainingHours === 0) {
    statusHint = 'Limite de 25% atingido';
  } else if (remainingClasses2h >= 1) {
    statusHint = `Restam ${remainingClasses2h} ${remainingClasses2h === 1 ? 'aula' : 'aulas'} (2h)`;
  } else {
    statusHint = `Resta ${remainingHours}h até o limite`;
  }

  return {
    remainingHours,
    remainingClasses2h,
    exceededHours,
    limitReached,
    statusHint,
  };
}

function toAttendanceView(
  rec: CourseAttendanceRecord | undefined,
  fallbackMaxFaltas: number,
  snapshotOfficialFaltas: number | null = null,
): CourseAttendanceView {
  const safeFallback =
    Number.isFinite(fallbackMaxFaltas) && fallbackMaxFaltas > 0
      ? Math.min(200, Math.round(fallbackMaxFaltas))
      : 16;
  const maxFaltas =
    rec?.avaMaxFaltas && Number.isFinite(rec.avaMaxFaltas) && rec.avaMaxFaltas > 0 && rec.avaMaxFaltas <= 200
      ? Math.round(rec.avaMaxFaltas)
      : safeFallback;

  const maxPlausibleCourseHours = maxFaltas * 4;
  const rawAva = rec?.avaFaltas ?? null;
  const avaFaltas =
    rawAva !== null && Number.isFinite(rawAva) && rawAva >= 0 && rawAva <= maxPlausibleCourseHours
      ? Math.round(rawAva)
      : null;

  const rawOffset = rec?.manualOffset ?? 0;
  const finiteOffset = Number.isFinite(rawOffset) ? Math.round(rawOffset) : 0;
  const base = avaFaltas ?? 0;
  const maxAllowedTotal = Math.max(base, maxFaltas + 4);
  const unclampedTotal = Math.max(0, base + finiteOffset);
  const totalFaltas = Math.min(maxAllowedTotal, unclampedTotal);
  const manualOffset = totalFaltas - base;

  const rawOfficial = rec?.pendingOfficialFaltas ?? avaFaltas ?? snapshotOfficialFaltas;
  const officialFaltas =
    rawOfficial !== null &&
    rawOfficial !== undefined &&
    Number.isFinite(rawOfficial) &&
    rawOfficial >= 0 &&
    rawOfficial <= maxPlausibleCourseHours
      ? Math.round(rawOfficial)
      : null;
  const hasOfficialDiff =
    officialFaltas !== null && (officialFaltas !== totalFaltas || manualOffset !== 0);

  const ratio = maxFaltas > 0 ? Math.min(1, totalFaltas / maxFaltas) : 0;
  const pct = maxFaltas > 0 ? totalFaltas / maxFaltas : 0;
  const level: 'ok' | 'warn' | 'danger' =
    pct >= 0.9 ? 'danger' : pct >= 0.75 ? 'warn' : 'ok';
  return {
    totalFaltas,
    maxFaltas,
    ...buildAttendanceHint(maxFaltas, totalFaltas),
    avaFaltas,
    manualOffset,
    officialFaltas,
    hasOfficialDiff,
    ratio,
    level,
  };
}

export function getCourseAttendance(
  codigoDisciplina: string,
  fallbackMaxFaltas = 16,
): CourseAttendanceView {
  const code = codigoDisciplina.trim().toUpperCase();
  if (!code) return toAttendanceView(undefined, fallbackMaxFaltas);
  const map = readJsonMap<CourseAttendanceRecord>(ATTENDANCE_KEY);
  const snap = getAvaSnapshot(code);
  const snapOfficial =
    snap?.officialFaltas !== undefined && Number.isFinite(snap.officialFaltas)
      ? Math.round(snap.officialFaltas)
      : null;
  return toAttendanceView(map[code], fallbackMaxFaltas, snapOfficial);
}

export function syncCourseAttendanceFromAva(
  codigoDisciplina: string,
  avaFaltas: number | null,
  avaMaxFaltas: number | null = null,
): void {
  const code = codigoDisciplina.trim().toUpperCase();
  if (!code) return;
  const map = readJsonMap<CourseAttendanceRecord>(ATTENDANCE_KEY);
  const prev = map[code];
  const nextMax =
    avaMaxFaltas !== null && Number.isFinite(avaMaxFaltas) && avaMaxFaltas > 0 && avaMaxFaltas <= 200
      ? Math.round(avaMaxFaltas)
      : (prev?.avaMaxFaltas ?? null);
  const maxPlausible = (nextMax ?? 40) * 4;
  const nextOfficial =
    avaFaltas !== null && Number.isFinite(avaFaltas) && avaFaltas >= 0 && avaFaltas <= maxPlausible
      ? Math.round(avaFaltas)
      : null;

  if (nextOfficial === null) {
    if (nextMax !== (prev?.avaMaxFaltas ?? null)) {
      map[code] = {
        avaFaltas: prev?.avaFaltas ?? null,
        avaMaxFaltas: nextMax,
        manualOffset: Number.isFinite(prev?.manualOffset) ? Math.round(prev!.manualOffset) : 0,
        pendingOfficialFaltas: prev?.pendingOfficialFaltas ?? null,
        updatedAt: Date.now(),
      };
      writeJsonMap(ATTENDANCE_KEY, map);
    }
    return;
  }

  const prevOffset = Number.isFinite(prev?.manualOffset) ? Math.round(prev!.manualOffset) : 0;
  const prevAva = prev?.avaFaltas ?? null;
  const prevTotal = Math.max(0, (prevAva ?? 0) + prevOffset);
  const hasPrevCount = prev !== undefined && (prevAva !== null || prevOffset !== 0);

  // Nunca sobrescreve contagem manual ou divergente: guarda como pendência oficial para 1 clique
  if (hasPrevCount && (prevOffset !== 0 || nextOfficial !== prevTotal)) {
    map[code] = {
      avaFaltas: prevAva,
      avaMaxFaltas: nextMax,
      manualOffset: prevOffset,
      pendingOfficialFaltas: nextOfficial,
      updatedAt: Date.now(),
    };
    writeJsonMap(ATTENDANCE_KEY, map);
    return;
  }

  map[code] = {
    avaFaltas: nextOfficial,
    avaMaxFaltas: nextMax,
    manualOffset: 0,
    pendingOfficialFaltas: null,
    updatedAt: Date.now(),
  };
  writeJsonMap(ATTENDANCE_KEY, map);
}

export function applyOfficialAttendance(
  codigoDisciplina: string,
  fallbackMaxFaltas = 16,
): CourseAttendanceView {
  const code = codigoDisciplina.trim().toUpperCase();
  if (!code) return toAttendanceView(undefined, fallbackMaxFaltas);
  const map = readJsonMap<CourseAttendanceRecord>(ATTENDANCE_KEY);
  const prev = map[code];
  const snap = getAvaSnapshot(code);
  const official =
    prev?.pendingOfficialFaltas ??
    (snap?.officialFaltas !== undefined && Number.isFinite(snap.officialFaltas)
      ? Math.round(snap.officialFaltas)
      : null) ??
    prev?.avaFaltas ??
    null;

  if (official === null) {
    return toAttendanceView(prev, fallbackMaxFaltas, null);
  }

  const next: CourseAttendanceRecord = {
    avaFaltas: official,
    avaMaxFaltas: prev?.avaMaxFaltas ?? null,
    manualOffset: 0,
    pendingOfficialFaltas: null,
    updatedAt: Date.now(),
  };
  map[code] = next;
  writeJsonMap(ATTENDANCE_KEY, map);
  if (snap && snap.officialFaltas !== official) {
    const avaMap = readJsonMap<AvaCourseSnapshot>(AVA_CACHE_KEY);
    if (avaMap[code]) {
      avaMap[code] = { ...avaMap[code]!, officialFaltas: official };
      writeJsonMap(AVA_CACHE_KEY, avaMap);
    }
  }
  return toAttendanceView(next, fallbackMaxFaltas, official);
}

export function adjustCourseAttendance(
  codigoDisciplina: string,
  delta: number,
  fallbackMaxFaltas = 16,
): CourseAttendanceView {
  const code = codigoDisciplina.trim().toUpperCase();
  if (!code) return toAttendanceView(undefined, fallbackMaxFaltas);
  const map = readJsonMap<CourseAttendanceRecord>(ATTENDANCE_KEY);
  const prev = map[code] ?? {
    avaFaltas: null,
    avaMaxFaltas: null,
    manualOffset: 0,
    pendingOfficialFaltas: null,
    updatedAt: Date.now(),
  };
  const safeMax =
    prev.avaMaxFaltas && Number.isFinite(prev.avaMaxFaltas) && prev.avaMaxFaltas > 0
      ? Math.round(prev.avaMaxFaltas)
      : Math.max(1, Math.round(fallbackMaxFaltas || 16));
  const base =
    prev.avaFaltas !== null && Number.isFinite(prev.avaFaltas) && prev.avaFaltas >= 0
      ? Math.round(prev.avaFaltas)
      : 0;
  const minOffset = -base;
  const maxOffset = Math.max(0, safeMax + 4 - base);
  const curOffset = Number.isFinite(prev.manualOffset) ? Math.round(prev.manualOffset) : 0;
  const nextOffset = Math.min(maxOffset, Math.max(minOffset, curOffset + delta));
  const next: CourseAttendanceRecord = {
    ...prev,
    manualOffset: nextOffset,
    updatedAt: Date.now(),
  };
  map[code] = next;
  writeJsonMap(ATTENDANCE_KEY, map);
  const snap = getAvaSnapshot(code);
  return toAttendanceView(next, fallbackMaxFaltas, snap?.officialFaltas ?? null);
}

export function resetCourseAttendanceOffset(
  codigoDisciplina: string,
  fallbackMaxFaltas = 16,
): CourseAttendanceView {
  const code = codigoDisciplina.trim().toUpperCase();
  if (!code) return toAttendanceView(undefined, fallbackMaxFaltas);
  const map = readJsonMap<CourseAttendanceRecord>(ATTENDANCE_KEY);
  const prev = map[code];
  if (!prev) return toAttendanceView(undefined, fallbackMaxFaltas);
  const next: CourseAttendanceRecord = {
    ...prev,
    manualOffset: 0,
    updatedAt: Date.now(),
  };
  map[code] = next;
  writeJsonMap(ATTENDANCE_KEY, map);
  const snap = getAvaSnapshot(code);
  return toAttendanceView(next, fallbackMaxFaltas, snap?.officialFaltas ?? null);
}

/* --------------------------------------------------------------------------
 * Calculadora de Notas por Disciplina (persistida em localStorage)
 * ------------------------------------------------------------------------ */

export type ExtraPointTarget = 'media' | string;

export interface GradeCalcSlot {
  label: string;
  nota: number | null;
  peso: number;
  fromSigaa?: boolean;
}

export interface GradeCalcState {
  count: number;
  slots: GradeCalcSlot[];
  extraPoints?: number;
  extraTarget?: ExtraPointTarget;
  updatedAt: number;
}

function normalizeExtraPoints(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value)) return 0;
  return Math.min(10, Math.max(0, Math.round(value * 100) / 100));
}

function normalizeExtraTarget(target: ExtraPointTarget | undefined, count: number): ExtraPointTarget {
  if (!target || target === 'media') return 'media';
  const idx = Number(target);
  if (Number.isInteger(idx) && idx >= 0 && idx < count) {
    return String(idx);
  }
  return 'media';
}

function buildDefaultGradeSlots(
  count: number,
  official: AvaBoletimAvaliacao[] = [],
): GradeCalcSlot[] {
  const safeCount = Math.min(6, Math.max(2, count));
  const out: GradeCalcSlot[] = [];
  for (let i = 0; i < safeCount; i++) {
    const off = official[i];
    out.push({
      label: off?.label || `Avaliação ${i + 1}`,
      nota: off?.valor ?? null,
      peso: 1,
      fromSigaa: off ? off.valor !== null : false,
    });
  }
  return out;
}

export function getCourseGradeCalc(
  codigoDisciplina: string,
  official: AvaBoletimAvaliacao[] = [],
): GradeCalcState {
  const code = codigoDisciplina.trim().toUpperCase();
  const minCount = Math.min(6, Math.max(2, official.length || 3));
  if (!code) {
    return {
      count: minCount,
      slots: buildDefaultGradeSlots(minCount, official),
      extraPoints: 0,
      extraTarget: 'media',
      updatedAt: Date.now(),
    };
  }
  const map = readJsonMap<GradeCalcState>(GRADE_CALC_KEY);
  const saved = map[code];
  if (!saved || !Array.isArray(saved.slots) || saved.slots.length === 0) {
    return {
      count: minCount,
      slots: buildDefaultGradeSlots(minCount, official),
      extraPoints: 0,
      extraTarget: 'media',
      updatedAt: Date.now(),
    };
  }

  const count = Math.min(6, Math.max(2, saved.count, official.length));
  const slots: GradeCalcSlot[] = [];
  for (let i = 0; i < count; i++) {
    const prevSlot = saved.slots[i];
    const off = official[i];
    // Se o SIGAA já divulgou uma nota oficial para este índice, mantém o valor oficial atualizado
    const hasOfficial = off !== undefined && off.valor !== null;
    slots.push({
      label: off?.label || prevSlot?.label || `Avaliação ${i + 1}`,
      nota: hasOfficial ? off!.valor : (prevSlot?.nota ?? null),
      peso: prevSlot && Number.isFinite(prevSlot.peso) && prevSlot.peso > 0 ? prevSlot.peso : 1,
      fromSigaa: hasOfficial,
    });
  }
  return {
    count,
    slots,
    extraPoints: normalizeExtraPoints(saved.extraPoints),
    extraTarget: normalizeExtraTarget(saved.extraTarget, count),
    updatedAt: saved.updatedAt || Date.now(),
  };
}

export function saveCourseGradeCalc(
  codigoDisciplina: string,
  count: number,
  slots: GradeCalcSlot[],
  extraPoints = 0,
  extraTarget: ExtraPointTarget = 'media',
): GradeCalcState {
  const code = codigoDisciplina.trim().toUpperCase();
  const safeCount = Math.min(6, Math.max(2, Math.round(count)));
  const normalized: GradeCalcSlot[] = [];
  for (let i = 0; i < safeCount; i++) {
    const src = slots[i];
    const nota =
      src && src.nota !== null && Number.isFinite(src.nota)
        ? Math.min(10, Math.max(0, src.nota))
        : null;
    const peso =
      src && Number.isFinite(src.peso) && src.peso > 0 ? src.peso : 1;
    normalized.push({
      label: src?.label || `Avaliação ${i + 1}`,
      nota,
      peso,
      fromSigaa: Boolean(src?.fromSigaa),
    });
  }
  const state: GradeCalcState = {
    count: safeCount,
    slots: normalized,
    extraPoints: normalizeExtraPoints(extraPoints),
    extraTarget: normalizeExtraTarget(extraTarget, safeCount),
    updatedAt: Date.now(),
  };
  if (code) {
    const map = readJsonMap<GradeCalcState>(GRADE_CALC_KEY);
    map[code] = state;
    writeJsonMap(GRADE_CALC_KEY, map);
  }
  return state;
}

export function resetCourseGradeCalc(
  codigoDisciplina: string,
  official: AvaBoletimAvaliacao[] = [],
): GradeCalcState {
  const count = Math.min(6, Math.max(2, official.length || 3));
  const slots = buildDefaultGradeSlots(count, official);
  return saveCourseGradeCalc(codigoDisciplina, count, slots, 0, 'media');
}

/* --------------------------------------------------------------------------
 * Backup local JSON versionado (agenda, favoritos, faltas e tópicos)
 * ------------------------------------------------------------------------ */

export interface LocalBackupPayload {
  schema: typeof LOCAL_BACKUP_SCHEMA;
  version: typeof LOCAL_BACKUP_VERSION;
  exportedAt: string;
  data: {
    customEvents: CustomScheduleEvent[];
    favoriteNews: FavoriteNoticiaItem[];
    attendance: Record<string, CourseAttendanceRecord>;
    topicsDone: Record<string, boolean>;
  };
}

export type LocalBackupImportResult =
  | {
      ok: true;
      counts: {
        customEvents: number;
        favoriteNews: number;
        attendance: number;
        topicsDone: number;
      };
    }
  | {
      ok: false;
      error: string;
    };

const VALID_WEEKDAYS = new Set<Weekday>(['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB']);

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

export function exportLocalBackup(): LocalBackupPayload {
  return {
    schema: LOCAL_BACKUP_SCHEMA,
    version: LOCAL_BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      customEvents: getCustomEvents(),
      favoriteNews: loadFavoriteNoticiasSync(),
      attendance: readJsonMap<CourseAttendanceRecord>(ATTENDANCE_KEY),
      topicsDone: readJsonMap<boolean>(TOPICS_DONE_KEY),
    },
  };
}

export function exportLocalBackupJson(): string {
  return safeJsonStringify(exportLocalBackup(), 2);
}

export function importLocalBackup(rawInput: string | unknown): LocalBackupImportResult {
  let parsed: unknown = rawInput;
  if (typeof rawInput === 'string') {
    try {
      parsed = JSON.parse(rawInput);
    } catch {
      return { ok: false, error: 'Arquivo JSON inválido.' };
    }
  }

  if (!isPlainRecord(parsed)) {
    return { ok: false, error: 'Estrutura de backup inválida.' };
  }
  if (parsed.schema !== LOCAL_BACKUP_SCHEMA) {
    return { ok: false, error: 'Esquema de backup incompatível.' };
  }
  if (parsed.version !== LOCAL_BACKUP_VERSION) {
    return { ok: false, error: 'Versão de backup não suportada.' };
  }
  if (!isPlainRecord(parsed.data)) {
    return { ok: false, error: 'Bloco de dados ausente no backup.' };
  }

  const data = parsed.data;
  if (
    !Array.isArray(data.customEvents) ||
    !Array.isArray(data.favoriteNews) ||
    !isPlainRecord(data.attendance) ||
    !isPlainRecord(data.topicsDone)
  ) {
    return { ok: false, error: 'Campos obrigatórios do backup inválidos.' };
  }

  const validatedEvents: CustomScheduleEvent[] = [];
  for (const rawEv of data.customEvents) {
    if (!isPlainRecord(rawEv)) {
      return { ok: false, error: 'Evento inválido encontrado no backup.' };
    }
    if (
      typeof rawEv.id !== 'string' ||
      !rawEv.id.trim() ||
      typeof rawEv.titulo !== 'string' ||
      !rawEv.titulo.trim() ||
      typeof rawEv.inicio !== 'string' ||
      typeof rawEv.fim !== 'string' ||
      typeof rawEv.recorrente !== 'boolean' ||
      !Array.isArray(rawEv.diasSemana)
    ) {
      return { ok: false, error: 'Formato de evento inválido no backup.' };
    }
    const diasSemana = rawEv.diasSemana.filter(
      (d): d is Weekday => typeof d === 'string' && VALID_WEEKDAYS.has(d as Weekday),
    );
    validatedEvents.push({
      id: rawEv.id.trim(),
      titulo: rawEv.titulo.trim(),
      inicio: rawEv.inicio.trim(),
      fim: rawEv.fim.trim(),
      turma: typeof rawEv.turma === 'string' ? rawEv.turma : undefined,
      sala: typeof rawEv.sala === 'string' ? rawEv.sala : undefined,
      bloco: typeof rawEv.bloco === 'string' ? rawEv.bloco : undefined,
      recorrente: rawEv.recorrente,
      diasSemana,
      dataUnica: typeof rawEv.dataUnica === 'string' ? rawEv.dataUnica : undefined,
    });
  }

  const validatedFavs: FavoriteNoticiaItem[] = [];
  const favSeen = new Set<string>();
  for (const rawFav of data.favoriteNews) {
    if (!isPlainRecord(rawFav) || typeof rawFav.id !== 'string' || !rawFav.id || typeof rawFav.titulo !== 'string') {
      return { ok: false, error: 'Aviso favoritado inválido no backup.' };
    }
    if (favSeen.has(rawFav.id)) continue;
    favSeen.add(rawFav.id);
    validatedFavs.push({
      id: rawFav.id,
      titulo: rawFav.titulo,
      dataRaw: typeof rawFav.dataRaw === 'string' ? rawFav.dataRaw : '',
      dataLabel: typeof rawFav.dataLabel === 'string' ? rawFav.dataLabel : '',
      dateIso: typeof rawFav.dateIso === 'string' ? rawFav.dateIso : null,
      anexoUrl: typeof rawFav.anexoUrl === 'string' ? rawFav.anexoUrl : null,
      corpoParagrafos: Array.isArray(rawFav.corpoParagrafos)
        ? rawFav.corpoParagrafos.filter((p): p is string => typeof p === 'string')
        : [],
      resumo: typeof rawFav.resumo === 'string' ? rawFav.resumo : '',
      favoritedAt: typeof rawFav.favoritedAt === 'number' ? rawFav.favoritedAt : Date.now(),
    });
  }

  const validatedAttendance: Record<string, CourseAttendanceRecord> = {};
  for (const [rawCode, rawRec] of Object.entries(data.attendance)) {
    const code = rawCode.trim().toUpperCase();
    if (!code || !isPlainRecord(rawRec) || typeof rawRec.manualOffset !== 'number') {
      return { ok: false, error: 'Registro de faltas inválido no backup.' };
    }
    validatedAttendance[code] = {
      avaFaltas: typeof rawRec.avaFaltas === 'number' && Number.isFinite(rawRec.avaFaltas) ? rawRec.avaFaltas : null,
      avaMaxFaltas:
        typeof rawRec.avaMaxFaltas === 'number' && Number.isFinite(rawRec.avaMaxFaltas)
          ? rawRec.avaMaxFaltas
          : null,
      manualOffset: Number.isFinite(rawRec.manualOffset) ? Math.round(rawRec.manualOffset) : 0,
      pendingOfficialFaltas:
        typeof rawRec.pendingOfficialFaltas === 'number' && Number.isFinite(rawRec.pendingOfficialFaltas)
          ? rawRec.pendingOfficialFaltas
          : null,
      updatedAt: typeof rawRec.updatedAt === 'number' ? rawRec.updatedAt : Date.now(),
    };
  }

  const validatedTopics: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(data.topicsDone)) {
    if (typeof v !== 'boolean') {
      return { ok: false, error: 'Registro de tópicos revisados inválido no backup.' };
    }
    if (v) validatedTopics[k] = true;
  }

  saveCustomEvents(validatedEvents);
  writeJsonMap(ATTENDANCE_KEY, validatedAttendance);
  writeJsonMap(TOPICS_DONE_KEY, validatedTopics);
  try {
    localStorage.setItem(PORTAL_NEWS_FAVORITES, safeJsonStringify(validatedFavs));
  } catch {
    /* ignore */
  }
  void saveFavoriteNoticias(validatedFavs).catch(() => {});

  return {
    ok: true,
    counts: {
      customEvents: validatedEvents.length,
      favoriteNews: validatedFavs.length,
      attendance: Object.keys(validatedAttendance).length,
      topicsDone: Object.keys(validatedTopics).length,
    },
  };
}
