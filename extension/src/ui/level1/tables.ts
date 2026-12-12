export const LEVEL1_TABLES_CSS = /* css */ `
  html.sigaa-level1-active table:is(.listagem, .listing, .visualizacao, .participantes, .tabelaRelatorio) {
    width: 100% !important;
    border-collapse: collapse !important;
    border: 0 !important;
    background-color: transparent !important;
    margin: 0 0 var(--sg-s-6) !important;
    font-variant-numeric: tabular-nums !important;
  }

  html.sigaa-level1-active table:is(.listagem, .listing, .visualizacao, .participantes, .tabelaRelatorio) :is(thead th, thead td, tr.linhaCinza > th, tr.linhaCinza > td) {
    background-color: transparent !important;
    background-image: none !important;
    color: var(--sg-text-secondary) !important;
    font-size: var(--sg-fs-sm) !important;
    font-weight: 600 !important;
    border: 0 !important;
    border-bottom: 1px solid var(--sg-border-subtle) !important;
    padding: var(--sg-s-2) var(--sg-s-3) !important;
  }

  html.sigaa-level1-active table:is(.listagem, .listing, .visualizacao, .participantes, .tabelaRelatorio) :is(tbody td, tr.linhaPar td, tr.linhaImpar td, tr.even td, tr.odd td) {
    background-color: transparent !important;
    color: var(--sg-text-primary) !important;
    border: 0 !important;
    border-bottom: 1px solid var(--sg-border) !important;
    padding: var(--sg-s-2) var(--sg-s-3) !important;
    vertical-align: middle !important;
  }

  html.sigaa-level1-active table:is(.listagem, .listing, .visualizacao, .participantes, .tabelaRelatorio) tbody tr:hover > td {
    background-color: var(--sg-bg-hover) !important;
  }

  html.sigaa-level1-active table.visualizacao th {
    color: var(--sg-text-secondary) !important;
    font-weight: 500 !important;
    background-color: transparent !important;
    border: 0 !important;
    border-bottom: 1px solid var(--sg-border) !important;
    padding: var(--sg-s-2) var(--sg-s-3) !important;
  }

  html.sigaa-level1-active a img {
    border: 0 !important;
    vertical-align: middle !important;
  }

  html.sigaa-level1-active .infoAltRem {
    background-color: transparent !important;
    background-image: none !important;
    border: 0 !important;
    color: var(--sg-text-muted) !important;
    font-size: var(--sg-fs-xs) !important;
    padding: 0 0 var(--sg-s-3) !important;
  }

  html.sigaa-level1-active :is(p.empty-listing, p.vazio) {
    color: var(--sg-text-muted) !important;
    font-size: var(--sg-fs-sm) !important;
    padding: var(--sg-s-4) 0 !important;
  }

  html.sigaa-level1-active table:is(.listagem, .listing, .visualizacao, .participantes, .tabelaRelatorio) tfoot td {
    border-top: 1px solid var(--sg-border-subtle) !important;
    color: var(--sg-text-secondary) !important;
    font-size: var(--sg-fs-sm) !important;
    background-color: transparent !important;
    padding: var(--sg-s-2) var(--sg-s-3) !important;
  }
`;
