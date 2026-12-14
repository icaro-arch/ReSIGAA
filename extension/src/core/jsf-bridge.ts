/**
 * JSF Bridge — Aciona eventos no DOM original do SIGAA mantendo 100% da integridade
 * do javax.faces.ViewState, sessões POST e chamadas jsfcljs / A4J.AJAX.Submit.
 */
import { normalizeSpace } from '@/src/recon/util';
import {
  recordIntentionalSigaaAction,
  runWithBridgeDispatch,
} from '@/src/core/sigaa-messages';

let busy = false;
let busyTimeout: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<(isBusy: boolean, label?: string) => void>();

export function onBridgeStateChange(fn: (isBusy: boolean, label?: string) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function resetBridgeState() {
  setBusy(false);
}

function setBusy(state: boolean, label?: string) {
  busy = state;
  clearTimeout(busyTimeout);
  if (state) {
    // Libera automaticamente após 1.2s caso a ação tenha aberto modal/download sem recarregar a aba.
    busyTimeout = setTimeout(() => setBusy(false), 1_200);
  }
  listeners.forEach((fn) => fn(state, label));
}

/** Dispara um clique nativo no elemento original do DOM JSF. */
export function triggerClick(el: Element | null | undefined, label?: string): boolean {
  if (!el || busy) return false;
  const htmlEl = el as HTMLElement;
  const targetAttr = htmlEl.getAttribute('target');
  const onclick = htmlEl.getAttribute('onclick') ?? '';
  const opensNewTab = targetAttr === '_blank' || onclick.includes("'_blank'") || onclick.includes('window.open');
  const resolvedLabel = label ?? (normalizeSpace(htmlEl.textContent) || 'Carregando...');

  if (!opensNewTab) {
    const isFormSubmit = typeof htmlEl.matches === 'function'
      && htmlEl.matches('input[type="submit"], button[type="submit"], form');
    recordIntentionalSigaaAction(htmlEl.ownerDocument, {
      el: htmlEl,
      label: resolvedLabel,
      isFormSubmit,
    });
    setBusy(true, resolvedLabel);
  }
  runWithBridgeDispatch(() => {
    htmlEl.click();
  });
  if (opensNewTab) {
    setBusy(false);
  }
  return true;
}

/** Entra em uma Turma Virtual a partir do Portal do Discente usando o idTurma. */
export function openTurmaVirtual(doc: Document, idTurma: string): boolean {
  const input = doc.querySelector<HTMLInputElement>(
    `#turmas-portal form input[name="idTurma"][value="${CSS.escape(idTurma)}"]`,
  );
  const link = input?.closest('form')?.querySelector<HTMLAnchorElement>('a[onclick*="jsfcljs"], a');
  return triggerClick(link, 'Abrindo Turma Virtual...');
}

/** Aciona um item do menu superior do Portal do Discente (#jscookmenu-screen-reader ou #menu-dropdown). */
export function triggerPortalMenu(doc: Document, actionEl: HTMLElement | null, label?: string): boolean {
  if (!actionEl) return false;
  return triggerClick(actionEl, label);
}

/** Aciona um item do menu lateral da Turma Virtual (#barraEsquerda / #formMenu) pelo texto. */
export function triggerAvaMenu(doc: Document, itemLabel: string): boolean {
  const target = normalizeSpace(itemLabel).toLowerCase();
  const items = Array.from(doc.querySelectorAll<HTMLElement>('#barraEsquerda .itemMenu'));
  const match = items.find((el) => normalizeSpace(el.textContent).toLowerCase() === target);
  const link = match?.closest('a') ?? match;
  return triggerClick(link, `Abrindo ${itemLabel}...`);
}

/** Troca de Turma Virtual usando o modal #formTurma do AVA. */
export function switchAvaTurma(doc: Document, idTurma: string): boolean {
  const radio = doc.querySelector<HTMLInputElement>(
    `#formTurma input.radioTurma[value="${CSS.escape(idTurma)}"]`,
  );
  if (!radio) return false;
  setBusy(true, 'Trocando de turma...');
  radio.checked = true;
  runWithBridgeDispatch(() => {
    radio.click();
  });
  // Caso o handler JS da página não submeta automaticamente no click sintético, força submit do formTurma.
  setTimeout(() => {
    const form = radio.closest('form') as HTMLFormElement | null;
    if (form) form.submit();
  }, 60);
  return true;
}
