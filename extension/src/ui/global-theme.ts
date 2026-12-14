/**
 * Tema CSS Global (Nível 1 via camada universal de primitivos) e ocultação à prova de
 * vazamentos do DOM legado quando uma interface Shadow DOM (Nível 3) está ativa.
 */
import { THEME_TOKENS } from './design-tokens';
import { LEVEL1_CSS } from './level1';

const STYLE_ID = 'sigaa-modern-global-style';
const FONTS_LINK_ID = 'sigaa-nocturne-fonts';
const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap';

const CLOAK_CSS = /* css */ `
  /* Cloak instantâneo no document_start para evitar flash da tela antiga (FOUC) */
  html.sigaa-preload,
  html.sigaa-level3-active {
    background: ${THEME_TOKENS.dark['bg-app']} !important;
  }

  html.sigaa-preload[data-sigaa-theme="light"],
  html.sigaa-level3-active[data-sigaa-theme="light"] {
    background: ${THEME_TOKENS.light['bg-app']} !important;
  }

  html.sigaa-preload body > *:not(#sigaa-modern-root):not(#sigaa-control-pill) {
    display: none !important;
  }

  /* Quando o Nível 3 (Shadow DOM) está ativo, oculta todos os containers legados
     (inclusive panes com visibility:visible injetados pelo jQuery UI Layout no AVA),
     mantendo os elementos vivos no DOM para que .click() e .submit() funcionem 100%,
     e liberando apenas janelas de mensagem ativas do ExtJS (#mensagem.x-window). */
  html.sigaa-level3-active body > *:not(#sigaa-modern-root):not(#sigaa-control-pill):not(#colorbox):not(#cboxOverlay):not(#mensagem.x-window):not(.x-window):not(.x-shadow):not(.x-window-proxy):not(.ext-el-mask):not(.x-mask) {
    display: none !important;
  }

  html.sigaa-level3-active #mensagem.x-window {
    background: ${THEME_TOKENS.light['bg-surface']} !important;
    color: ${THEME_TOKENS.light['text-primary']} !important;
  }

  html.sigaa-level3-active,
  html.sigaa-level3-active body {
    margin: 0 !important;
    padding: 0 !important;
    overflow-x: hidden !important;
    overflow-y: auto !important;
    height: auto !important;
    min-height: 100vh !important;
    max-height: none !important;
    position: static !important;
  }

  html.sigaa-level3-active body {
    background: transparent !important;
  }
`;

export const GLOBAL_CSS = `${CLOAK_CSS}\n${LEVEL1_CSS}`;

export function ensureGlobalStyles(doc: Document = document) {
  if (doc.head && !doc.getElementById(FONTS_LINK_ID)) {
    const link = doc.createElement('link');
    link.id = FONTS_LINK_ID;
    link.rel = 'stylesheet';
    link.href = FONTS_URL;
    doc.head.appendChild(link);
  }
  if (doc.getElementById(STYLE_ID)) return;
  const style = doc.createElement('style');
  style.id = STYLE_ID;
  style.textContent = GLOBAL_CSS;
  (doc.head ?? doc.documentElement).appendChild(style);
}
