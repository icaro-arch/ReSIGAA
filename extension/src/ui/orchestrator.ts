/**
 * Orquestrador da Interface Moderna do SIGAA.
 * Gerencia a montagem do Shadow DOM (Nível 3), o tema CSS global (Nível 1) e a
 * pílula flutuante de controle rápido ("UI Moderna" / "Ver Original").
 */
import { type DetectedScreen, detectScreen } from '@/src/core/detector';
import { onBridgeStateChange } from '@/src/core/jsf-bridge';
import { enhanceLevel1ScheduleCodes } from '@/src/core/schedule-decoder';
import { installDismissedResetListeners } from '@/src/core/sigaa-messages';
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
import { cssVars, escHtml, ICONS, SCALE_TOKENS, THEME_TOKENS } from './design-tokens';
import { mountLevel3FeedbackBanner } from './feedback-banner';
import { ensureGlobalStyles } from './global-theme';

const ROOT_ID = 'sigaa-modern-root';
const PILL_ID = 'sigaa-control-pill';
const feedbackCleanupByDoc = new WeakMap<Document, () => void>();

export const LS_UI_ENABLED = 'sigaaModern.uiEnabled';
export const LS_THEME = 'sigaaModern.theme';

export function ensureViewportMeta(doc: Document = document) {
  if (!doc.head) return;
  if (doc.querySelector('meta[name="viewport"]')) return;
  const meta = doc.createElement('meta');
  meta.name = 'viewport';
  meta.content = 'width=device-width, initial-scale=1';
  doc.head.appendChild(meta);
}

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
  installDismissedResetListeners(doc);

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

  function clearFeedbackBanner() {
    feedbackCleanupByDoc.get(doc)?.();
    feedbackCleanupByDoc.delete(doc);
  }

  function applyMode() {
    doc.documentElement.classList.remove('sigaa-preload');
    doc.documentElement.setAttribute('data-sigaa-theme', theme);
    if (!uiEnabled) {
      clearFeedbackBanner();
      doc.documentElement.classList.remove('sigaa-level3-active', 'sigaa-level1-active', 'sigaa-l1-report');
      rootHost!.hidden = true;
      renderPill();
      return;
    }

    ensureViewportMeta(doc);

    if (screen.level === 3) {
      doc.documentElement.classList.add('sigaa-level3-active');
      doc.documentElement.classList.remove('sigaa-level1-active', 'sigaa-l1-report');
      rootHost!.hidden = false;
      renderLevel3();
    } else {
      clearFeedbackBanner();
      doc.documentElement.classList.add('sigaa-level1-active');
      doc.documentElement.classList.remove('sigaa-level3-active');
      doc.documentElement.classList.toggle('sigaa-l1-report', screen.id === 'relatorio');
      rootHost!.hidden = true;
      enhanceLevel1ScheduleCodes(doc);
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
    clearFeedbackBanner();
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

    if (screen.id !== 'login' && screen.id !== 'progresso') {
      feedbackCleanupByDoc.set(
        doc,
        mountLevel3FeedbackBanner(doc, shadow),
      );
    }
  }

  function renderPill(busyLabel?: string) {
    pillHost!.setAttribute('data-theme', theme);
    const themeToggleLabel = theme === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro';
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
          bottom: 12px;
          z-index: 2147483640;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 6px 4px 10px;
          border-radius: var(--radius-md);
          background: var(--bg-surface);
          color: var(--text-primary);
          border: 1px solid var(--border);
          box-shadow: var(--shadow-sm);
          font-family: var(--font-sans);
          font-size: 12px;
          line-height: 1.2;
        }
        .pill-indicator {
          width: 6px;
          height: 6px;
          border-radius: var(--radius-full);
          background: ${busyLabel ? 'var(--warning)' : uiEnabled ? 'var(--text-subtle)' : 'var(--border-strong)'};
          flex-shrink: 0;
        }
        .pill-label {
          color: var(--text-secondary);
          font-weight: 500;
          max-width: 190px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          padding-right: 2px;
        }
        .pill-sep {
          width: 1px;
          height: 14px;
          background: var(--border);
          flex-shrink: 0;
        }
        .pill-icon-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          height: 26px;
          padding: 0;
          border: 1px solid transparent;
          border-radius: var(--radius-sm);
          background: transparent;
          color: var(--text-secondary);
          cursor: pointer;
          transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease;
        }
        .pill-icon-btn:hover {
          background: var(--bg-hover);
          color: var(--text-primary);
        }
        .pill-icon-btn .svg-ico {
          width: 14px;
          height: 14px;
          display: block;
        }
        .pill-btn {
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          padding: 4px 9px;
          min-height: 26px;
          font: inherit;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          background: var(--bg-surface-low);
          color: var(--text-primary);
          transition: background-color 0.14s ease, border-color 0.14s ease;
        }
        .pill-btn:hover {
          background: var(--bg-hover);
          border-color: var(--border-strong);
        }
        button:focus-visible {
          outline: 2px solid var(--focus-ring);
          outline-offset: 2px;
        }
      </style>
      <div class="pill" aria-busy="${busyLabel ? 'true' : 'false'}">
        <span class="pill-indicator" aria-hidden="true"></span>
        <span class="pill-label">${escHtml(busyLabel ? `${busyLabel}…` : screen.title)}</span>
        <span class="pill-sep" aria-hidden="true"></span>
        <button type="button" class="pill-icon-btn" id="toggle-theme" aria-label="${themeToggleLabel}" title="${themeToggleLabel}">
          ${theme === 'dark' ? ICONS.sun : ICONS.moon}
        </button>
        <button type="button" class="pill-btn" id="toggle-ui">
          ${uiEnabled ? 'Ver Original' : 'Ativar UI Moderna'}
        </button>
      </div>
    `;

    pillShadow.getElementById('toggle-theme')?.addEventListener('click', toggleTheme);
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
