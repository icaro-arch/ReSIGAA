/**
 * Renderização da grade horária semanal, calendário mensal e utilitários de data/vigência.
 */
import {
  getAllAvaDeadlines,
  getAvaDeadlinesForDate,
  getCustomEvents,
  getCustomEventsForDate,
  timeToMinutes,
} from '@/src/core/course-meta';
import { COURSE_PALETTE, escHtml, ICONS, toTitleCase } from '@/src/ui/design-tokens';
import type { TurmaItem, Weekday } from '../parser';

export const JS_DAY_TO_WEEKDAY: Record<number, Weekday | undefined> = {
  1: 'SEG',
  2: 'TER',
  3: 'QUA',
  4: 'QUI',
  5: 'SEX',
  6: 'SAB',
};

export const WEEKDAY_INDEX: Record<Weekday, number> = {
  SEG: 0,
  TER: 1,
  QUA: 2,
  QUI: 3,
  SEX: 4,
  SAB: 5,
};

export function parseBrDate(br: string): Date | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(br.trim());
  if (!m) return null;
  return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
}

export function isWithinVigencia(date: Date, vigencia?: string): boolean {
  if (!vigencia) return true;
  const parts = vigencia.split(/\s*-\s*/);
  if (parts.length !== 2) return true;
  const start = parseBrDate(parts[0]!);
  const end = parseBrDate(parts[1]!);
  if (!start || !end) return true;
  return date >= start && date <= end;
}

export interface RenderTimetableOptions {
  showExportIcs?: boolean;
}

export function renderTimetable(
  turmas: TurmaItem[],
  colorMap: Map<string, string>,
  options: RenderTimetableOptions = {},
): string {
  const recurringEvents = getCustomEvents().filter((e) => e.recorrente);
  const avaDeadlines = getAllAvaDeadlines(turmas);
  const hasAnyClassSlots = turmas.some((t) => t.slots.length > 0);
  const days: Array<{ key: Weekday; label: string }> = [
    { key: 'SEG', label: 'SEG' },
    { key: 'TER', label: 'TER' },
    { key: 'QUA', label: 'QUA' },
    { key: 'QUI', label: 'QUI' },
    { key: 'SEX', label: 'SEX' },
  ];
  if (
    turmas.some((t) => t.slots.some((s) => s.dia === 'SAB')) ||
    recurringEvents.some((e) => e.diasSemana.includes('SAB'))
  ) {
    days.push({ key: 'SAB', label: 'SÁB' });
  }

  const timeRangeSet = new Set<string>();
  for (const t of turmas) {
    for (const s of t.slots) {
      timeRangeSet.add(`${s.inicio} – ${s.fim}`);
    }
  }
  for (const e of recurringEvents) {
    timeRangeSet.add(`${e.inicio} – ${e.fim}`);
  }
  const timeRanges: string[] = [];
  for (const range of timeRangeSet) {
    timeRanges.push(range);
  }
  timeRanges.sort((a, b) => timeToMinutes(a.split(' – ')[0] ?? '') - timeToMinutes(b.split(' – ')[0] ?? ''));

  const deadlinesHtml = avaDeadlines.length
    ? `
      <div class="tt-deadlines-strip" aria-label="Prazos capturados do AVA">
        <div class="tt-deadlines-title">Prazos capturados do AVA</div>
        <div class="tt-deadlines-list">
          ${avaDeadlines
            .map((dl) => {
              const matched = turmas.find(
                (t) => t.codigoDisciplina.trim().toUpperCase() === dl.codigo,
              );
              const tagText = dl.courseName
                ? `${dl.codigo} · ${toTitleCase(dl.courseName)}`
                : dl.codigo;
              return `
                <div class="tt-deadline-item" ${matched ? `data-open-turma="${escHtml(matched.idTurma)}" role="link" tabindex="0"` : ''} data-ava-deadline="${escHtml(dl.codigo)}">
                  <span class="mono tt-deadline-date">${escHtml(dl.dateLabel || dl.isoDate || 'Sem data')}</span>
                  <span class="tt-deadline-tag">${escHtml(tagText)}</span>
                  <span class="tt-deadline-name">${escHtml(dl.title)}</span>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `
    : '';

  const toolbarHtml = options.showExportIcs
    ? `
      <div class="tt-toolbar">
        <span class="tt-toolbar-hint">Matriz semanal das turmas</span>
        <button type="button" class="btn btn-sm tt-export-btn" id="btn-export-ics" ${hasAnyClassSlots ? '' : 'disabled'}>
          ${ICONS.download}
          <span>Exportar .ics</span>
        </button>
      </div>
    `
    : '';

  if (!timeRanges.length) {
    return `${toolbarHtml}<p style="color:var(--text-muted);font-size:0.82rem;margin:0;">Horários não informados nas turmas atuais.</p>${deadlinesHtml}`;
  }

  const rowsHtml = timeRanges
    .map((range) => {
      const cells = days
        .map((d) => {
          const matches = turmas.filter((t) =>
            t.slots.some((s) => s.dia === d.key && `${s.inicio} – ${s.fim}` === range),
          );
          const customMatches = recurringEvents.filter(
            (e) => e.diasSemana.includes(d.key) && `${e.inicio} – ${e.fim}` === range,
          );
          if (!matches.length && !customMatches.length) {
            return `<td><div class="tt-empty">—</div></td>`;
          }
          const courseHtml = matches
            .map((t) => {
              const color = colorMap.get(t.idTurma) ?? COURSE_PALETTE[0];
              return `<button type="button" class="tt-slot" style="--turma-color:${color}" data-open-turma="${escHtml(t.idTurma)}">
                <strong>${escHtml(t.codigoDisciplina)}</strong>
                <span>${escHtml(toTitleCase(t.nomeDisciplina))}</span>
              </button>`;
            })
            .join('');
          const customHtml = customMatches
            .map((e) => {
              const loc = [e.turma ? `T.${e.turma}` : '', e.sala, e.bloco].filter(Boolean).join(' · ');
              return `<div class="tt-slot is-custom" title="${escHtml(e.titulo)}${loc ? ` (${escHtml(loc)})` : ''}">
                <strong>${escHtml(e.turma || 'EVENTO')}</strong>
                <span>${escHtml(e.titulo)}</span>
              </div>`;
            })
            .join('');
          return `<td>${courseHtml}${customHtml}</td>`;
        })
        .join('');
      return `<tr><td class="time-col">${escHtml(range)}</td>${cells}</tr>`;
    })
    .join('');

  return `
    ${toolbarHtml}
    <div class="timetable-wrap">
      <table class="timetable">
        <thead>
          <tr>
            <th>Horário</th>
            ${days.map((d) => `<th>${d.label}</th>`).join('')}
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
    ${deadlinesHtml}
  `;
}

export function renderMonthCalendar(
  year: number,
  month: number,
  turmas: TurmaItem[],
  colorMap: Map<string, string>,
): string {
  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const gridStart = new Date(year, month, 1 - startOffset);
  const today = new Date();

  const headers = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
    .map((d) => `<div class="cal-dow">${d}</div>`)
    .join('');

  const cells: string[] = [];
  for (let i = 0; i < 42; i++) {
    const cur = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
    const inMonth = cur.getMonth() === month;
    const isToday =
      cur.getDate() === today.getDate() &&
      cur.getMonth() === today.getMonth() &&
      cur.getFullYear() === today.getFullYear();

    const wd = JS_DAY_TO_WEEKDAY[cur.getDay()];
    const events = wd
      ? turmas
          .flatMap((t) =>
            isWithinVigencia(cur, t.vigencia)
              ? t.slots
                  .filter((s) => s.dia === wd)
                  .map((s) => ({ turma: t, slot: s }))
              : [],
          )
          .sort((a, b) => a.slot.inicio.localeCompare(b.slot.inicio))
      : [];

    const customForDay = wd ? getCustomEventsForDate(cur, wd) : [];
    const avaForDay = getAvaDeadlinesForDate(cur, turmas);

    const chips = [
      ...events.map(({ turma, slot }) => {
        const color = colorMap.get(turma.idTurma) ?? COURSE_PALETTE[0];
        return `<button type="button" class="cal-chip" style="--turma-color:${color}" data-open-turma="${escHtml(turma.idTurma)}" title="${escHtml(`${slot.inicio}-${slot.fim} · ${turma.nomeDisciplina} (${turma.local})`)}">
          ${escHtml(slot.inicio.slice(0, 5))} ${escHtml(turma.codigoDisciplina)} · T${escHtml(turma.codigoTurma)}
        </button>`;
      }),
      ...customForDay.map(
        (ev) =>
          `<div class="cal-chip is-custom" title="${escHtml(`${ev.inicio}-${ev.fim} · ${ev.titulo}`)}">${escHtml(ev.inicio.slice(0, 5))} ${escHtml(ev.titulo)}</div>`,
      ),
      ...avaForDay.map((dl) => {
        const matched = turmas.find((t) => t.codigoDisciplina.trim().toUpperCase() === dl.codigo);
        return `<${matched ? 'button type="button"' : 'div'} class="cal-chip is-ava-deadline" ${matched ? `data-open-turma="${escHtml(matched.idTurma)}"` : ''} data-ava-deadline="${escHtml(dl.codigo)}" title="${escHtml(`${dl.dateLabel} · ${dl.codigo} · ${dl.title}`)}">${escHtml(dl.codigo)} · ${escHtml(dl.title)}</${matched ? 'button' : 'div'}>`;
      }),
    ].join('');

    cells.push(`
      <div class="cal-cell ${inMonth ? '' : 'other-month'} ${isToday ? 'is-today' : ''}">
        <span class="cal-day-num">${cur.getDate()}</span>
        ${chips}
      </div>
    `);
  }

  return `<div class="cal-month-grid">${headers}${cells.join('')}</div>`;
}

const WEEKDAY_SHORT: Record<Weekday, string> = {
  SEG: 'Seg',
  TER: 'Ter',
  QUA: 'Qua',
  QUI: 'Qui',
  SEX: 'Sex',
  SAB: 'Sáb',
};

export function summarizeSchedule(t: TurmaItem): string {
  if (!t.slots.length) return t.horarioRaw || 'Horário não informado';
  const groups = new Map<string, string[]>();
  for (const s of t.slots) {
    const key = `${s.inicio}–${s.fim}`;
    const list = groups.get(key) ?? [];
    const label = WEEKDAY_SHORT[s.dia] ?? s.dia;
    if (!list.includes(label)) list.push(label);
    groups.set(key, list);
  }
  const formattedParts: string[] = [];
  for (const [range, ds] of groups.entries()) {
    formattedParts.push(`${ds.join(', ')} · ${range}`);
  }
  return formattedParts.join(' / ');
}
