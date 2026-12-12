/**
 * Renderização da grade horária semanal, calendário mensal e utilitários de data/vigência.
 */
import { getCustomEvents, timeToMinutes } from '@/src/core/course-meta';
import { COURSE_PALETTE, escHtml, toTitleCase } from '@/src/ui/design-tokens';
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

export function renderTimetable(turmas: TurmaItem[], colorMap: Map<string, string>): string {
  const recurringEvents = getCustomEvents().filter((e) => e.recorrente);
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

  const timeRanges = Array.from(
    new Set([
      ...turmas.flatMap((t) => t.slots.map((s) => `${s.inicio} – ${s.fim}`)),
      ...recurringEvents.map((e) => `${e.inicio} – ${e.fim}`),
    ]),
  ).sort((a, b) => timeToMinutes(a.split(' – ')[0] ?? '') - timeToMinutes(b.split(' – ')[0] ?? ''));

  if (!timeRanges.length) {
    return `<p style="color:var(--text-muted);font-size:0.82rem;margin:0;">Horários não informados nas turmas atuais.</p>`;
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

    const chips = events
      .map(({ turma, slot }) => {
        const color = colorMap.get(turma.idTurma) ?? COURSE_PALETTE[0];
        return `<button type="button" class="cal-chip" style="--turma-color:${color}" data-open-turma="${escHtml(turma.idTurma)}" title="${escHtml(`${slot.inicio}-${slot.fim} · ${turma.nomeDisciplina} (${turma.local})`)}">
          ${escHtml(slot.inicio.slice(0, 5))} ${escHtml(turma.codigoDisciplina)} · T${escHtml(turma.codigoTurma)}
        </button>`;
      })
      .join('');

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
    const key = `${s.inicio} – ${s.fim}`;
    const list = groups.get(key) ?? [];
    const label = WEEKDAY_SHORT[s.dia] ?? s.dia;
    if (!list.includes(label)) list.push(label);
    groups.set(key, list);
  }
  return Array.from(groups.entries())
    .map(([range, ds]) => `${ds.join(' / ')} · ${range}`)
    .join(' | ');
}
