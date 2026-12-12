export const LEVEL1_NAVIGATION_CSS = /* css */ `
  /* JSCookMenu / ThemeOffice */
  html.sigaa-level1-active #menu-dropdown {
    background-color: var(--sg-bg-surface-low) !important;
    background-image: none !important;
    border: 1px solid var(--sg-border) !important;
    border-radius: var(--sg-radius-sm) !important;
  }

  html.sigaa-level1-active table.ThemeOfficeMenu {
    background-color: transparent !important;
    background-image: none !important;
    border: 0 !important;
  }

  html.sigaa-level1-active td.ThemeOfficeMainItem {
    color: var(--sg-text-primary) !important;
    background-color: transparent !important;
    background-image: none !important;
  }

  html.sigaa-level1-active td.ThemeOfficeMainItemHover,
  html.sigaa-level1-active td.ThemeOfficeMainItemActive {
    background-color: var(--sg-bg-hover) !important;
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active .ThemeOfficeMainFolderText {
    font-size: var(--sg-fs-sm) !important;
    font-weight: 500 !important;
  }

  html.sigaa-level1-active div.ThemeOfficeSubMenu {
    background-color: var(--sg-bg-elevated) !important;
    background-image: none !important;
    border: 1px solid var(--sg-border-subtle) !important;
    box-shadow: var(--sg-shadow-sm) !important;
  }

  html.sigaa-level1-active table.ThemeOfficeSubMenuTable {
    background-color: transparent !important;
  }

  html.sigaa-level1-active tr.ThemeOfficeMenuItem td {
    color: var(--sg-text-primary) !important;
    background-color: transparent !important;
    background-image: none !important;
  }

  html.sigaa-level1-active tr.ThemeOfficeMenuItemHover td,
  html.sigaa-level1-active tr.ThemeOfficeMenuItemActive td {
    background-color: var(--sg-bg-hover) !important;
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active .ThemeOfficeMenuSplit {
    background-color: var(--sg-border) !important;
    border-top: 1px solid var(--sg-border) !important;
  }

  /* Abas YUI / Ext */
  html.sigaa-level1-active .ytab-strip-wrap {
    border-bottom: 1px solid var(--sg-border) !important;
    background-color: transparent !important;
    background-image: none !important;
  }

  html.sigaa-level1-active table.ytab-strip td {
    background-color: transparent !important;
  }

  html.sigaa-level1-active .ytab-left,
  html.sigaa-level1-active .ytab-right,
  html.sigaa-level1-active .ytab-inner {
    background-image: none !important;
    background-color: transparent !important;
    border: 0 !important;
  }

  html.sigaa-level1-active .ytab-text {
    color: var(--sg-text-secondary) !important;
    font-size: var(--sg-fs-sm) !important;
    font-weight: 500 !important;
    padding: var(--sg-s-2) var(--sg-s-3) !important;
  }

  html.sigaa-level1-active table.ytab-strip td.on .ytab-text {
    color: var(--sg-text-primary) !important;
    font-weight: 600 !important;
  }

  html.sigaa-level1-active table.ytab-strip td.on .ytab-inner {
    box-shadow: inset 0 -2px 0 var(--sg-accent) !important;
  }

  html.sigaa-level1-active .yui-ext-tabbody {
    background-color: transparent !important;
    border: 0 !important;
  }

  /* RichFaces Tabs e Panels */
  html.sigaa-level1-active .rich-tabpanel {
    background-color: transparent !important;
    border: 0 !important;
  }

  html.sigaa-level1-active .rich-tabhdr-side-border,
  html.sigaa-level1-active .rich-tabhdr-side-cell {
    background-color: transparent !important;
    background-image: none !important;
    border: 0 !important;
  }

  html.sigaa-level1-active .rich-tab-header {
    background-color: transparent !important;
    background-image: none !important;
    color: var(--sg-text-secondary) !important;
    border: 0 !important;
    border-bottom: 2px solid transparent !important;
    font-size: var(--sg-fs-sm) !important;
  }

  html.sigaa-level1-active .rich-tab-active {
    color: var(--sg-text-primary) !important;
    font-weight: 600 !important;
    border-bottom-color: var(--sg-accent) !important;
  }

  html.sigaa-level1-active .rich-tabpanel-content {
    background-color: transparent !important;
    border: 0 !important;
    border-top: 1px solid var(--sg-border) !important;
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active .rich-panel {
    background-color: transparent !important;
    border: 1px solid var(--sg-border) !important;
    border-radius: var(--sg-radius-sm) !important;
  }

  html.sigaa-level1-active .rich-panel-header {
    background-color: var(--sg-bg-surface-low) !important;
    color: var(--sg-text-primary) !important;
    background-image: none !important;
    border-bottom: 1px solid var(--sg-border) !important;
  }

  html.sigaa-level1-active .rich-panel-body {
    background-color: transparent !important;
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active .rich-panelbar-header,
  html.sigaa-level1-active .rich-panelbar-header-act,
  html.sigaa-level1-active .rich-stglpanel-header {
    background-color: var(--sg-bg-surface-low) !important;
    color: var(--sg-text-primary) !important;
    background-image: none !important;
    border-color: var(--sg-border) !important;
  }

  html.sigaa-level1-active .rich-panelbar-content,
  html.sigaa-level1-active .rich-stglpanel-body {
    background-color: transparent !important;
    color: var(--sg-text-primary) !important;
  }

  /* Paginacao */
  html.sigaa-level1-active .rich-datascr,
  html.sigaa-level1-active .rich-dtascroller-table {
    background-color: transparent !important;
    border: 0 !important;
  }

  html.sigaa-level1-active .rich-datascr-button,
  html.sigaa-level1-active .rich-datascr-inact {
    color: var(--sg-text-secondary) !important;
    background-color: transparent !important;
    border: 1px solid var(--sg-border) !important;
    border-radius: var(--sg-radius-sm) !important;
    min-width: 28px !important;
  }

  html.sigaa-level1-active .rich-datascr-act {
    background-color: var(--sg-accent-soft) !important;
    color: var(--sg-text-primary) !important;
    font-weight: 600 !important;
    border-color: var(--sg-border-strong) !important;
  }

  html.sigaa-level1-active .rich-datascr-button-dsbld {
    opacity: 0.5 !important;
  }

  html.sigaa-level1-active .paginacao {
    color: var(--sg-text-secondary) !important;
  }
`;
