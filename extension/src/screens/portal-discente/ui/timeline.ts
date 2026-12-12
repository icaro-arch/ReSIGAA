/**
 * Renderização do roteiro diário (timeline + intervalos livres) e helpers auxiliares do Portal.
 */
import { getCustomEventsForDate, timeToMinutes, toIsoDate } from '@/src/core/course-meta';
import { COURSE_PALETTE, escHtml, ICONS, toTitleCase } from '@/src/ui/design-tokens';
import type { PortalMenuItem, TurmaItem, Weekday } from '../parser';

export function initials(name: string): string {
  const parts = name.replace(/\[|\]/g, '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'UF';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`.toUpperCase();
}

export function findMenuByKeywords(items: PortalMenuItem[], keywords: string[]): PortalMenuItem | undefined {
  for (const kw of keywords) {
    const low = kw.toLowerCase();
    const found = items.find((i) => i.label.toLowerCase().includes(low));
    if (found) return found;
  }
  return undefined;
}

export function formatDurationMinutes(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h > 0 && m > 0) return `${h}h ${m}min`;
  if (h > 0) return `${h}h`;
  return `${m}min`;
}

export function renderDailyTimeline(
  day: Weekday,
  targetDate: Date,
  turmas: TurmaItem[],
  colorMap: Map<string, string>,
  now: Date,
): string {
  const customEvents = getCustomEventsForDate(targetDate, day);
  const items = [
    ...turmas.flatMap((t) =>
      t.slots
        .filter((s) => s.dia === day)
        .map((s) => ({
          kind: 'turma' as const,
          turma: t,
          inicio: s.inicio,
          fim: s.fim,
          startMin: timeToMinutes(s.inicio),
          endMin: timeToMinutes(s.fim),
        })),
    ),
    ...customEvents.map((ev) => ({
      kind: 'custom' as const,
      ev,
      inicio: ev.inicio,
      fim: ev.fim,
      startMin: timeToMinutes(ev.inicio),
      endMin: timeToMinutes(ev.fim),
    })),
  ].sort((a, b) => a.startMin - b.startMin);

const DAY_DISPLAY: Record<Weekday, string> = {
  SEG: 'Seg',
  TER: 'Ter',
  QUA: 'Qua',
  QUI: 'Qui',
  SEX: 'Sex',
  SAB: 'Sáb',
};

const WEEKDAY_ORDER: readonly Weekday[] = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'];

function findNextScheduledClass(day: Weekday, turmas: TurmaItem[]): { day: Weekday; inicio: string; fim: string; nome: string } | null {
  const startIdx = WEEKDAY_ORDER.indexOf(day);
  for (let offset = 1; offset <= WEEKDAY_ORDER.length; offset++) {
    const candidateDay = WEEKDAY_ORDER[(Math.max(0, startIdx) + offset) % WEEKDAY_ORDER.length]!;
    const daySlots = turmas
      .flatMap((t) =>
        t.slots
          .filter((s) => s.dia === candidateDay)
          .map((s) => ({
            day: candidateDay,
            inicio: s.inicio,
            fim: s.fim,
            nome: toTitleCase(t.nomeDisciplina),
            startMin: timeToMinutes(s.inicio),
          })),
      )
      .sort((a, b) => a.startMin - b.startMin);
    if (daySlots.length) {
      const first = daySlots[0]!;
      return { day: first.day, inicio: first.inicio, fim: first.fim, nome: first.nome };
    }
  }
  return null;
}

  if (!items.length) {
    const nextClass = findNextScheduledClass(day, turmas);
    const nextHtml = nextClass
      ? `<span style="font-size:var(--fs-xs);color:var(--text-muted);">Próxima aula: <strong style="color:var(--text-secondary);font-weight:600;">${escHtml(DAY_DISPLAY[nextClass.day])} ${escHtml(nextClass.inicio)}–${escHtml(nextClass.fim)} · ${escHtml(nextClass.nome)}</strong></span>`
      : '';
    return `
      <div class="gap-row" style="flex-direction:column;align-items:center;justify-content:center;gap:0.35rem;padding:1.4rem;text-align:center;">
        <span>Nenhuma aula ou evento previsto para ${escHtml(DAY_DISPLAY[day])} — dia livre para estudo.</span>
        ${nextHtml}
      </div>
    `;
  }

  const nowMins = now.getHours() * 60 + now.getMinutes();
  const isToday = toIsoDate(targetDate) === toIsoDate(now);
  const nextUpcomingIdx = isToday ? items.findIndex((it) => it.startMin > nowMins) : -1;

  const htmlParts: string[] = [];
  for (let i = 0; i < items.length; i++) {
    const cur = items[i]!;
    const minsUntil = cur.startMin - nowMins;
    const ongoing = isToday && cur.startMin >= 0 && nowMins >= cur.startMin && nowMins <= cur.endMin;
    const imminent = isToday && cur.startMin > nowMins && minsUntil <= 60;
    const isNextDistant = isToday && !imminent && i === nextUpcomingIdx;
    const upcoming = isToday && cur.startMin > nowMins;

    let stateLabel = 'Programado';
    if (ongoing) {
      const rem = cur.endMin - nowMins;
      stateLabel = rem > 0 ? `Em andamento · resta ${rem} min` : 'Em Andamento';
    } else if (imminent) {
      stateLabel = `Começa em ${minsUntil} min`;
    } else if (isNextDistant) {
      const h = Math.floor(minsUntil / 60);
      const m = minsUntil % 60;
      stateLabel = h > 0 ? `Próxima · em ${h}h${m ? ` ${m}min` : ''}` : `Próxima · em ${m} min`;
    } else if (upcoming) {
      stateLabel = `Mais tarde · ${cur.inicio}`;
    } else if (isToday) {
      stateLabel = 'Concluída Hoje';
    }

    const slotStateCls = `${ongoing ? 'is-ongoing' : ''} ${imminent ? 'is-imminent' : ''}`.trim();

    if (cur.kind === 'turma') {
      const color = colorMap.get(cur.turma.idTurma) ?? COURSE_PALETTE[0];
      htmlParts.push(`
        <div
          class="timeline-slot is-clickable ${slotStateCls}"
          role="link"
          tabindex="0"
          data-open-turma="${escHtml(cur.turma.idTurma)}"
          aria-label="Abrir AVA de ${escHtml(cur.turma.codigoDisciplina)} · ${escHtml(toTitleCase(cur.turma.nomeDisciplina))}"
          style="--slot-color:${color}"
        >
          <div class="slot-left">
            <div class="slot-time-col">
              <span class="slot-time">${escHtml(cur.inicio)} – ${escHtml(cur.fim)}</span>
              <span class="slot-state">
                <span>${escHtml(stateLabel)}</span>
              </span>
            </div>
            <div style="min-width:0;">
              <div class="slot-title">
                <span class="mono">${escHtml(cur.turma.codigoDisciplina)}</span> · ${escHtml(toTitleCase(cur.turma.nomeDisciplina))}
              </div>
              <div class="slot-meta">
                Turma ${escHtml(cur.turma.codigoTurma)} · ${escHtml(cur.turma.local || 'Local a definir')}
              </div>
            </div>
          </div>
        </div>
      `);
    } else {
      const ev = cur.ev;
      const metaParts = [
        ev.turma ? `Turma ${ev.turma}` : '',
        ev.sala || '',
        ev.bloco || '',
      ].filter(Boolean);
      const badgeLabel = ev.recorrente
        ? `Recorrente · ${ev.diasSemana.join('/')}`
        : 'Evento pontual';
      htmlParts.push(`
        <div class="timeline-slot is-custom ${slotStateCls}" data-custom-event-id="${escHtml(ev.id)}">
          <div class="slot-left">
            <div class="slot-time-col">
              <span class="slot-time">${escHtml(ev.inicio)} – ${escHtml(ev.fim)}</span>
              <span class="slot-state">
                <span>${escHtml(stateLabel)}</span>
              </span>
            </div>
            <div style="min-width:0;">
              <div class="slot-title" style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">
                <span>${escHtml(ev.titulo)}</span>
                <span class="custom-badge">${escHtml(badgeLabel)}</span>
              </div>
              <div class="slot-meta">
                ${escHtml(metaParts.length ? metaParts.join(' · ') : 'Atividade personalizada')}
              </div>
            </div>
          </div>
          <button type="button" class="btn btn-sm" data-del-event="${escHtml(ev.id)}" title="Remover evento">
            ${ICONS.close}
            <span>Remover</span>
          </button>
        </div>
      `);
    }

    const next = items[i + 1];
    if (next && cur.endMin >= 0 && next.startMin - cur.endMin >= 20) {
      const gapMins = next.startMin - cur.endMin;
      const startLabel = cur.fim;
      const endLabel = next.inicio;
      htmlParts.push(`
        <div class="gap-row">
          <div class="gap-left">
            <span>${escHtml(startLabel)} – ${escHtml(endLabel)}</span>
            <span>·</span>
            <span>Intervalo de ${escHtml(formatDurationMinutes(gapMins))}</span>
          </div>
        </div>
      `);
    }
  }

  return `<div class="timeline-list">${htmlParts.join('')}</div>`;
}
