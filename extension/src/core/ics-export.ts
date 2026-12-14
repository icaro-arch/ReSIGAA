/**
 * Exportação client-side da grade horária do SIGAA (UFC) no formato RFC 5545 (.ics).
 */
import type { TurmaItem, Weekday } from '@/src/screens/portal-discente/parser';
import { toTitleCase } from '@/src/ui/design-tokens';
import { formatLocationDisplay } from './course-meta';

const ICS_TZID = 'America/Fortaleza';

const WEEKDAY_TO_BYDAY: Record<Weekday, string> = {
  SEG: 'MO',
  TER: 'TU',
  QUA: 'WE',
  QUI: 'TH',
  SEX: 'FR',
  SAB: 'SA',
};

const WEEKDAY_TO_JS_DAY: Record<Weekday, number> = {
  SEG: 1,
  TER: 2,
  QUA: 3,
  QUI: 4,
  SEX: 5,
  SAB: 6,
};

const WEEKDAY_ORDER: readonly Weekday[] = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function parseBrDateOnly(raw: string): Date | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw.trim());
  if (!m) return null;
  const y = Number(m[3]);
  const mon = Number(m[2]);
  const d = Number(m[1]);
  const dt = new Date(y, mon - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mon - 1 || dt.getDate() !== d) return null;
  return dt;
}

function resolveVigenciaWindow(vigencia: string | undefined, now: Date): { start: Date; end: Date } {
  if (vigencia) {
    const parts = vigencia.split(/\s*-\s*/);
    if (parts.length === 2) {
      const start = parseBrDateOnly(parts[0]!);
      const end = parseBrDateOnly(parts[1]!);
      if (start && end && end >= start) {
        return { start, end };
      }
    }
  }
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 119);
  return { start, end };
}

function parseHhMm(hhmm: string): { hh: number; mm: number } | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!m) return null;
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return { hh, mm };
}

function formatIcsLocalDateTime(date: Date, hhmm: string): string {
  const parsed = parseHhMm(hhmm) ?? { hh: 8, mm: 0 };
  return (
    `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}` +
    `T${pad2(parsed.hh)}${pad2(parsed.mm)}00`
  );
}

function formatIcsUtcStamp(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}` +
    `T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`
  );
}

/**
 * Converte o fim do último dia da vigência em America/Fortaleza (UTC-3, sem horário de verão)
 * para timestamp UTC exigido pelo RFC 5545 em RRULE UNTIL quando DTSTART usa TZID.
 */
function formatIcsUntilUtc(endDate: Date): string {
  const utcEnd = new Date(
    Date.UTC(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 23 + 3, 59, 59),
  );
  return formatIcsUtcStamp(utcEnd);
}

export function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

export function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;
  const chunks: string[] = [];
  let current = '';
  let currentBytes = 0;
  let limit = 75;

  for (const ch of line) {
    const chBytes = encoder.encode(ch).length;
    if (currentBytes + chBytes > limit && current.length > 0) {
      chunks.push(current);
      current = ch;
      currentBytes = chBytes;
      limit = 74; // linhas dobradas iniciam com espaço (' ')
    } else {
      current += ch;
      currentBytes += chBytes;
    }
  }
  if (current.length > 0) chunks.push(current);
  return chunks.join('\r\n ');
}

function sanitizeUidToken(raw: string): string {
  return raw.replace(/[^A-Za-z0-9._-]/g, '-');
}

function findFirstMatchingDate(start: Date, targetJsDays: Set<number>): Date {
  for (let offset = 0; offset < 7; offset++) {
    const candidate = new Date(start.getFullYear(), start.getMonth(), start.getDate() + offset);
    if (targetJsDays.has(candidate.getDay())) {
      return candidate;
    }
  }
  return start;
}

export interface GenerateIcsOptions {
  now?: Date;
  semesterLabel?: string;
}

export function generateScheduleIcs(
  turmas: TurmaItem[],
  options: GenerateIcsOptions = {},
): string {
  const now = options.now ?? new Date();
  const dtStamp = formatIcsUtcStamp(now);
  const calName = options.semesterLabel
    ? `Grade Horária SIGAA (${options.semesterLabel})`
    : 'Grade Horária SIGAA (UFC)';

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ReSIGAA//UFC Grade Horaria//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(calName)}`,
    `X-WR-TIMEZONE:${ICS_TZID}`,
    'BEGIN:VTIMEZONE',
    `TZID:${ICS_TZID}`,
    'BEGIN:STANDARD',
    'DTSTART:19700101T000000',
    'TZOFFSETFROM:-0300',
    'TZOFFSETTO:-0300',
    'TZNAME:BRT',
    'END:STANDARD',
    'END:VTIMEZONE',
  ];

  for (const turma of turmas) {
    if (!turma.slots.length) continue;
    const { start, end } = resolveVigenciaWindow(turma.vigencia, now);
    const cleanName = toTitleCase(turma.nomeDisciplina) || turma.codigoDisciplina;

    interface SlotGroup {
      inicio: string;
      fim: string;
      location: string;
      days: Weekday[];
    }
    const groupMap = new Map<string, SlotGroup>();

    for (const slot of turma.slots) {
      if (!parseHhMm(slot.inicio) || !parseHhMm(slot.fim)) continue;
      const loc = turma.local.trim() ? formatLocationDisplay(turma.local, slot.dia) : '';
      const key = `${slot.inicio}|${slot.fim}|${loc}`;
      let group = groupMap.get(key);
      if (!group) {
        group = { inicio: slot.inicio, fim: slot.fim, location: loc, days: [] };
        groupMap.set(key, group);
      }
      if (!group.days.includes(slot.dia)) {
        group.days.push(slot.dia);
      }
    }

    for (const group of groupMap.values()) {
      const orderedDays = WEEKDAY_ORDER.filter((d) => group.days.includes(d));
      if (!orderedDays.length) continue;

      const byDays = orderedDays.map((d) => WEEKDAY_TO_BYDAY[d]!);
      const jsDays = new Set<number>(orderedDays.map((d) => WEEKDAY_TO_JS_DAY[d]!));
      const firstDate = findFirstMatchingDate(start, jsDays);

      const descParts = [
        `${turma.codigoDisciplina} · Turma ${turma.codigoTurma || '01'}`,
        turma.vigencia ? `Vigência: ${turma.vigencia}` : '',
      ].filter(Boolean);

      const uid = `${sanitizeUidToken(turma.idTurma || turma.codigoDisciplina)}-${group.inicio.replace(':', '')}-${byDays.join('')}@resigaa.ufc.br`;

      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${uid}`);
      lines.push(`DTSTAMP:${dtStamp}`);
      lines.push(`DTSTART;TZID=${ICS_TZID}:${formatIcsLocalDateTime(firstDate, group.inicio)}`);
      lines.push(`DTEND;TZID=${ICS_TZID}:${formatIcsLocalDateTime(firstDate, group.fim)}`);
      lines.push(`RRULE:FREQ=WEEKLY;BYDAY=${byDays.join(',')};UNTIL=${formatIcsUntilUtc(end)}`);
      lines.push(`SUMMARY:${escapeIcsText(cleanName)}`);
      if (group.location && group.location !== 'Local a definir') {
        lines.push(`LOCATION:${escapeIcsText(group.location)}`);
      }
      lines.push(`DESCRIPTION:${escapeIcsText(descParts.join('\n'))}`);
      lines.push('END:VEVENT');
    }
  }

  lines.push('END:VCALENDAR');
  return `${lines.map(foldIcsLine).join('\r\n')}\r\n`;
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadScheduleIcs(
  turmas: TurmaItem[],
  options: GenerateIcsOptions = {},
): string {
  const content = generateScheduleIcs(turmas, options);
  const slug = (options.semesterLabel || 'semestre').replace(/[^A-Za-z0-9._-]+/g, '-');
  downloadTextFile(`grade-sigaa-${slug}.ics`, content, 'text/calendar;charset=utf-8');
  return content;
}
