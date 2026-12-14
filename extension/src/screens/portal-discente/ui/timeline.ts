/**
 * Renderização do roteiro diário (timeline + intervalos livres) e helpers auxiliares do Portal.
 */
import {
  formatLocationDisplay,
  getAvaDeadlinesForDate,
  getCustomEventsForDate,
  timeToMinutes,
  toIsoDate,
} from '@/src/core/course-meta';
import { escHtml, ICONS, toTitleCase } from '@/src/ui/design-tokens';
import type { PortalMenuItem, TurmaItem, Weekday } from '../parser';

export { formatLocationDisplay };

export const SESSION_WARNING_THRESHOLD_SEC = 300;

export function parseSessionSeconds(raw: string): number | null {
  const trimmed = raw.replace(/\s+/g, ' ').trim();
  if (!trimmed || trimmed === '--:--') return null;
  if (/sess[aã]o\s+expirada/i.test(trimmed)) return 0;

  const clean = trimmed.replace(/\s+/g, '');
  const hms = /^(\d{1,2}):(\d{2}):(\d{2})$/.exec(clean);
  if (hms) {
    return Number(hms[1]) * 3600 + Number(hms[2]) * 60 + Number(hms[3]);
  }
  // No SIGAA real (#spanRelogio / Relogio.init(90)), o formato de 2 blocos é HH:MM
  const hm = /^(\d{1,3}):(\d{2})$/.exec(clean);
  if (hm) {
    return Number(hm[1]) * 3600 + Number(hm[2]) * 60;
  }
  return null;
}

export function formatSessionCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function initials(name: string): string {
  const parts = name.replace(/\[|\]/g, '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'UF';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`.toUpperCase();
}

const NAME_CONNECTORS = new Set(['da', 'das', 'de', 'do', 'dos', 'e']);

export function shortUserName(name: string): string {
  const clean = toTitleCase(name.replace(/\[|\]/g, '').trim());
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length <= 2) return parts.join(' ') || 'Discente';
  if (NAME_CONNECTORS.has(parts[1]!.toLowerCase()) && parts.length >= 3) {
    return `${parts[0]} ${parts[1]} ${parts[2]}`;
  }
  return `${parts[0]} ${parts[1]}`;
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
  const avaDeadlines = getAvaDeadlinesForDate(targetDate, turmas);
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

  if (!items.length && !avaDeadlines.length) {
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

  const htmlParts: string[] = [];
  for (let i = 0; i < items.length; i++) {
    const cur = items[i]!;
    const minsUntil = cur.startMin - nowMins;
    const ongoing = isToday && cur.startMin >= 0 && nowMins >= cur.startMin && nowMins <= cur.endMin;
    const imminent = isToday && cur.startMin > nowMins && minsUntil <= 60;

    let stateLabel = '';
    if (ongoing) {
      const rem = cur.endMin - nowMins;
      stateLabel = rem > 0 ? `Em andamento · resta ${rem} min` : 'Em andamento';
    } else if (imminent) {
      stateLabel = `Começa em ${minsUntil} min`;
    }

    const slotStateCls = `${ongoing ? 'is-ongoing' : ''} ${imminent ? 'is-imminent' : ''}`.trim();

    if (cur.kind === 'turma') {
      const rawLoc = cur.turma.local.trim();
      const locDisplay = formatLocationDisplay(rawLoc, day);
      const mapQuery = rawLoc ? locDisplay : '';
      const locPillHtml = rawLoc
        ? `<button type="button" class="loc-pill" data-open-map-location="${escHtml(mapQuery)}" title="Ver ${escHtml(locDisplay)} no Mapa do Campus">${ICONS.pin}<span>${escHtml(locDisplay)}</span></button>`
        : `<span class="loc-pill is-static">${ICONS.pin}<span>Local a definir</span></span>`;

      htmlParts.push(`
        <div
          class="timeline-slot is-clickable ${slotStateCls}"
          role="link"
          tabindex="0"
          data-open-turma="${escHtml(cur.turma.idTurma)}"
          aria-label="Abrir AVA de ${escHtml(toTitleCase(cur.turma.nomeDisciplina))}"
        >
          <div class="slot-left">
            <span class="slot-time mono">${escHtml(cur.inicio)} - ${escHtml(cur.fim)}</span>
            <span class="slot-sep" aria-hidden="true">·</span>
            <span class="slot-course-inline">
              <span class="slot-title">${escHtml(toTitleCase(cur.turma.nomeDisciplina))}</span>
              <span class="slot-turma">Turma ${escHtml(cur.turma.codigoTurma)}</span>
            </span>
            ${stateLabel ? `<span class="slot-state">${escHtml(stateLabel)}</span>` : ''}
          </div>
          <div class="slot-right">
            ${locPillHtml}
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
            <span class="slot-time mono">${escHtml(ev.inicio)} - ${escHtml(ev.fim)}</span>
            <span class="slot-sep" aria-hidden="true">·</span>
            <span class="slot-title">${escHtml(ev.titulo)}</span>
            <span class="custom-badge">${escHtml(badgeLabel)}</span>
            <span class="slot-turma">${escHtml(metaParts.length ? metaParts.join(' · ') : 'Atividade personalizada')}</span>
            ${stateLabel ? `<span class="slot-state">${escHtml(stateLabel)}</span>` : ''}
          </div>
          <div class="slot-right">
            <button type="button" class="btn btn-sm" data-del-event="${escHtml(ev.id)}" title="Remover evento">
              ${ICONS.close}
              <span>Remover</span>
            </button>
          </div>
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
            <span class="mono">${escHtml(startLabel)} - ${escHtml(endLabel)}</span>
            <span>·</span>
            <span>Intervalo de ${escHtml(formatDurationMinutes(gapMins))}</span>
          </div>
          <span class="gap-line" aria-hidden="true"></span>
        </div>
      `);
    }
  }

  const turmaByCode = new Map<string, TurmaItem>();
  for (const t of turmas) {
    turmaByCode.set(t.codigoDisciplina.trim().toUpperCase(), t);
  }

  for (const dl of avaDeadlines) {
    const matchedTurma = turmaByCode.get(dl.codigo.trim().toUpperCase());
    const courseTag = dl.courseName ? `${dl.codigo} · ${toTitleCase(dl.courseName)}` : dl.codigo;
    const kindLabel = dl.source === 'avaliacao' ? 'Avaliação AVA' : 'Prazo AVA';
    htmlParts.push(`
      <div
        class="timeline-slot is-ava-deadline ${matchedTurma ? 'is-clickable' : ''}"
        ${matchedTurma ? `role="link" tabindex="0" data-open-turma="${escHtml(matchedTurma.idTurma)}" aria-label="Abrir AVA de ${escHtml(courseTag)}"` : ''}
        data-ava-deadline="${escHtml(dl.codigo)}"
      >
        <div class="slot-left">
          <span class="slot-time mono">${escHtml(dl.timeLabel || dl.dateLabel || 'Prazo')}</span>
          <span class="slot-sep" aria-hidden="true">·</span>
          <span class="slot-title">${escHtml(dl.title)}</span>
          <span class="ava-deadline-tag">${escHtml(courseTag)}</span>
        </div>
        <div class="slot-right">
          <span class="slot-deadline-kind">${escHtml(kindLabel)}</span>
        </div>
      </div>
    `);
  }

  return `<div class="timeline-list">${htmlParts.join('')}</div>`;
}
