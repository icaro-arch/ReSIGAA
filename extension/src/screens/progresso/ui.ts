/**
 * Nível 3 — Tela de carregamento elegante para /sigaa/progresso.jsf
 * ("Por favor, aguarde enquanto carregamos as suas permissões...").
 */
import { normalizeSpace } from '@/src/recon/util';
import { escHtml, SHADOW_BASE_CSS } from '@/src/ui/design-tokens';

const PROGRESSO_CSS = /* css */ `
  ${SHADOW_BASE_CSS}

  .progress-wrap {
    min-height: 100vh;
    background: var(--bg-app);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2rem 2rem 64px;
  }

  .progress-card {
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    padding: 2.25rem 2.5rem;
    text-align: center;
    max-width: 420px;
    width: 100%;
    box-shadow: none;
  }

  .spinner {
    width: 44px;
    height: 44px;
    margin: 0 auto 1.25rem;
    border-radius: var(--radius-full);
    border: 3px solid var(--border-subtle);
    border-top-color: var(--accent);
    animation: sigaa-spin 0.85s linear infinite;
  }

  @keyframes sigaa-spin {
    to {
      transform: rotate(360deg);
    }
  }

  .progress-card h2 {
    margin: 0 0 0.5rem;
    font-family: var(--font-display);
    font-size: 1.1rem;
    font-weight: 600;
    letter-spacing: -0.02em;
  }

  .progress-card p {
    margin: 0;
    font-size: 0.86rem;
    color: var(--text-secondary);
  }
`;

export function mountProgressoUI(doc: Document, shadow: ShadowRoot, theme: 'dark' | 'light') {
  shadow.host.setAttribute('data-theme', theme);
  const msg =
    normalizeSpace(doc.querySelector('h3')?.textContent) ||
    'Aguarde enquanto carregamos suas permissões no SIGAA...';

  shadow.innerHTML = `
    <style>${PROGRESSO_CSS}</style>
    <div class="progress-wrap">
      <div class="progress-card">
        <div class="spinner" aria-hidden="true"></div>
        <h2>Entrando no SIGAA</h2>
        <p>${escHtml(msg)}</p>
      </div>
    </div>
  `;
}
