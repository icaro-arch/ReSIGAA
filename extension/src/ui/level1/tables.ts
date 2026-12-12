export const LEVEL1_TABLES_CSS = /* css */ `
  html.sigaa-level1-active table:is(.listagem, .listing, .visualizacao, .participantes, .tabelaRelatorio) {
    width: 100% !important;
    border-collapse: collapse !important;
    border: 0 !important;
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    margin: 0 0 var(--sg-s-6) !important;
    font-variant-numeric: tabular-nums !important;
  }

  html.sigaa-level1-active table:is(.listagem, .listing, .visualizacao, .participantes, .tabelaRelatorio) :is(tbody, tbody tr, tr.linhaPar, tr.linhaImpar, tr.even, tr.odd) {
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
  }

  html.sigaa-level1-active table:is(.listagem, .listing, .visualizacao, .participantes, .tabelaRelatorio) :is(thead, thead tr, thead th, thead td, tr.linhaCinza, tr.linhaCinza > th, tr.linhaCinza > td, tr.titulo, tr.titulo > th, tr.titulo > td, tr.header, tr.header > th, tr.header > td),
  html.sigaa-level1-active table.tabelaRelatorio th {
    background-color: var(--sg-bg-surface-low) !important;
    background-image: none !important;
    color: var(--sg-text-primary) !important;
    font-size: var(--sg-fs-sm) !important;
    font-weight: 600 !important;
    border: 0 !important;
    border-bottom: 1px solid var(--sg-border-subtle) !important;
    padding: var(--sg-s-2) var(--sg-s-3) !important;
  }

  html.sigaa-level1-active table:is(.listagem, .listing, .visualizacao, .participantes, .tabelaRelatorio) :is(tbody td, tr.linhaPar td, tr.linhaImpar td, tr.even td, tr.odd td) {
    background-color: transparent !important;
    background-image: none !important;
    color: var(--sg-text-primary) !important;
    font-size: var(--sg-fs-sm) !important;
    border: 0 !important;
    border-bottom: 1px solid var(--sg-border) !important;
    padding: var(--sg-s-2) var(--sg-s-3) !important;
    vertical-align: middle !important;
  }

  html.sigaa-level1-active table:is(.listagem, .listing, .visualizacao, .participantes, .tabelaRelatorio) :is(td.periodo, tr.periodo > td, tr.agrupador > td) {
    background-color: var(--sg-bg-surface-low) !important;
    background-image: none !important;
    color: var(--sg-text-primary) !important;
    font-weight: 600 !important;
    border-bottom: 1px solid var(--sg-border-subtle) !important;
  }

  html.sigaa-level1-active table:is(.listagem, .listing, .visualizacao, .participantes, .tabelaRelatorio) tbody tr:hover > td {
    background-color: var(--sg-bg-hover) !important;
  }

  html.sigaa-level1-active table.visualizacao tbody th {
    color: var(--sg-text-secondary) !important;
    font-size: var(--sg-fs-sm) !important;
    font-weight: 500 !important;
    background-color: transparent !important;
    background-image: none !important;
    border: 0 !important;
    border-bottom: 1px solid var(--sg-border) !important;
    padding: var(--sg-s-2) var(--sg-s-3) !important;
  }

  html.sigaa-level1-active .sg-sched-code {
    font-family: var(--sg-font-mono) !important;
    font-variant-numeric: tabular-nums !important;
    text-decoration: underline dotted var(--sg-border-field) !important;
    text-underline-offset: 3px !important;
    cursor: help !important;
  }

  html.sigaa-level1-active a img,
  html.sigaa-level1-active :is(.infoAltRem img, table img[src*="/img/"], img[src$=".gif"], input[type="image"], #menu-dropdown img, .ThemeOfficeMenu img, .ThemeOfficeSubMenu img) {
    border: 0 !important;
    vertical-align: middle !important;
  }

  html.sigaa-level1-active:not([data-sigaa-theme="light"]) :is(
    .infoAltRem img,
    table img[src*="/img/"]:not(.fotoPerfil):not([src*="foto" i]):not([src*="avatar" i]):not([src*="logo" i]):not([src*="brasao" i]),
    img[src$=".gif"]:not(.fotoPerfil):not([src*="foto" i]):not([src*="avatar" i]):not([src*="logo" i]):not([src*="brasao" i]),
    input[type="image"],
    #menu-dropdown img,
    .ThemeOfficeMenu img,
    .ThemeOfficeSubMenu img
  ) {
    background-color: color-mix(in srgb, var(--sg-text-primary) 85%, transparent) !important;
    padding: 2px !important;
    border-radius: var(--sg-radius-xs) !important;
  }

  html.sigaa-level1-active .infoAltRem {
    background: transparent !important;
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

  html.sigaa-level1-active table:is(.listagem, .listing, .visualizacao, .participantes, .tabelaRelatorio) :is(tfoot, tfoot tr, tfoot td, tfoot th) {
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
  }

  html.sigaa-level1-active table:is(.listagem, .listing, .visualizacao, .participantes, .tabelaRelatorio) tfoot :is(td, th) {
    border-top: 1px solid var(--sg-border-subtle) !important;
    color: var(--sg-text-secondary) !important;
    font-size: var(--sg-fs-sm) !important;
    padding: var(--sg-s-2) var(--sg-s-3) !important;
  }
`;
