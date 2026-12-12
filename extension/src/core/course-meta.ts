/**
 * Metadados inferidos de disciplinas da UFC (departamento/área e carga horária)
 * e cache progressivo local do AVA (armazenado apenas localmente no navegador).
 */
import type { AvaBoletimAvaliacao, AvaModel } from '@/src/screens/ava/parser';
import type { ScheduleSlot, Weekday } from '@/src/screens/portal-discente/parser';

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

export interface AvaCourseSnapshot {
  codigo: string;
  ultimoMaterial?: string;
  proximaAtividade?: string;
  ultimoAviso?: string;
  ultimoAvisoData?: string;
  ultimoAvisoId?: string;
  topicosCount: number;
  materiaisCount: number;
  updatedAt: number;
}

const AVA_CACHE_KEY = 'sigaa_nocturne_ava_cache_v1';
const TOPICS_DONE_KEY = 'sigaa_nocturne_topics_done_v1';
const ATTENDANCE_KEY = 'sigaa_attendance_v1';
const GRADE_CALC_KEY = 'sigaa_grade_calc_v1';

export function inferCourseMeta(codigoDisciplina: string, nomeDisciplina = ''): CourseMeta {
  const code = codigoDisciplina.trim().toUpperCase();
  const name = nomeDisciplina.trim().toUpperCase();
  const prefix = code.slice(0, 2);

  if (prefix === 'CK') {
    return {
      area: 'COMPUTAÇÃO',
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
      area: 'MATEMÁTICA',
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
      area: isExp ? 'FÍSICA · LAB' : 'FÍSICA',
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
      area: 'ENGENHARIA',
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
    area: 'ACADÊMICO',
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
    return { weeklyHours: 4, semesterHours: 64, badgeLabel: '4H/SEM · 64H' };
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
    badgeLabel: `${weeklyHours}H/SEM · ${semesterHours}H`,
  };
}

function readJsonMap<T>(key: string): Record<string, T> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, T>) : {};
  } catch {
    return {};
  }
}

function writeJsonMap<T>(key: string, data: Record<string, T>) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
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

export function saveAvaSnapshot(model: AvaModel): void {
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

  if (!proximaAtividade && model.atividadesRecentes.length) {
    const realAct = model.atividadesRecentes.find(
      (a) => !/^nova not[ií]cia cadastrada$/i.test(a.descricao.trim()),
    );
    if (realAct) {
      proximaAtividade = `${realAct.data ? `${realAct.data} · ` : ''}${realAct.descricao}`;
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

  // Preserva campos já sincronizados caso esteja em uma subpágina sem tópicos visíveis
  const nextSnapshot: AvaCourseSnapshot = {
    codigo,
    ultimoMaterial: ultimoMaterial ?? prev?.ultimoMaterial,
    proximaAtividade: proximaAtividade ?? prev?.proximaAtividade,
    ultimoAviso: ultimoAviso ?? prev?.ultimoAviso,
    ultimoAvisoData: ultimoAviso ? ultimoAvisoData : prev?.ultimoAvisoData,
    ultimoAvisoId: ultimoAviso ? ultimoAvisoId : prev?.ultimoAvisoId,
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
    localStorage.setItem(PENDING_AVA_NOTICE_KEY, JSON.stringify(payload));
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
    localStorage.setItem(CUSTOM_EVENTS_KEY, JSON.stringify(events));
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
  return toAttendanceView(map[code], fallbackMaxFaltas);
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
  const nextAva =
    avaFaltas !== null && Number.isFinite(avaFaltas) && avaFaltas >= 0 && avaFaltas <= maxPlausible
      ? Math.round(avaFaltas)
      : (prev?.avaFaltas ?? null);

  map[code] = {
    avaFaltas: nextAva,
    avaMaxFaltas: nextMax,
    manualOffset: Number.isFinite(prev?.manualOffset) ? Math.round(prev!.manualOffset) : 0,
    updatedAt: Date.now(),
  };
  writeJsonMap(ATTENDANCE_KEY, map);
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
  return toAttendanceView(next, fallbackMaxFaltas);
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
  return toAttendanceView(next, fallbackMaxFaltas);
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
