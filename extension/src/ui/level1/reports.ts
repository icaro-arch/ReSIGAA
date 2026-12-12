export const LEVEL1_REPORTS_CSS = /* css */ `
  html.sigaa-level1-active.sigaa-l1-report #relatorio-container,
  html.sigaa-level1-active.sigaa-l1-report #relatorio-paisagem-container {
    margin: var(--sg-s-6) auto !important;
    background-color: var(--sg-bg-surface) !important;
    border: 1px solid var(--sg-border-subtle) !important;
    border-radius: var(--sg-radius-md) !important;
    padding: var(--sg-s-6) var(--sg-s-8) !important;
    color: var(--sg-text-primary) !important;
    box-shadow: none !important;
  }

  html.sigaa-level1-active.sigaa-l1-report #relatorio-cabecalho {
    border-bottom: 1px solid var(--sg-border-subtle) !important;
    padding-bottom: var(--sg-s-4) !important;
    margin-bottom: var(--sg-s-6) !important;
  }

  html.sigaa-level1-active.sigaa-l1-report #relatorio-cabecalho :is(#ufrn, #sinfo, #texto) {
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active.sigaa-l1-report #relatorio-cabecalho .dataAtual {
    color: var(--sg-text-muted) !important;
    font-size: var(--sg-fs-xs) !important;
  }

  html.sigaa-level1-active.sigaa-l1-report:not([data-sigaa-theme="light"]) #relatorio-cabecalho img {
    background-color: #faf7f2 !important;
    border-radius: var(--sg-radius-xs) !important;
    padding: 2px !important;
  }

  html.sigaa-level1-active.sigaa-l1-report #relatorio :is(h2, h3, h4) {
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active.sigaa-l1-report #relatorio-rodape {
    border-top: 1px solid var(--sg-border) !important;
    color: var(--sg-text-muted) !important;
    font-size: var(--sg-fs-xs) !important;
    padding-top: var(--sg-s-4) !important;
    margin-top: var(--sg-s-6) !important;
  }
`;
