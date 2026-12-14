import {
  dismissSigaaMessages,
  extractSigaaMessages,
  loadDismissedSigaaMessages,
  observeSigaaMessages,
  type SigaaFeedbackMessage,
  type SigaaMessageSeverity,
} from '@/src/core/sigaa-messages';
import { escHtml, ICONS } from './design-tokens';

const BANNER_STYLE_ID = 'sigaa-feedback-banner-style';
const BANNER_SLOT_ID = 'sigaa-feedback-banner-slot';

const BANNER_CSS = /* css */ `
  .sg-feedback-slot {
    width: 100%;
    max-width: 1120px;
    margin: 0.9rem auto 0;
    padding: 0 1.5rem;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .sg-feedback-slot.is-wide {
    max-width: 1520px;
    padding: 0 var(--s-5, 20px);
  }

  .sg-feedback-slot[hidden] {
    display: none;
  }

  .sg-feedback-banner {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.75rem 0.9rem;
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    color: var(--text-primary);
    font-family: var(--font-sans);
    font-size: var(--fs-sm);
    line-height: 1.45;
  }

  .sg-feedback-banner.is-error {
    border-color: var(--danger);
  }

  .sg-feedback-banner.is-warning {
    border-color: var(--warning);
  }

  .sg-feedback-banner.is-success {
    border-color: var(--success);
  }

  .sg-feedback-banner.is-info {
    border-color: var(--border-strong);
  }

  .sg-feedback-main {
    display: flex;
    align-items: flex-start;
    gap: 0.65rem;
    min-width: 0;
    flex: 1;
  }

  .sg-feedback-icon {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-top: 2px;
    color: var(--text-secondary);
  }

  .sg-feedback-icon .svg-ico {
    width: 16px;
    height: 16px;
  }

  .sg-feedback-banner.is-error .sg-feedback-icon {
    color: var(--danger);
  }

  .sg-feedback-banner.is-warning .sg-feedback-icon {
    color: var(--warning);
  }

  .sg-feedback-banner.is-success .sg-feedback-icon {
    color: var(--success);
  }

  .sg-feedback-copy {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    min-width: 0;
  }

  .sg-feedback-kicker {
    font-size: var(--fs-xs);
    font-weight: 600;
    color: var(--text-secondary);
  }

  .sg-feedback-banner.is-error .sg-feedback-kicker {
    color: var(--danger);
  }

  .sg-feedback-banner.is-warning .sg-feedback-kicker {
    color: var(--warning);
  }

  .sg-feedback-banner.is-success .sg-feedback-kicker {
    color: var(--success);
  }

  .sg-feedback-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .sg-feedback-list li {
    color: var(--text-primary);
    overflow-wrap: anywhere;
  }

  .sg-feedback-close {
    flex-shrink: 0;
    width: 26px;
    height: 26px;
    padding: 0;
    border-radius: var(--radius-sm);
    border: 1px solid transparent;
    background: transparent;
    color: var(--text-muted);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease;
  }

  .sg-feedback-close:hover {
    background: var(--bg-hover);
    border-color: var(--border);
    color: var(--text-primary);
  }

  .sg-feedback-close:focus-visible {
    outline: 2px solid var(--focus-ring);
    outline-offset: 2px;
  }

  .sg-feedback-close .svg-ico {
    width: 14px;
    height: 14px;
  }

  @media (max-width: 768px) {
    .sg-feedback-slot,
    .sg-feedback-slot.is-wide {
      padding: 0 1rem;
    }
  }

  @media (max-width: 480px) {
    .sg-feedback-slot,
    .sg-feedback-slot.is-wide {
      padding: 0 0.75rem;
    }
  }
`;

const SEVERITY_META: Record<
  SigaaMessageSeverity,
  { label: string; icon: string; role: 'alert' | 'status' }
> = {
  error: { label: 'Erro do SIGAA', icon: ICONS.alertCircle, role: 'alert' },
  warning: { label: 'Aviso do SIGAA', icon: ICONS.alertTriangle, role: 'alert' },
  success: { label: 'Confirmação', icon: ICONS.checkCircle, role: 'status' },
  info: { label: 'Informação', icon: ICONS.info, role: 'status' },
};

function ensureSlot(shadow: ShadowRoot): HTMLElement {
  if (!shadow.getElementById(BANNER_STYLE_ID)) {
    const style = shadow.ownerDocument.createElement('style');
    style.id = BANNER_STYLE_ID;
    style.textContent = BANNER_CSS;
    shadow.appendChild(style);
  }

  const existing = shadow.getElementById(BANNER_SLOT_ID);
  if (existing) return existing;

  const slot = shadow.ownerDocument.createElement('section');
  slot.id = BANNER_SLOT_ID;
  slot.className = 'sg-feedback-slot';
  slot.setAttribute('aria-live', 'polite');
  slot.hidden = true;

  const pcTopbar = shadow.querySelector('.pc-topbar-wrap');
  if (pcTopbar) {
    slot.classList.add('is-wide');
    pcTopbar.insertAdjacentElement('afterend', slot);
    return slot;
  }

  const topbar = shadow.querySelector('.topbar-wrap, .ava-topbar, header.topbar');
  if (topbar) {
    topbar.insertAdjacentElement('afterend', slot);
    return slot;
  }

  const shell = shadow.querySelector('.app-shell, .pc-shell');
  if (shell) {
    shell.prepend(slot);
    return slot;
  }

  shadow.prepend(slot);
  return slot;
}

/**
 * Monta e mantém sincronizado o banner unificado de mensagens nativas do SIGAA
 * logo abaixo do cabeçalho nas telas Nível 3 (Shadow DOM).
 */
export function mountLevel3FeedbackBanner(
  doc: Document,
  shadow: ShadowRoot,
): () => void {
  const slot = ensureSlot(shadow);
  let latestMessages = extractSigaaMessages(doc);

  const render = () => {
    const dismissedIds = loadDismissedSigaaMessages();
    const visible = latestMessages.filter((m) => !dismissedIds.has(m.id));
    if (visible.length === 0) {
      slot.hidden = true;
      slot.innerHTML = '';
      return;
    }

    const groups = new Map<SigaaMessageSeverity, SigaaFeedbackMessage[]>();
    for (const msg of visible) {
      const list = groups.get(msg.severity);
      if (list) list.push(msg);
      else groups.set(msg.severity, [msg]);
    }

    const order: SigaaMessageSeverity[] = ['error', 'warning', 'success', 'info'];
    const htmlParts: string[] = [];

    for (const sev of order) {
      const items = groups.get(sev);
      if (!items || items.length === 0) continue;
      const meta = SEVERITY_META[sev];
      const idsAttr = items.map((m) => m.id).join(',');

      htmlParts.push(`
        <div class="sg-feedback-banner is-${sev}" role="${meta.role}">
          <div class="sg-feedback-main">
            <span class="sg-feedback-icon" aria-hidden="true">${meta.icon}</span>
            <div class="sg-feedback-copy">
              <span class="sg-feedback-kicker">${escHtml(meta.label)}</span>
              <ul class="sg-feedback-list">
                ${items.map((m) => `<li>${escHtml(m.text)}</li>`).join('')}
              </ul>
            </div>
          </div>
          <button
            type="button"
            class="sg-feedback-close"
            data-dismiss-feedback="${escHtml(idsAttr)}"
            title="Fechar mensagem"
            aria-label="Fechar mensagem"
          >
            ${ICONS.close}
          </button>
        </div>
      `);
    }

    slot.innerHTML = htmlParts.join('');
    slot.hidden = false;

    for (const btn of Array.from(slot.querySelectorAll<HTMLElement>('[data-dismiss-feedback]'))) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const rawIds = btn.getAttribute('data-dismiss-feedback') ?? '';
        const ids = rawIds.split(',').filter(Boolean);
        dismissSigaaMessages(ids);
        render();
      });
    }
  };

  render();

  const stopObserver = observeSigaaMessages(doc, (nextMessages) => {
    latestMessages = nextMessages;
    render();
  });

  return stopObserver;
}
