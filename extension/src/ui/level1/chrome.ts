export const LEVEL1_CHROME_CSS = /* css */ `
  html.sigaa-level1-active body {
    padding-bottom: 64px !important;
  }

  html.sigaa-level1-active #container {
    display: block !important;
    float: none !important;
    position: static !important;
    max-width: min(1240px, 100%) !important;
    width: 100% !important;
    min-width: 0 !important;
    margin: 0 auto !important;
    padding: 0 clamp(12px, 3vw, 24px) 64px !important;
    box-sizing: border-box !important;
    overflow-x: hidden !important;
    background: none !important;
    background-color: transparent !important;
    background-image: none !important;
    border: 0 !important;
    box-shadow: none !important;
    border-radius: 0 !important;
  }

  html.sigaa-level1-active #menu-acessibilidade {
    font-size: var(--sg-fs-xs) !important;
    color: var(--sg-text-muted) !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
    background: none !important;
    background-color: transparent !important;
    background-image: none !important;
    border: 0 !important;
  }

  html.sigaa-level1-active #menu-acessibilidade a {
    color: var(--sg-text-muted) !important;
  }

  html.sigaa-level1-active #menu-acessibilidade a:hover {
    color: var(--sg-text-primary) !important;
  }

  html.sigaa-level1-active #cabecalho,
  html.sigaa-level1-active #info-sistema,
  html.sigaa-level1-active #painel-usuario,
  html.sigaa-level1-active #menu-usuario,
  html.sigaa-level1-active #info-usuario {
    background: none !important;
    background-color: transparent !important;
    background-image: none !important;
    border: 0 !important;
    box-shadow: none !important;
  }

  html.sigaa-level1-active #cabecalho {
    position: static !important;
    border-bottom: 1px solid var(--sg-border) !important;
    margin: 0 0 var(--sg-s-6) !important;
    padding: 0 !important;
    height: auto !important;
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    box-sizing: border-box !important;
    overflow-x: hidden !important;
  }

  html.sigaa-level1-active #info-sistema {
    position: static !important;
    display: flex !important;
    flex-wrap: wrap !important;
    align-items: center !important;
    gap: var(--sg-s-2) var(--sg-s-4) !important;
    margin: 0 !important;
    padding: var(--sg-s-2) 0 !important;
    border-bottom: 1px solid var(--sg-border) !important;
    height: auto !important;
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    box-sizing: border-box !important;
  }

  html.sigaa-level1-active #info-sistema :is(h1, h3, span, a) {
    min-width: 0 !important;
    max-width: 100% !important;
    overflow-wrap: anywhere !important;
  }

  html.sigaa-level1-active #info-sistema h1 {
    font-size: var(--sg-fs-md) !important;
    font-weight: 600 !important;
    color: var(--sg-text-primary) !important;
    margin: 0 !important;
  }

  html.sigaa-level1-active #info-sistema h3 {
    font-size: var(--sg-fs-sm) !important;
    font-weight: 400 !important;
    color: var(--sg-text-secondary) !important;
    margin: 0 !important;
    flex: 1 1 260px !important;
  }

  html.sigaa-level1-active #tempoSessao {
    color: var(--sg-text-muted) !important;
    font-size: var(--sg-fs-xs) !important;
    font-variant-numeric: tabular-nums !important;
    margin-left: auto !important;
    position: static !important;
    float: none !important;
    white-space: nowrap !important;
    flex-shrink: 0 !important;
  }

  html.sigaa-level1-active #info-sistema .sair-sistema {
    position: static !important;
    float: none !important;
  }

  html.sigaa-level1-active #painel-usuario {
    display: flex !important;
    flex-wrap: wrap !important;
    align-items: center !important;
    justify-content: space-between !important;
    gap: var(--sg-s-3) var(--sg-s-6) !important;
    padding: var(--sg-s-3) 0 !important;
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    height: auto !important;
    min-height: 0 !important;
    position: static !important;
    box-sizing: border-box !important;
  }

  html.sigaa-level1-active #menu-usuario {
    order: 2 !important;
    position: static !important;
    float: none !important;
    width: auto !important;
    max-width: 100% !important;
    min-width: 0 !important;
    flex: 0 1 auto !important;
    height: auto !important;
    margin: 0 !important;
    padding: 0 !important;
    box-sizing: border-box !important;
  }

  html.sigaa-level1-active #menu-usuario ul {
    display: flex !important;
    flex-wrap: wrap !important;
    align-items: center !important;
    gap: var(--sg-s-1) var(--sg-s-2) !important;
    list-style: none !important;
    margin: 0 !important;
    padding: 0 !important;
    width: auto !important;
    max-width: 100% !important;
    height: auto !important;
    box-sizing: border-box !important;
    background: none !important;
    background-image: none !important;
  }

  html.sigaa-level1-active #menu-usuario li {
    position: static !important;
    float: none !important;
    width: auto !important;
    height: auto !important;
    margin: 0 !important;
    padding: 0 !important;
    background: none !important;
    background-image: none !important;
    border: 0 !important;
    list-style: none !important;
  }

  html.sigaa-level1-active #menu-usuario li span {
    position: static !important;
    float: none !important;
    width: auto !important;
    height: auto !important;
    margin: 0 !important;
    padding: 0 !important;
    background: none !important;
    background-image: none !important;
    border: 0 !important;
  }

  html.sigaa-level1-active #menu-usuario li a {
    display: inline-flex !important;
    align-items: center !important;
    position: static !important;
    float: none !important;
    width: auto !important;
    height: auto !important;
    min-height: 28px !important;
    margin: 0 !important;
    padding: var(--sg-s-1) var(--sg-s-2) !important;
    background: none !important;
    background-color: transparent !important;
    background-image: none !important;
    border: 1px solid transparent !important;
    border-radius: var(--sg-radius-sm) !important;
    color: var(--sg-text-secondary) !important;
    font-size: var(--sg-fs-sm) !important;
    font-weight: 500 !important;
    line-height: 1.3 !important;
    white-space: nowrap !important;
    text-indent: 0 !important;
    text-decoration: none !important;
  }

  html.sigaa-level1-active #menu-usuario li a:hover {
    background-color: var(--sg-bg-hover) !important;
    border-color: var(--sg-border) !important;
    color: var(--sg-text-primary) !important;
    text-decoration: none !important;
  }

  html.sigaa-level1-active #menu-usuario li.off :is(a, span),
  html.sigaa-level1-active #menu-usuario li span {
    color: var(--sg-text-secondary) !important;
    opacity: 1 !important;
  }

  html.sigaa-level1-active #menu-usuario li.off a {
    color: var(--sg-text-muted) !important;
    cursor: not-allowed !important;
  }

  html.sigaa-level1-active #menu-usuario li.off a:hover {
    background-color: transparent !important;
    border-color: transparent !important;
    color: var(--sg-text-muted) !important;
  }

  html.sigaa-level1-active #info-usuario {
    order: 1 !important;
    flex: 1 1 260px !important;
    min-width: 0 !important;
    max-width: 100% !important;
    position: static !important;
    float: none !important;
    width: auto !important;
    height: auto !important;
    margin: 0 !important;
    padding: 0 !important;
    color: var(--sg-text-secondary) !important;
    font-size: var(--sg-fs-sm) !important;
  }

  html.sigaa-level1-active #info-usuario :is(div, p) {
    position: static !important;
    float: none !important;
    width: auto !important;
    height: auto !important;
    margin: 0 !important;
    padding: 0 !important;
    background: none !important;
    background-image: none !important;
    border: 0 !important;
  }

  html.sigaa-level1-active #info-usuario .nome_vinculo_deslogar_periodo {
    display: flex !important;
    flex-wrap: wrap !important;
    align-items: baseline !important;
    gap: var(--sg-s-1) var(--sg-s-4) !important;
  }

  html.sigaa-level1-active #info-usuario .nome_usuario {
    color: var(--sg-text-primary) !important;
    font-weight: 600 !important;
  }

  html.sigaa-level1-active #conteudo,
  html.sigaa-level1-active #corpo:not(:has(#conteudo)),
  html.sigaa-level1-active #conteudo-principal:not(:has(#conteudo)),
  html.sigaa-level1-active:not(.sigaa-l1-report) body > form:not(:empty),
  html.sigaa-level1-active:not(.sigaa-l1-report) body > table:not(.rich-mp-content-table) {
    display: block !important;
    float: none !important;
    position: static !important;
    background-color: var(--sg-bg-surface) !important;
    background-image: none !important;
    border: 1px solid var(--sg-border-subtle) !important;
    border-radius: var(--sg-radius-md) !important;
    padding: clamp(14px, 3vw, 24px) !important;
    margin: 0 !important;
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    overflow-x: auto !important;
    box-sizing: border-box !important;
    box-shadow: none !important;
  }

  html.sigaa-level1-active #corpo:not(:has(#conteudo)),
  html.sigaa-level1-active #conteudo-principal:not(:has(#conteudo)) {
    max-width: min(1240px, 100%) !important;
    margin: var(--sg-s-6) auto !important;
  }

  html.sigaa-level1-active:not(.sigaa-l1-report) body > form:not(:empty),
  html.sigaa-level1-active:not(.sigaa-l1-report) body > table:not(.rich-mp-content-table) {
    width: calc(100% - var(--sg-s-6)) !important;
    max-width: min(1240px, calc(100% - var(--sg-s-6))) !important;
    margin: var(--sg-s-4) auto !important;
  }

  html.sigaa-level1-active :is(#conteudo, #corpo, #conteudo-principal) > h2,
  html.sigaa-level1-active #conteudo > form > h2 {
    font-size: var(--sg-fs-xl) !important;
    font-weight: 600 !important;
    font-variant: normal !important;
    color: var(--sg-text-primary) !important;
    margin: 0 0 var(--sg-s-4) !important;
    margin-left: 0 !important;
    padding: 0 !important;
    padding-left: 0 !important;
    text-indent: 0 !important;
    border: 0 !important;
    background: none !important;
    background-color: transparent !important;
    background-image: none !important;
  }

  html.sigaa-level1-active :is(#conteudo, #corpo, #conteudo-principal) > :is(h3, h4) {
    margin-left: 0 !important;
    padding-left: 0 !important;
    text-indent: 0 !important;
  }

  html.sigaa-level1-active :is(#conteudo > p, #conteudo > form > p, #conteudo > div > p) {
    margin-left: 0 !important;
    text-indent: 0 !important;
  }

  html.sigaa-level1-active :is(nav.breadcrumb, #conteudo nav.breadcrumb, #conteudo > .breadcrumb, #conteudo > div.breadcrumb, #conteudo > span.breadcrumb, #conteudo .breadcrumb, #conteudo #breadcrumb, .migalha) {
    font-size: var(--sg-fs-sm) !important;
    color: var(--sg-text-muted) !important;
    background: none !important;
    background-color: transparent !important;
    background-image: none !important;
    border: 0 !important;
    margin: 0 0 var(--sg-s-3) !important;
    margin-left: 0 !important;
    padding: 0 !important;
    padding-left: 0 !important;
    text-indent: 0 !important;
    position: static !important;
    left: auto !important;
  }

  html.sigaa-level1-active #conteudo > span.breadcrumb {
    display: block !important;
  }

  html.sigaa-level1-active #conteudo > h2,
  html.sigaa-level1-active #conteudo > .breadcrumb,
  html.sigaa-level1-active #conteudo > div.breadcrumb,
  html.sigaa-level1-active #conteudo > span.breadcrumb,
  html.sigaa-level1-active #conteudo > :first-child:not(ul):not(.erros):not(.warning):not(.info):not(.sucesso):not(.success):not(.erro):not(.aviso):not(.observacao):not(.caixa-ajuda):not(.msgErro):not(.rich-messages) {
    margin-left: 0 !important;
    padding-left: 0 !important;
    text-indent: 0 !important;
  }

  html.sigaa-level1-active :is(nav.breadcrumb, #conteudo .breadcrumb, #conteudo #breadcrumb, .migalha) :is(ul, ol) {
    margin: 0 !important;
    padding: 0 !important;
    list-style: none !important;
  }

  html.sigaa-level1-active .descricaoOperacao {
    background: none !important;
    background-color: transparent !important;
    background-image: none !important;
    border: 0 !important;
    color: var(--sg-text-secondary) !important;
    font-size: var(--sg-fs-sm) !important;
    max-width: 80ch !important;
    margin-left: 0 !important;
    margin-right: 0 !important;
    margin-bottom: var(--sg-s-4) !important;
    padding: 0 !important;
    text-indent: 0 !important;
  }

  html.sigaa-level1-active #rodape {
    background: none !important;
    background-color: transparent !important;
    background-image: none !important;
    border-top: 1px solid var(--sg-border) !important;
    color: var(--sg-text-muted) !important;
    font-size: var(--sg-fs-xs) !important;
    padding: var(--sg-s-4) 0 !important;
    margin-top: var(--sg-s-6) !important;
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    box-sizing: border-box !important;
    overflow-x: hidden !important;
  }

  html.sigaa-level1-active #rodape a {
    color: var(--sg-text-muted) !important;
  }

  html.sigaa-level1-active #rodape a:hover {
    color: var(--sg-text-primary) !important;
  }
`;
