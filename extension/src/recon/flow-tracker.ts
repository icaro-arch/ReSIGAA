/**
 * Flow tracker: registra a ação do usuário (clique/submit) ANTES da navegação
 * POST, para ligar "tela A --ação--> tela B" quando a próxima página carregar.
 *
 * Usa sessionStorage da página (síncrono, por aba, sobrevive a navegações na
 * mesma origem) — não depende de mensagens assíncronas que podem se perder no unload.
 */
import { parseA4J, parseJsfcljs } from './jsf-events';
import type { ActionDescriptor } from './types';
import { basename, normalizeSpace, randomId } from './util';

const KEY_PENDING = 'sigaaRecon.pendingAction';
const KEY_SESSION = 'sigaaRecon.session';
const KEY_LAST = 'sigaaRecon.lastCapture';
const PENDING_TTL_MS = 60_000;

const ACTIONABLE = 'a, button, input[type=submit], input[type=button], input[type=image], [onclick]';

export function getSession(): string {
  let s = sessionStorage.getItem(KEY_SESSION);
  if (!s) {
    s = `${new Date().toISOString().slice(0, 10)}_${randomId(6)}`;
    sessionStorage.setItem(KEY_SESSION, s);
  }
  return s;
}

export function setLastCapture(captureId: string, screen: string) {
  sessionStorage.setItem(KEY_LAST, JSON.stringify({ captureId, screen }));
}

export function getLastCapture(): { captureId?: string; screen?: string } {
  try {
    return JSON.parse(sessionStorage.getItem(KEY_LAST) ?? '{}');
  } catch {
    return {};
  }
}

export function describe(el: Element, kind: ActionDescriptor['kind']): ActionDescriptor {
  const onclick = el.getAttribute('onclick');
  const jsf = parseJsfcljs(onclick);
  const a4j = parseA4J(onclick);
  const img = el.querySelector('img') ?? (el.tagName === 'INPUT' ? el : null);
  const imgSrc = img?.getAttribute('src');
  const form = (el as HTMLInputElement).form ?? el.closest('form');
  const text =
    normalizeSpace(el.textContent) ||
    normalizeSpace(el.getAttribute('value')) ||
    normalizeSpace(img?.getAttribute('alt'));
  const last = getLastCapture();
  return {
    kind,
    tag: el.tagName.toLowerCase(),
    text: text.slice(0, 100),
    title: el.getAttribute('title') ?? img?.getAttribute('title') ?? undefined,
    img: imgSrc ? basename(imgSrc) : undefined,
    formId: form?.getAttribute('id') ?? form?.getAttribute('name') ?? undefined,
    jsf: jsf ? { form: jsf.form, params: jsf.params } : undefined,
    a4j: a4j ? { form: a4j.form, params: a4j.params } : undefined,
    href: el.tagName === 'A' ? (el.getAttribute('href') ?? '').replace(/;jsessionid=[^?#]*/i, '').slice(0, 200) : undefined,
    at: Date.now(),
    fromCaptureId: last.captureId,
    fromScreen: last.screen,
  };
}

function savePending(desc: ActionDescriptor) {
  sessionStorage.setItem(KEY_PENDING, JSON.stringify(desc));
}

/** Lê a ação pendente sem consumir (para decidir se uma mutação é resposta A4J). */
export function peekPending(): ActionDescriptor | undefined {
  try {
    const raw = sessionStorage.getItem(KEY_PENDING);
    if (!raw) return undefined;
    const d = JSON.parse(raw) as ActionDescriptor;
    return Date.now() - d.at <= PENDING_TTL_MS ? d : undefined;
  } catch {
    return undefined;
  }
}

export function consumePending(): ActionDescriptor | undefined {
  const d = peekPending();
  sessionStorage.removeItem(KEY_PENDING);
  return d;
}

export function installFlowTracker() {
  // Fase de captura: roda antes do onclick inline do JSF disparar a navegação.
  document.addEventListener(
    'click',
    (ev) => {
      const target = ev.target as Element | null;
      const el = target?.closest?.(ACTIONABLE);
      if (el) savePending(describe(el, 'click'));
    },
    true,
  );
  document.addEventListener(
    'submit',
    (ev) => {
      const form = ev.target as HTMLFormElement;
      const submitter = (ev as SubmitEvent).submitter;
      // Se o clique já registrou um botão deste form, não sobrescreve.
      const p = peekPending();
      if (p && Date.now() - p.at < 1000) return;
      savePending(describe(submitter ?? form, 'submit'));
    },
    true,
  );
}
