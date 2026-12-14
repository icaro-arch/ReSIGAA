export const LEVEL1_REPORTS_CSS = /* css */ `
  html.sigaa-level1-active.sigaa-l1-report #relatorio-container,
  html.sigaa-level1-active.sigaa-l1-report #relatorio-paisagem-container {
    margin: var(--sg-s-6) auto !important;
    background-color: var(--sg-bg-surface) !important;
    background-image: none !important;
    border: 1px solid var(--sg-border-subtle) !important;
    border-radius: var(--sg-radius-md) !important;
    padding: clamp(14px, 3vw, 24px) !important;
    max-width: 100% !important;
    min-width: 0 !important;
    overflow-x: auto !important;
    box-sizing: border-box !important;
    color: var(--sg-text-primary) !important;
    box-shadow: none !important;
  }

  html.sigaa-level1-active.sigaa-l1-report #relatorio-cabecalho,
  html.sigaa-level1-active.sigaa-l1-report #relatorio-cabecalho :is(table, thead, tbody, tfoot, tr, td, th, div, span, p) {
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    border-color: var(--sg-border) !important;
  }

  html.sigaa-level1-active.sigaa-l1-report #relatorio-cabecalho {
    max-width: 100% !important;
    box-sizing: border-box !important;
    border-bottom: 1px solid var(--sg-border-subtle) !important;
    padding-bottom: var(--sg-s-4) !important;
    margin-bottom: var(--sg-s-6) !important;
  }

  html.sigaa-level1-active.sigaa-l1-report #relatorio-cabecalho :is(#ufrn, #sinfo, #texto, h1, h2, h3, h4, p, td, th, span) {
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active.sigaa-l1-report #relatorio-cabecalho .dataAtual {
    color: var(--sg-text-muted) !important;
    font-size: var(--sg-fs-xs) !important;
  }

  html.sigaa-level1-active #relatorio-cabecalho img,
  html.sigaa-level1-active.sigaa-l1-report #relatorio-cabecalho img {
    max-width: 100% !important;
    height: auto !important;
    box-sizing: border-box !important;
  }

  html.sigaa-level1-active.sigaa-l1-report:not([data-sigaa-theme="light"]) #relatorio-cabecalho img {
    background-color: var(--sg-text-primary) !important;
    border-radius: var(--sg-radius-sm) !important;
    padding: var(--sg-s-1) !important;
  }

  html.sigaa-level1-active.sigaa-l1-report :is(#relatorio-container, #relatorio-paisagem-container, #relatorio) :is(table, thead, tbody, tfoot, tr, td, th) {
    background-image: none !important;
    border-color: var(--sg-border) !important;
  }

  html.sigaa-level1-active.sigaa-l1-report :is(#relatorio-container, #relatorio-paisagem-container, #relatorio) :is(table, tbody, tbody tr, tbody td, tfoot, tfoot tr, tfoot td) {
    background-color: transparent !important;
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active #relatorio-container thead th,
  html.sigaa-level1-active #relatorio-paisagem-container thead th,
  html.sigaa-level1-active.sigaa-l1-report :is(#relatorio-container, #relatorio-paisagem-container, #relatorio) :is(thead, thead tr, thead th, thead td, tr.titulo, tr.titulo > th, tr.titulo > td, tr.header, tr.header > th, tr.header > td, .tabelaRelatorio th, .tabelaRelatorio thead td, table th) {
    background-color: var(--sg-bg-surface-low) !important;
    background-image: none !important;
    color: var(--sg-text-primary) !important;
    border-bottom: 1px solid var(--sg-border-subtle) !important;
    font-weight: 600 !important;
  }

  html.sigaa-level1-active :is(#relatorio-container thead th, #relatorio-paisagem-container thead th, table.tabelaRelatorio th) :is(span, strong, b, p, div, font) {
    color: inherit !important;
  }

  html.sigaa-level1-active.sigaa-l1-report #relatorio :is(h2, h3) {
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active.sigaa-l1-report #relatorio h4 {
    color: var(--sg-text-secondary) !important;
    font-size: var(--sg-fs-sm) !important;
    font-weight: 500 !important;
    line-height: 1.5 !important;
  }

  html.sigaa-level1-active.sigaa-l1-report #relatorio :is(p, .observacao, .aviso) {
    font-size: var(--sg-fs-sm) !important;
    line-height: 1.5 !important;
  }

  html.sigaa-level1-active.sigaa-l1-report #relatorio-rodape {
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    border-top: 1px solid var(--sg-border) !important;
    color: var(--sg-text-muted) !important;
    font-size: var(--sg-fs-xs) !important;
    font-weight: 400 !important;
    padding-top: var(--sg-s-4) !important;
    margin-top: var(--sg-s-6) !important;
  }

  html.sigaa-level1-active.sigaa-l1-report #relatorio-rodape :is(p, span, strong, b) {
    color: var(--sg-text-muted) !important;
    font-size: var(--sg-fs-xs) !important;
    font-weight: 400 !important;
  }
`;
