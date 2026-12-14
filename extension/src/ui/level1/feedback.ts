export const LEVEL1_FEEDBACK_CSS = /* css */ `
  html.sigaa-level1-active #painel-erros {
    background-color: transparent !important;
    background-image: none !important;
    border: 0 !important;
    margin-bottom: var(--sg-s-4) !important;
  }

  html.sigaa-level1-active :is(ul.erros, ul.warning, ul.info, ul.success, ul.sucesso, .rich-messages, .msgErro, div.warning, div.info, div.sucesso, div.erro, div.erros, .caixa-ajuda, .observacao, .aviso) {
    list-style: none !important;
    margin: 0 0 var(--sg-s-4) !important;
    padding: var(--sg-s-3) var(--sg-s-4) !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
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
    color: inherit !important;
  }

  html.sigaa-level1-active :is(ul.erros, .msgErro, div.erro, div.erros, #painel-erros ul.erros) {
    background-color: var(--sg-danger-container) !important;
    border: 1px solid var(--sg-danger) !important;
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active :is(ul.erros, .msgErro, div.erro, div.erros, #painel-erros) :is(li, p, span, font, strong, b) {
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active :is(ul.warning, div.warning, .aviso) {
    background-color: var(--sg-warning-soft) !important;
    border-color: color-mix(in srgb, var(--sg-warning) 45%, transparent) !important;
  }

  html.sigaa-level1-active :is(ul.info, div.info, .caixa-ajuda, .observacao) {
    background-color: var(--sg-bg-surface-low) !important;
    border-color: var(--sg-border-subtle) !important;
    color: var(--sg-text-secondary) !important;
  }

  html.sigaa-level1-active :is(ul.success, ul.sucesso, div.sucesso) {
    background-color: var(--sg-success-soft) !important;
    border-color: color-mix(in srgb, var(--sg-success) 45%, transparent) !important;
  }

  html.sigaa-level1-active :is(td.erro, span.erro) {
    color: var(--sg-danger) !important;
  }
`;
