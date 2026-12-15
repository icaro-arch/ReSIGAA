export const LEVEL1_OVERLAYS_CSS = /* css */ `
  /* Apenas cor e borda; nunca alterar display/visibility/position/z-index em modais */
  html.sigaa-level1-active .rich-mpnl-body {
    background-color: var(--sg-bg-surface) !important;
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active .rich-mpnl-header {
    background-color: var(--sg-bg-surface-low) !important;
    color: var(--sg-text-primary) !important;
    border-bottom: 1px solid var(--sg-border) !important;
    background-image: none !important;
    font-size: var(--sg-fs-sm) !important;
    font-weight: 600 !important;
  }

  html.sigaa-level1-active .rich-mpnl-text {
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active table.rich-mp-content-table {
    background-color: var(--sg-bg-surface) !important;
    border: 1px solid var(--sg-border-subtle) !important;
  }

  html.sigaa-level1-active .panel-container .hd,
  html.sigaa-level1-active .ydlg-hd,
  html.sigaa-level1-active .ydlg-hd-left,
  html.sigaa-level1-active .ydlg-hd-right {
    background-color: var(--sg-bg-surface-low) !important;
    background-image: none !important;
    color: var(--sg-text-primary) !important;
    border-color: var(--sg-border) !important;
  }

  html.sigaa-level1-active .panel-container .bd,
  html.sigaa-level1-active .panel-container .ft,
  html.sigaa-level1-active .ydlg-bd {
    background-color: var(--sg-bg-surface) !important;
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active .panel-container .panel,
  html.sigaa-level1-active .ydlg {
    border-color: var(--sg-border-subtle) !important;
    background-color: var(--sg-bg-surface) !important;
  }

  html.sigaa-level1-active #cboxContent,
  html.sigaa-level1-active #cboxLoadedContent {
    background-color: var(--sg-bg-surface) !important;
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active #cboxTitle {
    color: var(--sg-text-secondary) !important;
  }

  /* ── Modais ExtJS do SIGAA (Enviar Mensagem e Status da Mensagem) ─────────── */
  html:is(.sigaa-level1-active, .sigaa-level3-active) .ext-el-mask {
    background-color: var(--sg-bg-app) !important;
    opacity: 0.72 !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-shadow {
    opacity: 0 !important;
    pointer-events: none !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window {
    background-color: var(--sg-bg-surface) !important;
    color: var(--sg-text-primary) !important;
    border: 1px solid var(--sg-border-strong) !important;
    border-radius: var(--sg-radius-lg) !important;
    box-shadow: var(--sg-shadow-md) !important;
    overflow: hidden !important;
    font-family: var(--sg-font-sans) !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window :is(.x-window-tl, .x-window-tr, .x-window-tc, .x-window-ml, .x-window-mr, .x-window-mc, .x-window-bl, .x-window-br, .x-window-bc) {
    background-image: none !important;
    background-color: transparent !important;
    border: 0 !important;
    padding: 0 !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window .x-window-tl {
    background-color: var(--sg-bg-surface) !important;
    border-bottom: 1px solid var(--sg-border) !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window .x-window-header {
    display: flex !important;
    flex-direction: row-reverse !important;
    align-items: center !important;
    justify-content: space-between !important;
    gap: 0.75rem !important;
    padding: 0.85rem 1.1rem !important;
    background: transparent !important;
    background-image: none !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window .x-window-header-text {
    font-family: var(--sg-font-sans) !important;
    font-size: var(--sg-fs-md) !important;
    font-weight: 600 !important;
    color: var(--sg-text-primary) !important;
    line-height: 1.3 !important;
    margin: 0 !important;
    padding: 0 !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window .x-tool.x-tool-close {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    width: 28px !important;
    height: 28px !important;
    margin: 0 !important;
    float: none !important;
    flex-shrink: 0 !important;
    border-radius: var(--sg-radius-sm) !important;
    background-image: none !important;
    background-color: transparent !important;
    color: var(--sg-text-muted) !important;
    font-size: 0 !important;
    line-height: 1 !important;
    cursor: pointer !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window .x-tool.x-tool-close::before {
    content: "\\00d7";
    font-size: 18px;
    font-weight: 400;
    line-height: 1;
    color: currentColor;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window .x-tool.x-tool-close:hover {
    background-color: var(--sg-bg-hover) !important;
    color: var(--sg-text-primary) !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window .x-window-mc {
    background-color: var(--sg-bg-surface) !important;
    color: var(--sg-text-primary) !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window .x-window-body {
    background-color: var(--sg-bg-surface) !important;
    color: var(--sg-text-primary) !important;
    border: 0 !important;
    padding: 0.85rem 1.15rem !important;
    box-sizing: border-box !important;
    width: 100% !important;
    height: auto !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window .x-window-footer {
    padding: 0.7rem 1.15rem !important;
    background-color: var(--sg-bg-surface-low) !important;
    border-top: 1px solid var(--sg-border) !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window :is(.x-panel-btns-ct, .x-panel-btns) {
    padding: 0 !important;
    margin: 0 !important;
    background: transparent !important;
    background-image: none !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window .x-btn-wrap.x-btn {
    width: auto !important;
    min-width: 84px !important;
    border-collapse: collapse !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window :is(.x-btn-left, .x-btn-right) {
    width: 0 !important;
    padding: 0 !important;
    background-image: none !important;
    background-color: transparent !important;
    font-size: 0 !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window :is(.x-btn-left i, .x-btn-right i) {
    width: 0 !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window .x-btn-center {
    background-image: none !important;
    background-color: transparent !important;
    padding: 0 !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window .x-btn button.x-btn-text {
    width: 100% !important;
    min-width: 84px !important;
    height: 34px !important;
    padding: 0 0.95rem !important;
    border-radius: var(--sg-radius-sm) !important;
    border: 1px solid var(--sg-border-field) !important;
    background-image: none !important;
    background-color: var(--sg-bg-elevated) !important;
    color: var(--sg-text-primary) !important;
    font-family: var(--sg-font-sans) !important;
    font-size: var(--sg-fs-xs) !important;
    font-weight: 500 !important;
    cursor: pointer !important;
    transition: background-color 0.14s ease, border-color 0.14s ease !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window .x-btn button.x-btn-text:hover {
    background-color: var(--sg-bg-hover) !important;
    border-color: var(--sg-border-strong) !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window td.x-panel-btn-td:first-child .x-btn button.x-btn-text {
    background-color: var(--sg-accent) !important;
    border-color: var(--sg-accent) !important;
    color: var(--sg-on-accent) !important;
    font-weight: 600 !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window td.x-panel-btn-td:first-child .x-btn button.x-btn-text:hover {
    background-color: var(--sg-accent-hover) !important;
    border-color: var(--sg-accent-hover) !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window td.x-panel-btn-td + td.x-panel-btn-td {
    padding-left: 0.5rem !important;
  }

  /* ── Enviar Mensagem (#mensagem.x-window) ─────────────────────────────────── */
  html:is(.sigaa-level1-active, .sigaa-level3-active) #mensagem.x-window {
    height: auto !important;
    min-width: min(560px, calc(100vw - 24px)) !important;
    max-width: min(640px, calc(100vw - 24px)) !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) #mensagem td.envio {
    width: 0 !important;
    max-width: 0 !important;
    padding: 0 !important;
    border: 0 !important;
    font-size: 0 !important;
    line-height: 0 !important;
    overflow: hidden !important;
    background-image: none !important;
    background-color: transparent !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) #mensagem table.enviaMsg {
    width: 100% !important;
    border-collapse: collapse !important;
    background: transparent !important;
    border: 0 !important;
    margin: 0 !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) #mensagem table.enviaMsg td {
    background: transparent !important;
    border: 0 !important;
    padding: 0.28rem 0 !important;
    color: var(--sg-text-primary) !important;
    font-family: var(--sg-font-sans) !important;
    font-size: var(--sg-fs-xs) !important;
    vertical-align: middle !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) #mensagem table.enviaMsg td:has(> b) {
    width: 118px !important;
    padding-right: 0.65rem !important;
    text-align: left !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) #mensagem table.enviaMsg td:has(> #destinatarios) {
    display: flex !important;
    align-items: center !important;
    gap: 0.45rem !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) #mensagem table.enviaMsg td b {
    font-weight: 500 !important;
    color: var(--sg-text-secondary) !important;
    white-space: nowrap !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) #mensagem :is(#destinatarios, #assunto-facade, #corpo-facade) {
    background-color: var(--sg-bg-field) !important;
    color: var(--sg-text-primary) !important;
    border: 1px solid var(--sg-border-field) !important;
    border-radius: var(--sg-radius-sm) !important;
    font-family: var(--sg-font-sans) !important;
    font-size: var(--sg-fs-sm) !important;
    box-sizing: border-box !important;
    outline: none !important;
    transition: border-color 0.14s ease !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) #mensagem #destinatarios {
    flex: 1 1 auto !important;
    min-width: 0 !important;
    width: auto !important;
    height: 34px !important;
    padding: 0 0.65rem !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) #mensagem #assunto-facade {
    width: 100% !important;
    height: 34px !important;
    padding: 0 0.65rem !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) #mensagem #corpo-facade {
    width: 100% !important;
    height: 120px !important;
    min-height: 100px !important;
    max-height: 240px !important;
    padding: 0.55rem 0.7rem !important;
    line-height: 1.5 !important;
    resize: vertical !important;
    margin-top: 0.25rem !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) #mensagem :is(#destinatarios, #assunto-facade, #corpo-facade):focus {
    border-color: var(--sg-text-primary) !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) #mensagem a[onclick*="buscarDestinatario"] {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    flex-shrink: 0 !important;
    width: 34px !important;
    height: 34px !important;
    margin: 0 !important;
    padding: 0 !important;
    border-radius: var(--sg-radius-sm) !important;
    border: 1px solid var(--sg-border-field) !important;
    background-color: var(--sg-bg-elevated) !important;
    text-decoration: none !important;
    transition: background-color 0.14s ease, border-color 0.14s ease !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) #mensagem a[onclick*="buscarDestinatario"] img {
    width: 0 !important;
    height: 0 !important;
    opacity: 0 !important;
    padding: 0 !important;
    border: 0 !important;
    margin: 0 !important;
    background: transparent !important;
    overflow: hidden !important;
    pointer-events: none !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) #mensagem a[onclick*="buscarDestinatario"]::before {
    content: "" !important;
    display: block !important;
    width: 16px !important;
    height: 16px !important;
    flex-shrink: 0 !important;
    background-color: var(--sg-text-primary) !important;
    -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='9' cy='7' r='4'/%3E%3Cpath d='M22 21v-2a4 4 0 0 0-3-3.87'/%3E%3Cpath d='M16 3.13a4 4 0 0 1 0 7.75'/%3E%3C/svg%3E") !important;
    mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='9' cy='7' r='4'/%3E%3Cpath d='M22 21v-2a4 4 0 0 0-3-3.87'/%3E%3Cpath d='M16 3.13a4 4 0 0 1 0 7.75'/%3E%3C/svg%3E") !important;
    -webkit-mask-repeat: no-repeat !important;
    mask-repeat: no-repeat !important;
    -webkit-mask-position: center !important;
    mask-position: center !important;
    -webkit-mask-size: contain !important;
    mask-size: contain !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) #mensagem a[onclick*="buscarDestinatario"]:hover {
    background-color: var(--sg-bg-hover) !important;
    border-color: var(--sg-border-strong) !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) #mensagem a[onclick*="buscarDestinatario"]:focus-visible {
    outline: 2px solid var(--sg-focus-ring) !important;
    outline-offset: 2px !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) #mensagem :is(table.enviaMsg tfoot, table.enviaMsg tfoot tr, table.enviaMsg tfoot td) {
    background: transparent !important;
    background-color: transparent !important;
    border: 0 !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) #mensagem #confirmarLeitura {
    accent-color: var(--sg-accent) !important;
    vertical-align: middle !important;
    margin-right: 0.4rem !important;
    cursor: pointer !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) #mensagem label[for="confirmarLeitura"] {
    color: var(--sg-text-secondary) !important;
    font-size: var(--sg-fs-xs) !important;
    font-weight: 400 !important;
    cursor: pointer !important;
    vertical-align: middle !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) #mensagem :is(#statusEnvio, #statusEnvio td) {
    background-color: var(--sg-bg-surface-low) !important;
    color: var(--sg-text-secondary) !important;
    border-radius: var(--sg-radius-sm) !important;
  }

  /* ── Status da Mensagem (Ext.MessageBox .x-window-dlg) ────────────────────── */
  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window.x-window-dlg {
    min-width: 340px !important;
    max-width: min(440px, calc(100vw - 24px)) !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window.x-window-dlg .x-window-body {
    padding: 1.15rem 1.25rem !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window.x-window-dlg .ext-mb-text {
    font-family: var(--sg-font-sans) !important;
    font-size: var(--sg-fs-sm) !important;
    color: var(--sg-text-primary) !important;
    line-height: 1.5 !important;
  }

  html:is(.sigaa-level1-active, .sigaa-level3-active) .x-window.x-window-dlg .x-panel-btns-center > table {
    margin: 0 auto !important;
  }
`;
