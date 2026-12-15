/**
 * Monitoramento leve do relógio de sessão do SIGAA (#spanRelogio).
 * Extrai contagem regressiva (`HH:MM` padrão do SIGAA, `HH:MM:SS` opcional ou "Sessão Expirada")
 * e sinaliza quando faltar menos de 5 minutos (< 300s).
 */
import { normalizeSpace } from '@/src/recon/util';

export const SESSION_WARNING_THRESHOLD_SECONDS = 300;

export interface SessionTimerState {
  remainingSeconds: number | null;
  remainingMinutes: number | null;
  formatted: string;
  isExpiringSoon: boolean;
  isExpired: boolean;
}

export interface WatchSessionTimerOptions {
  thresholdSeconds?: number;
  intervalMs?: number;
}

/**
 * Converte texto de `#spanRelogio` em segundos restantes.
 * - `HH:MM` (padrão `Relogio.init(90)` do SIGAA): ex. `"01:30"` -> 5400s (90 min), `"00:04"` -> 240s.
 * - `HH:MM:SS` (opcional/retrocompatível): ex. `"00:04:59"` -> 299s.
 * - `"Sessão Expirada"`: 0s.
 */
export function parseSessionClock(raw: string | null | undefined): number | null {
  const clean = normalizeSpace(raw);
  if (!clean) return null;

  if (/sess[aã]o\s+expirada/i.test(clean)) {
    return 0;
  }

  const match = /(\d{1,3}):(\d{2})(?::(\d{2}))?/.exec(clean);
  if (!match) return null;

  const first = Number(match[1]);
  const second = Number(match[2]);
  const third = match[3] !== undefined ? Number(match[3]) : undefined;

  if (third !== undefined) {
    if (!Number.isFinite(first) || !Number.isFinite(second) || !Number.isFinite(third)) return null;
    if (second >= 60 || third >= 60) return null;
    return first * 3600 + second * 60 + third;
  }

  // Formato padrão SIGAA: HH:MM (horas:minutos)
  if (!Number.isFinite(first) || !Number.isFinite(second) || second >= 60) return null;
  return first * 3600 + second * 60;
}

/** Formata segundos restantes como `MM:SS` ou `HH:MM:SS`. */
export function formatSessionCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

/** Extrai segundos restantes diretamente de `#spanRelogio` no documento. */
export function extractSessionRemainingSeconds(doc: Document): number | null {
  const el = doc.querySelector('#spanRelogio');
  return parseSessionClock(el?.textContent);
}

/** Retorna verdadeiro somente quando a sessão possui tempo válido abaixo do limiar (< 5 min). */
export function isSessionExpiringSoon(
  remainingSeconds: number | null,
  thresholdSeconds = SESSION_WARNING_THRESHOLD_SECONDS,
): boolean {
  return remainingSeconds !== null && remainingSeconds >= 0 && remainingSeconds < thresholdSeconds;
}

/** Gera snapshot estruturado do temporizador de sessão atual. */
export function getSessionTimerState(
  doc: Document,
  thresholdSeconds = SESSION_WARNING_THRESHOLD_SECONDS,
): SessionTimerState {
  const remainingSeconds = extractSessionRemainingSeconds(doc);
  return {
    remainingSeconds,
    remainingMinutes: remainingSeconds !== null ? Math.floor(remainingSeconds / 60) : null,
    formatted: remainingSeconds !== null ? formatSessionCountdown(remainingSeconds) : '--:--',
    isExpiringSoon: isSessionExpiringSoon(remainingSeconds, thresholdSeconds),
    isExpired: remainingSeconds === 0,
  };
}

/**
 * Observa `#spanRelogio` (via MutationObserver + countdown leve por segundo) e
 * notifica somente quando o estado mudar. Retorna função de limpeza.
 */
export function watchSessionTimer(
  doc: Document,
  onUpdate: (state: SessionTimerState) => void,
  options?: WatchSessionTimerOptions,
): () => void {
  const clockEl = doc.querySelector('#spanRelogio');
  if (!clockEl) return () => {};

  const thresholdSeconds = options?.thresholdSeconds ?? SESSION_WARNING_THRESHOLD_SECONDS;
  const intervalMs = options?.intervalMs ?? 1000;

  let lastRaw = normalizeSpace(clockEl.textContent);
  let currentSeconds = parseSessionClock(lastRaw);
  let lastEmitted = `${currentSeconds ?? 'null'}:${isSessionExpiringSoon(currentSeconds, thresholdSeconds)}`;

  const emitIfChanged = () => {
    const expiring = isSessionExpiringSoon(currentSeconds, thresholdSeconds);
    const key = `${currentSeconds ?? 'null'}:${expiring}`;
    if (key === lastEmitted) return;
    lastEmitted = key;
    onUpdate({
      remainingSeconds: currentSeconds,
      remainingMinutes: currentSeconds !== null ? Math.floor(currentSeconds / 60) : null,
      formatted: currentSeconds !== null ? formatSessionCountdown(currentSeconds) : '--:--',
      isExpiringSoon: expiring,
      isExpired: currentSeconds === 0,
    });
  };

  const syncFromDom = (): boolean => {
    const nextRaw = normalizeSpace(clockEl.textContent);
    if (nextRaw === lastRaw) return false;
    lastRaw = nextRaw;
    currentSeconds = parseSessionClock(nextRaw);
    emitIfChanged();
    return true;
  };

  let observer: MutationObserver | null = null;
  if (typeof MutationObserver !== 'undefined') {
    observer = new MutationObserver(() => {
      syncFromDom();
    });
    observer.observe(clockEl, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  }

  const timerId = setInterval(() => {
    if (syncFromDom()) return;
    if (currentSeconds !== null && currentSeconds > 0) {
      currentSeconds -= 1;
      emitIfChanged();
    }
  }, intervalMs);

  return () => {
    observer?.disconnect();
    clearInterval(timerId);
  };
}
