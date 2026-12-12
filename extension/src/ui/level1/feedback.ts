export const LEVEL1_FEEDBACK_CSS = /* css */ `
  html.sigaa-level1-active #painel-erros {
    background-color: transparent !important;
    background-image: none !important;
    border: 0 !important;
    margin-bottom: var(--sg-s-4) !important;
  }

  html.sigaa-level1-active :is(ul.erros, ul.warning, ul.info, ul.success, ul.sucesso, .rich-messages, .msgErro, div.warning) {
    list-style: none !important;
    margin: 0 0 var(--sg-s-4) !important;
    padding: var(--sg-s-3) var(--sg-s-4) !important;
    border: 1px solid var(--sg-border-subtle) !important;
    border-radius: var(--sg-radius-sm) !important;
    font-size: var(--sg-fs-sm) !important;
    color: var(--sg-text-primary) !important;
    background-image: none !important;
  }

  html.sigaa-level1-active :is(ul.erros, ul.warning, ul.info, ul.success, ul.sucesso, .rich-messages) li {
    background-image: none !important;
    list-style: none !important;
    padding: 2px 0 !important;
  }

  html.sigaa-level1-active :is(ul.erros, .msgErro) {
    background-color: var(--sg-danger-container) !important;
    border-color: color-mix(in srgb, var(--sg-danger) 45%, transparent) !important;
  }

  html.sigaa-level1-active :is(ul.warning, div.warning) {
    background-color: var(--sg-warning-soft) !important;
    border-color: color-mix(in srgb, var(--sg-warning) 45%, transparent) !important;
  }

  html.sigaa-level1-active ul.info {
    background-color: var(--sg-bg-surface-low) !important;
    border-color: var(--sg-border-subtle) !important;
  }

  html.sigaa-level1-active :is(ul.success, ul.sucesso) {
    background-color: var(--sg-success-soft) !important;
    border-color: color-mix(in srgb, var(--sg-success) 45%, transparent) !important;
  }

  html.sigaa-level1-active :is(td.erro, span.erro) {
    color: var(--sg-danger) !important;
  }
`;
