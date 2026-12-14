export const LEVEL1_FEEDBACK_CSS = /* css */ `
  html.sigaa-level1-active #painel-erros {
    background-color: transparent !important;
    background-image: none !important;
    border: 0 !important;
    margin-bottom: var(--sg-s-4) !important;
    padding-bottom: var(--sg-s-6) !important;
  }

  html.sigaa-level1-active #painel-erros #fechar-painel-erros a {
    color: var(--sg-text-muted) !important;
    font-size: var(--sg-fs-xs) !important;
    text-decoration: none !important;
  }

  html.sigaa-level1-active #painel-erros #fechar-painel-erros a:hover {
    color: var(--sg-text-primary) !important;
    text-decoration: underline !important;
  }

  html.sigaa-level1-active :is(ul.erros, ul.warning, ul.alert, ul.info, ul.success, ul.sucesso, .rich-messages, .msgErro, div.warning, div.info, div.sucesso, div.erro, div.erros, .caixa-ajuda, .observacao, .aviso) {
    list-style: none !important;
    margin: 0 0 var(--sg-s-4) !important;
    padding: var(--sg-s-3) var(--sg-s-4) !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
    background-color: var(--sg-bg-surface) !important;
    border: 1px solid var(--sg-border-subtle) !important;
    border-radius: var(--sg-radius-md) !important;
    font-size: var(--sg-fs-sm) !important;
    line-height: 1.45 !important;
    color: var(--sg-text-primary) !important;
    background-image: none !important;
  }

  html.sigaa-level1-active :is(ul.erros, ul.warning, ul.alert, ul.info, ul.success, ul.sucesso, .rich-messages) li {
    background-image: none !important;
    list-style: none !important;
    padding: 2px 0 !important;
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active :is(ul.erros, .msgErro, div.erro, div.erros, #painel-erros ul.erros) {
    background-color: var(--sg-bg-surface) !important;
    border: 1px solid var(--sg-danger) !important;
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active :is(ul.erros, .msgErro, div.erro, div.erros, #painel-erros) :is(li, p, span, font, strong, b) {
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active :is(ul.warning, ul.alert, div.warning, .aviso, #painel-erros ul.warning, #painel-erros ul.alert) {
    background-color: var(--sg-bg-surface) !important;
    border-color: var(--sg-warning) !important;
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active :is(ul.info, div.info, .caixa-ajuda, .observacao, #painel-erros ul.info) {
    background-color: var(--sg-bg-surface-low) !important;
    border-color: var(--sg-border-strong) !important;
    color: var(--sg-text-secondary) !important;
  }

  html.sigaa-level1-active :is(ul.success, ul.sucesso, div.sucesso, #painel-erros ul.success, #painel-erros ul.sucesso) {
    background-color: var(--sg-bg-surface) !important;
    border-color: var(--sg-success) !important;
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active :is(td.erro, span.erro) {
    color: var(--sg-danger) !important;
  }
`;
