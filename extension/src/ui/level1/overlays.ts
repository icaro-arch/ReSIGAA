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
`;
