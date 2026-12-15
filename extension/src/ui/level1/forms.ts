export const LEVEL1_FORMS_CSS = /* css */ `
  html.sigaa-level1-active table.formulario {
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
    border-collapse: collapse !important;
    border: 0 !important;
    background-color: transparent !important;
    margin: 0 0 var(--sg-s-6) !important;
  }

  html.sigaa-level1-active :is(table.formulario, table.subFormulario, table.listagem, table.listing, table.visualizacao, table.participantes, table.tabelaRelatorio) > caption,
  html.sigaa-level1-active .tituloTabela {
    background-color: transparent !important;
    background-image: none !important;
    color: var(--sg-text-primary) !important;
    font-size: var(--sg-fs-md) !important;
    font-weight: 600 !important;
    text-align: left !important;
    padding: 0 0 var(--sg-s-2) !important;
    border: 0 !important;
    border-bottom: 1px solid var(--sg-border-subtle) !important;
  }

  html.sigaa-level1-active table.formulario th {
    color: var(--sg-text-secondary) !important;
    font-weight: 500 !important;
    font-size: var(--sg-fs-sm) !important;
    background-color: transparent !important;
    border: 0 !important;
    padding: var(--sg-s-2) var(--sg-s-3) !important;
    min-width: 0 !important;
  }

  html.sigaa-level1-active table.formulario td {
    background-color: transparent !important;
    border: 0 !important;
    padding: var(--sg-s-2) var(--sg-s-3) !important;
    min-width: 0 !important;
  }

  html.sigaa-level1-active table.formulario td:has(> input:is([type="radio"], [type="checkbox"]):only-child) {
    width: 28px !important;
    text-align: center !important;
    white-space: nowrap !important;
    padding-right: 0 !important;
  }

  html.sigaa-level1-active body > form > table.formulario td:has(> input:is([type="text"], [type="search"])) {
    width: 100% !important;
  }

  html.sigaa-level1-active tfoot,
  html.sigaa-level1-active tfoot tr,
  html.sigaa-level1-active tfoot td,
  html.sigaa-level1-active tfoot th {
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
  }

  html.sigaa-level1-active table.formulario tfoot :is(td, th) {
    border-top: 1px solid var(--sg-border-subtle) !important;
    padding: var(--sg-s-3) !important;
    background-color: transparent !important;
  }

  html.sigaa-level1-active :is(tfoot td, td.acoes) > :is(input, button, a) + :is(input, button, a) {
    margin-left: var(--sg-s-2) !important;
  }

  html.sigaa-level1-active tr.subFormulario {
    background-color: var(--sg-bg-surface-low) !important;
    background-image: none !important;
  }

  html.sigaa-level1-active td.subFormulario,
  html.sigaa-level1-active tr.subFormulario > td,
  html.sigaa-level1-active tr.subFormulario > th,
  html.sigaa-level1-active table.subFormulario > caption {
    background-color: var(--sg-bg-surface-low) !important;
    background-image: none !important;
    color: var(--sg-text-primary) !important;
    font-size: var(--sg-fs-base) !important;
    font-weight: 600 !important;
    border: 0 !important;
    border-bottom: 1px solid var(--sg-border) !important;
    padding: var(--sg-s-3) var(--sg-s-3) var(--sg-s-2) !important;
    text-align: left !important;
  }

  html.sigaa-level1-active table.subFormulario {
    background-color: transparent !important;
    border: 0 !important;
    border-collapse: collapse !important;
  }

  html.sigaa-level1-active fieldset {
    border: 0 !important;
    border-top: 1px solid var(--sg-border-subtle) !important;
    border-radius: 0 !important;
    background-color: transparent !important;
    padding: var(--sg-s-4) 0 0 !important;
    margin: 0 0 var(--sg-s-6) !important;
  }

  html.sigaa-level1-active legend {
    color: var(--sg-text-primary) !important;
    font-size: var(--sg-fs-md) !important;
    font-weight: 600 !important;
    background-color: transparent !important;
    border: 0 !important;
    padding: 0 var(--sg-s-2) 0 0 !important;
  }

  html.sigaa-level1-active ul.form {
    list-style: none !important;
    margin: 0 0 var(--sg-s-4) !important;
    padding: 0 !important;
  }

  html.sigaa-level1-active th.required,
  html.sigaa-level1-active label.required {
    font-weight: 600 !important;
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active :is(input, select, textarea) {
    max-width: 100% !important;
    box-sizing: border-box !important;
  }

  html.sigaa-level1-active :is(input:is([type="text"], [type="password"], [type="email"], [type="number"], [type="tel"], [type="search"], [type="date"], [type="file"]), input:not([type]), textarea) {
    background-color: var(--sg-bg-field) !important;
    background-image: none !important;
    color: var(--sg-text-primary) !important;
    border: 1px solid var(--sg-border-field) !important;
    border-radius: var(--sg-radius-sm) !important;
    padding: var(--sg-s-1) var(--sg-s-2) !important;
    min-height: 32px !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
    font: inherit !important;
    box-shadow: none !important;
  }

  html.sigaa-level1-active select {
    background-color: var(--sg-bg-field) !important;
    color: var(--sg-text-primary) !important;
    border: 1px solid var(--sg-border-field) !important;
    border-radius: var(--sg-radius-sm) !important;
    padding: var(--sg-s-1) var(--sg-s-2) !important;
    min-height: 32px !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
    font: inherit !important;
    box-shadow: none !important;
  }

  html.sigaa-level1-active :is(input:is([type="text"], [type="password"], [type="email"], [type="number"], [type="tel"], [type="search"], [type="date"], [type="file"]), input:not([type]), select, textarea):focus {
    border-color: var(--sg-focus-ring) !important;
    outline: 2px solid var(--sg-focus-ring) !important;
    outline-offset: 1px !important;
  }

  html.sigaa-level1-active :is(input, select, textarea):is([disabled], [readonly]) {
    background-color: var(--sg-bg-surface-low) !important;
    color: var(--sg-text-muted) !important;
  }

  html.sigaa-level1-active input:is([type="checkbox"], [type="radio"]) {
    accent-color: var(--sg-accent) !important;
  }

  html.sigaa-level1-active :is(input:is([type="submit"], [type="button"], [type="reset"]), button:not([id^="cmsr"]):not([id^="cbox"]):not(.mce-btn > button), .menu-css3-botoes a, .botao-css3-medio) {
    background-color: var(--sg-bg-elevated) !important;
    background-image: none !important;
    color: var(--sg-text-primary) !important;
    border: 1px solid var(--sg-border-field) !important;
    border-radius: var(--sg-radius-sm) !important;
    padding: var(--sg-s-1) var(--sg-s-3) !important;
    min-height: 32px !important;
    font-size: var(--sg-fs-sm) !important;
    font-weight: 500 !important;
    cursor: pointer !important;
    text-shadow: none !important;
    box-shadow: none !important;
  }

  html.sigaa-level1-active :is(input:is([type="submit"], [type="button"], [type="reset"]), button:not([id^="cmsr"]):not([id^="cbox"]):not(.mce-btn > button), .menu-css3-botoes a, .botao-css3-medio):hover {
    background-color: var(--sg-bg-hover) !important;
  }

  html.sigaa-level1-active :is(input:is([type="submit"], [type="button"], [type="reset"]), button:not([id^="cmsr"]):not([id^="cbox"])):disabled {
    opacity: 0.55 !important;
    cursor: not-allowed !important;
  }

  html.sigaa-level1-active :is(tfoot, .botoes, .botoes-show, .form-actions, div.operacoes) :is(input[type="submit"], button[type="submit"]):not([value*="Cancelar" i]):not([value*="Voltar" i]):not([value*="Limpar" i]):not([value*="Fechar" i]):not([value*="Remover" i]):not([value*="Excluir" i]) {
    background-color: var(--sg-accent) !important;
    color: var(--sg-on-accent) !important;
    border-color: var(--sg-accent) !important;
    font-weight: 600 !important;
  }

  html.sigaa-level1-active :is(tfoot, .botoes, .botoes-show, .form-actions, div.operacoes) :is(input[type="submit"], button[type="submit"]):not([value*="Cancelar" i]):not([value*="Voltar" i]):not([value*="Limpar" i]):not([value*="Fechar" i]):not([value*="Remover" i]):not([value*="Excluir" i]):hover {
    background-color: var(--sg-accent-hover) !important;
    border-color: var(--sg-accent-hover) !important;
  }

  html.sigaa-level1-active :is(.botoes, .botoes-show, .form-actions, div.operacoes, ul.acoes, .menu-botoes) {
    margin-top: var(--sg-s-4) !important;
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    border: 0 !important;
    padding: 0 !important;
    list-style: none !important;
    display: flex !important;
    flex-wrap: wrap !important;
    align-items: center !important;
    justify-content: center !important;
    gap: var(--sg-s-2) !important;
  }

  html.sigaa-level1-active :is(ul.acoes, .menu-botoes) li {
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    border: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    list-style: none !important;
  }

  html.sigaa-level1-active td.acoes {
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    white-space: nowrap !important;
    width: 1% !important;
  }

  html.sigaa-level1-active :is(span.info, span.fontePequena, .ajuda) {
    color: var(--sg-text-muted) !important;
    font-size: var(--sg-fs-xs) !important;
  }

  html.sigaa-level1-active .sg-sched-hint {
    display: inline-block !important;
    margin-left: var(--sg-s-2) !important;
    color: var(--sg-text-muted) !important;
    font-size: var(--sg-fs-xs) !important;
    font-weight: 400 !important;
  }

  html.sigaa-level1-active .mce-tinymce {
    border-color: var(--sg-border-field) !important;
  }

  /* RichFaces Calendar */
  html.sigaa-level1-active .rich-calendar-exterior {
    background-color: var(--sg-bg-elevated) !important;
    border-color: var(--sg-border-subtle) !important;
  }

  html.sigaa-level1-active :is(.rich-calendar-header, .rich-calendar-header-optional, .rich-calendar-days, .rich-calendar-week) {
    background-color: var(--sg-bg-surface-low) !important;
    color: var(--sg-text-primary) !important;
    border-color: var(--sg-border) !important;
  }

  html.sigaa-level1-active .rich-calendar-cell {
    background-color: transparent !important;
    color: var(--sg-text-primary) !important;
    border-color: var(--sg-border) !important;
  }

  html.sigaa-level1-active .rich-calendar-today {
    font-weight: 600 !important;
    color: var(--sg-accent) !important;
  }

  html.sigaa-level1-active .rich-calendar-select {
    background-color: var(--sg-accent) !important;
    color: var(--sg-on-accent) !important;
  }

  html.sigaa-level1-active .rich-calendar-hover {
    background-color: var(--sg-bg-hover) !important;
  }

  html.sigaa-level1-active .rich-calendar-boundary-dates {
    color: var(--sg-text-muted) !important;
  }
`;
