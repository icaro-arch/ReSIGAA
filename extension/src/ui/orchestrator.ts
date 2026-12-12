/**
 * Orquestrador da Interface Moderna do SIGAA.
 * Gerencia a montagem do Shadow DOM (Nível 3), o tema CSS global (Nível 1) e a
 * pílula flutuante de controle rápido ("UI Moderna" / "Ver Original").
 */
import { type DetectedScreen, detectScreen } from '@/src/core/detector';
import { onBridgeStateChange } from '@/src/core/jsf-bridge';
import { saveSettings } from '@/src/recon/settings';
import type { ReconSettings } from '@/src/recon/types';
import { mountAvaUI } from '@/src/screens/ava/ui';
import { mountAvisoLogonUI } from '@/src/screens/aviso-logon/ui';
import { mountLoginUI } from '@/src/screens/login/ui';
import { mountMenuPrincipalUI } from '@/src/screens/menu-principal/ui';
import { mountPortalDiscenteUI } from '@/src/screens/portal-discente/ui';
import { mountProgressoUI } from '@/src/screens/progresso/ui';
import { mountProgressoCursoUI } from '@/src/screens/progresso-curso/ui';
import { tryPassiveCaptureEstruturaCurricular } from '@/src/screens/progresso-curso/curriculum-cache';
import { cssVars, escHtml, SCALE_TOKENS, THEME_TOKENS } from './design-tokens';
import { ensureGlobalStyles } from './global-theme';

const ROOT_ID = 'sigaa-modern-root';
const PILL_ID = 'sigaa-control-pill';

export const LS_UI_ENABLED = 'sigaaModern.uiEnabled';
export const LS_THEME = 'sigaaModern.theme';

export function syncLocalCache(uiEnabled: boolean, theme: 'dark' | 'light') {
  try {
    localStorage.setItem(LS_UI_ENABLED, String(uiEnabled));
    localStorage.setItem(LS_THEME, theme);
  } catch {
    /* ignore */
  }
}

export function mountModernExperience(doc: Document, initialSettings: Pick<ReconSettings, 'uiEnabled' | 'theme'>) {
  ensureGlobalStyles(doc);

  let uiEnabled = initialSettings.uiEnabled ?? true;
  let theme: 'dark' | 'light' = initialSettings.theme ?? 'dark';
  syncLocalCache(uiEnabled, theme);

  const screen: DetectedScreen = detectScreen(doc);

  // Host do Shadow DOM principal (Nível 3)
  let rootHost = doc.getElementById(ROOT_ID);
  if (!rootHost) {
    rootHost = doc.createElement('div');
    rootHost.id = ROOT_ID;
    doc.body.prepend(rootHost);
  }
  const shadow = rootHost.shadowRoot ?? rootHost.attachShadow({ mode: 'open' });

  // Host da Pílula Flutuante de Controle
  let pillHost = doc.getElementById(PILL_ID);
  if (!pillHost) {
    pillHost = doc.createElement('div');
    pillHost.id = PILL_ID;
    doc.body.appendChild(pillHost);
  }
  const pillShadow = pillHost.shadowRoot ?? pillHost.attachShadow({ mode: 'open' });

  function applyMode() {
    doc.documentElement.classList.remove('sigaa-preload');
    doc.documentElement.setAttribute('data-sigaa-theme', theme);
    if (!uiEnabled) {
      doc.documentElement.classList.remove('sigaa-level3-active', 'sigaa-level1-active', 'sigaa-l1-report');
      rootHost!.hidden = true;
      renderPill();
      return;
    }

    if (screen.level === 3) {
      doc.documentElement.classList.add('sigaa-level3-active');
      doc.documentElement.classList.remove('sigaa-level1-active', 'sigaa-l1-report');
      rootHost!.hidden = false;
      renderLevel3();
    } else {
      doc.documentElement.classList.add('sigaa-level1-active');
      doc.documentElement.classList.remove('sigaa-level3-active');
      doc.documentElement.classList.toggle('sigaa-l1-report', screen.id === 'relatorio');
      rootHost!.hidden = true;
      if (screen.id === 'relatorio') {
        void tryPassiveCaptureEstruturaCurricular(doc);
      }
    }
    renderPill();
  }

  function toggleTheme() {
    theme = theme === 'dark' ? 'light' : 'dark';
    syncLocalCache(uiEnabled, theme);
    void saveSettings({ theme });
    applyMode();
  }

  function showOriginal() {
    uiEnabled = false;
    syncLocalCache(uiEnabled, theme);
    void saveSettings({ uiEnabled: false });
    applyMode();
  }

  function renderLevel3() {
    if (screen.id === 'portal-discente') {
      mountPortalDiscenteUI(doc, shadow, theme, toggleTheme);
    } else if (screen.id === 'ava-home' || screen.id === 'ava-subpage' || screen.id === 'ava-notas') {
      mountAvaUI(doc, shadow, theme, toggleTheme, showOriginal);
    } else if (screen.id === 'login') {
      mountLoginUI(doc, shadow, theme, toggleTheme);
    } else if (screen.id === 'menu-principal') {
      mountMenuPrincipalUI(doc, shadow, theme, toggleTheme);
    } else if (screen.id === 'aviso-logon') {
      mountAvisoLogonUI(doc, shadow, theme, toggleTheme);
    } else if (screen.id === 'progresso') {
      mountProgressoUI(doc, shadow, theme);
    } else if (screen.id === 'progresso-curso') {
      mountProgressoCursoUI(doc, shadow, theme, toggleTheme);
    }
  }

  function renderPill(busyLabel?: string) {
    pillHost!.setAttribute('data-theme', theme);
    pillShadow.innerHTML = `
      <style>
        :host {
          ${cssVars(SCALE_TOKENS)}
          ${cssVars(THEME_TOKENS.dark)}
        }
        :host([data-theme="light"]) {
          ${cssVars(THEME_TOKENS.light)}
        }
        .pill {
          position: fixed;
          right: 16px;
          bottom: 14px;
          z-index: 2147483640;
          display: flex;
          align-items: center;
          gap: var(--s-2);
          padding: 5px var(--s-2);
          border-radius: var(--radius-md);
          background: var(--bg-surface);
          color: var(--text-primary);
          border: 1px solid var(--border-subtle);
          box-shadow: var(--shadow-sm);
          font-family: var(--font-sans);
          font-size: 12px;
        }
        .status {
          padding: 2px var(--s-2);
          border-radius: var(--radius-sm);
          background: var(--accent-soft);
          color: var(--text-primary);
          font-weight: 600;
          max-width: 220px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        button {
          border: 0;
          border-radius: var(--radius-sm);
          padding: 5px 10px;
          font: inherit;
          font-weight: 600;
          cursor: pointer;
          background: ${uiEnabled ? 'var(--accent)' : 'var(--bg-hover)'};
          color: ${uiEnabled ? 'var(--on-accent)' : 'var(--text-primary)'};
          transition: background 0.15s ease;
        }
        button:hover {
          background: ${uiEnabled ? 'var(--accent-hover)' : 'var(--bg-elevated)'};
        }
        button:focus-visible {
          outline: 2px solid var(--focus-ring);
          outline-offset: 2px;
        }
      </style>
      <div class="pill">
        <span class="status">${escHtml(busyLabel ? `... ${busyLabel}` : screen.title)}</span>
        <button type="button" id="toggle-ui">
          ${uiEnabled ? 'Ver Original' : 'UI Moderna'}
        </button>
      </div>
    `;

    pillShadow.getElementById('toggle-ui')?.addEventListener('click', () => {
      uiEnabled = !uiEnabled;
      syncLocalCache(uiEnabled, theme);
      void saveSettings({ uiEnabled });
      applyMode();
    });
  }

  onBridgeStateChange((isBusy, label) => {
    renderPill(isBusy ? label : undefined);
  });

  applyMode();
}
