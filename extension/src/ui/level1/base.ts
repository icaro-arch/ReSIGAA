export const LEVEL1_BASE_CSS = /* css */ `
  html.sigaa-level1-active,
  html.sigaa-level1-active body {
    background-color: var(--sg-bg-app) !important;
    background-image: none !important;
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active body {
    font-family: var(--sg-font-sans) !important;
    font-size: var(--sg-fs-base) !important;
    line-height: 1.5 !important;
  }

  html.sigaa-level1-active body :is(td, th, p, li, label, span, div, legend, caption, input, select, textarea, button, font, small, a):not([class*="fa-"]):not([class*="mce-ico"]) {
    font-family: inherit !important;
  }

  html.sigaa-level1-active :is(td, th, p, li, label, input, select, textarea, button) {
    font-size: var(--sg-fs-sm) !important;
  }

  html.sigaa-level1-active :is(h1, h2, h3, h4) {
    color: var(--sg-text-primary) !important;
    font-weight: 600 !important;
    background-color: transparent !important;
    background-image: none !important;
    border: 0 !important;
    text-shadow: none !important;
  }

  html.sigaa-level1-active a {
    color: var(--sg-link) !important;
  }

  html.sigaa-level1-active a:hover {
    color: var(--sg-link-hover) !important;
    text-decoration: underline !important;
  }

  html.sigaa-level1-active :focus-visible {
    outline: 2px solid var(--sg-focus-ring) !important;
    outline-offset: 2px !important;
  }

  html.sigaa-level1-active ::selection {
    background: var(--sg-accent-soft) !important;
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active hr {
    border: 0 !important;
    border-top: 1px solid var(--sg-border) !important;
    height: 0 !important;
    background: transparent !important;
  }

  /* Neutralizacao de atributos e estilos inline legados */
  html.sigaa-level1-active :is(#container, #conteudo, #relatorio-container, #relatorio-paisagem-container) :is([bgcolor], [style*="background-color: #fff" i], [style*="background-color:#fff" i], [style*="background: #fff" i], [style*="background:#fff" i], [style*="background-color: white" i], [style*="background: white" i]) {
    background-color: transparent !important;
  }

  html.sigaa-level1-active :is(#container, #conteudo, #relatorio-container, #relatorio-paisagem-container) :is(font[color="#000000" i], font[color="black" i], font[color="#000" i], font[color="#333333"], font[color="#666666"], [style*="color: #000" i], [style*="color:#000" i], [style*="color: black" i], [style*="color:black" i]) {
    color: inherit !important;
  }

  html.sigaa-level1-active :is(#container, #conteudo, #relatorio-container, #relatorio-paisagem-container) :is(font[color="red" i], font[color="#ff0000" i], [style*="color: red" i], [style*="color:red" i]) {
    color: var(--sg-danger) !important;
  }

  html.sigaa-level1-active :is(table, td, th) {
    background-color: transparent !important;
    border-color: var(--sg-border) !important;
  }
`;
