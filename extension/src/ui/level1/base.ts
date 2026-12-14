export const LEVEL1_BASE_CSS = /* css */ `
  html.sigaa-level1-active,
  html.sigaa-level1-active body {
    background-color: var(--sg-bg-app) !important;
    background-image: none !important;
    color: var(--sg-text-primary) !important;
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    margin: 0 !important;
    overflow-x: hidden !important;
    box-sizing: border-box !important;
  }

  html.sigaa-level1-active body {
    font-family: var(--sg-font-sans) !important;
    font-size: var(--sg-fs-base) !important;
    line-height: 1.5 !important;
  }

  html.sigaa-level1-active body :is(td, th, p, li, label, span, div, legend, caption, input, select, textarea, button, font, small, a):not([class*="fa-"]):not([class*="mce-ico"]):not(.sg-sched-code):not(code):not(pre):not(kbd):not(tt) {
    font-family: inherit !important;
  }

  html.sigaa-level1-active :is(code, pre, kbd, tt) {
    font-family: var(--sg-font-mono) !important;
  }

  html.sigaa-level1-active h1 {
    font-size: var(--sg-fs-xl) !important;
  }

  html.sigaa-level1-active h2 {
    font-size: var(--sg-fs-lg) !important;
  }

  html.sigaa-level1-active h3 {
    font-size: var(--sg-fs-md) !important;
  }

  html.sigaa-level1-active h4 {
    font-size: var(--sg-fs-base) !important;
  }

  html.sigaa-level1-active :is(p, li, label, input, select, textarea, button) {
    font-size: var(--sg-fs-sm) !important;
  }

  html.sigaa-level1-active :is(small, .fontePequena) {
    font-size: var(--sg-fs-xs) !important;
  }

  html.sigaa-level1-active :is(h1, h2, h3, h4) {
    color: var(--sg-text-primary) !important;
    font-weight: 600 !important;
    font-variant: normal !important;
    font-variant-caps: normal !important;
    background-color: transparent !important;
    background-image: none !important;
    border: 0 !important;
    text-shadow: none !important;
  }

  html.sigaa-level1-active :is(caption, legend, th, td, .tituloTabela, .subFormulario, .descricaoOperacao, .infoAltRem, .infoAltRem *, span:not(.sg-sched-code), label) {
    font-variant: normal !important;
    font-variant-caps: normal !important;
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
  html.sigaa-level1-active body :is(
    [bgcolor],
    [style*="background-color: #fff" i],
    [style*="background-color:#fff" i],
    [style*="background: #fff" i],
    [style*="background:#fff" i],
    [style*="background-color: white" i],
    [style*="background: white" i],
    [style*="rgb(255, 255, 255)" i],
    [style*="rgb(255,255,255)" i],
    [style*="background-color: #eee" i],
    [style*="background-color:#eee" i],
    [style*="background: #eee" i],
    [style*="background:#eee" i],
    [style*="#efefef" i],
    [style*="#f5f5f5" i],
    [style*="#fafafa" i],
    [style*="#edf1f8" i],
    [style*="#f9fbfd" i],
    [style*="#e5e5e5" i],
    [style*="#ccc" i],
    [style*="#ddd" i],
    [style*="#dfe8f6" i],
    [style*="#c4d2eb" i],
    [style*="#eff3fa" i],
    [style*="#c8d5ec" i],
    [style*="#ffffcc" i],
    [style*="#ffffe0" i],
    [style*="#f0f0f0" i],
    [style*="#f4f4f4" i],
    [style*="#e8eef7" i],
    [style*="#d9e3f5" i],
    [style*="#dbe6f6" i]
  ) {
    background-color: transparent !important;
    background-image: none !important;
  }

  html.sigaa-level1-active body :is(
    font[color],
    [style*="color: #000" i],
    [style*="color:#000" i],
    [style*="color: black" i],
    [style*="color:black" i],
    [style*="rgb(0, 0, 0)" i],
    [style*="rgb(0,0,0)" i],
    [style*="rgb(15, 15, 15)" i],
    [style*="color: #333" i],
    [style*="color:#333" i],
    [style*="color: #666" i],
    [style*="color:#666" i],
    [style*="color: #fff" i],
    [style*="color:#fff" i],
    [style*="color: white" i],
    [style*="color:white" i],
    [style*="rgb(255, 255, 255)" i],
    [style*="rgb(255,255,255)" i],
    [style*="color: blue" i],
    [style*="color:blue" i],
    [style*="color: navy" i],
    [style*="color:navy" i],
    [style*="#003399" i],
    [style*="#0000ff" i]
  ) {
    color: inherit !important;
  }

  html.sigaa-level1-active body :is(
    font[color="green" i],
    font[color="darkgreen" i],
    font[color="#008000" i],
    font[color="#006400" i],
    [style*="color: green" i],
    [style*="color:green" i],
    [style*="color: darkgreen" i],
    [style*="color:darkgreen" i]
  ) {
    color: var(--sg-success) !important;
  }

  html.sigaa-level1-active body :is(
    font[color="red" i],
    font[color="#ff0000" i],
    font[color="#f00" i],
    font[color="#990000" i],
    font[color="#900" i],
    font[color="#aa0000" i],
    font[color="#a00" i],
    font[color="#cc0000" i],
    font[color="#c00" i],
    [style*="color: red" i],
    [style*="color:red" i],
    [style*="color: #ff0000" i],
    [style*="color:#ff0000" i],
    [style*="color: #990000" i],
    [style*="color:#990000" i],
    [style*="color: #900" i],
    [style*="color:#900" i],
    [style*="color: #aa0000" i],
    [style*="color:#aa0000" i],
    [style*="color: #cc0000" i],
    [style*="color:#cc0000" i]
  ) {
    color: var(--sg-danger) !important;
  }

  html.sigaa-level1-active :is(table, thead, tbody, tfoot) {
    background-color: transparent !important;
    background-image: none !important;
    border-color: var(--sg-border) !important;
  }

  html.sigaa-level1-active :is(tr, td, th):not(.title_regular):not(.title_irregular):not(.title_pendente):not(.ok):not(.pendencia) {
    background-color: transparent !important;
    border-color: var(--sg-border) !important;
  }

  html.sigaa-level1-active tr:not(.title_regular):not(.title_irregular):not(.title_pendente) > :is(td, th):not(.title_regular):not(.title_irregular):not(.title_pendente):not(.ok):not(.pendencia) {
    background-image: none !important;
  }

  html.sigaa-level1-active table table {
    margin: 0 !important;
  }
`;
