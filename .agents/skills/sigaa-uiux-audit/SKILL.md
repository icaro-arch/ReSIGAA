---
name: sigaa-uiux-audit
description: Auditoria de segurança JSF, acessibilidade (WCAG 2.2 AA), contraste e funcionamento da UI do SIGAA Modernizado em extension/src/. Usar antes e depois de alterações de UI ou testes.
---

# SIGAA — Auditoria Técnica de UI/UX e JSF

Aplique esta lista de verificação em conjunto com `DESIGN.md` e `sigaa-taste-design`.

## 1. Ordem de checagem

1. **Segurança JSF e XSS (obrigatório):**
   - Formulários e inputs `javax.faces.ViewState` originais permanecem intactos no DOM (ocultos apenas por `html.sigaa-level3-active` ou estilizados no Nível 1).
   - Todo texto extraído do DOM do SIGAA passa por `escHtml()` antes de ir para templates HTML.
   - Zero seletores `j_id_jsp_*` no código; usar IDs estáveis, classes semânticas ou cabeçalhos `<th>`/`<label>`.
   - **Nível 1 (`src/ui/level1/`):** nunca declarar `display`, `visibility`, `position`, `z-index`, `top` ou `left` em seletores de modais/menus/máscaras/painéis dinâmicos (`rich-mpnl`, `rich-modalpanel`, `ThemeOfficeSubMenu`, `ydlg`, `panel-container`, `.mask`, `cbox`, `colorbox`, `#dialog`, `#mascara`, `cepIndicator`, `#painel-erros`, `stglpanel`, `panelbar`, `rich-calendar`), nem estilizar `.rich-mpnl-mask-div`, `#cboxOverlay` ou `rich-mpnl-shadow`.
   - Toda regra de tela do Nível 1 fica dentro de `@media screen`; `@media print` oculta apenas `#sigaa-control-pill` e preserva a impressão original do SIGAA.

2. **Contraste e paridade de temas (WCAG 2.2 AA):**
   - Texto normal, links e rótulos: contraste ≥ 4,5:1 contra `--bg-app`, `--bg-surface`, `--bg-surface-low`, `--bg-elevated` e `--bg-hover` nos dois temas (`dark` e `light`).
   - Bordas de campos (`border-field`), foco (`focus-ring`) e texto grande: ≥ 3,0:1.
   - A suíte `tests/level1.test.ts` valida automaticamente os pares de contraste e a paridade de chaves entre `SHADOW_BASE_CSS` e `GLOBAL_CSS`.

3. **Alvos interativos e foco (WCAG 2.2 SC 2.5.8):**
   - Controles primários e botões de ação: altura ≥ 32px (mínimo absoluto 24×24px) com ≥ 8px de separação entre ações adjacentes.
   - Nunca aninhar `<button>`/`<a>` clicável dentro de `<button>`; usar `<article role="link">` + `e.stopPropagation()` nos botões internos.
   - `:focus-visible` explícito com `2px solid var(--focus-ring)` e `aria-label` em todos os controles só com ícone.

4. **Feedback assíncrono (`jsf-bridge`):**
   - Ações que disparam postback JSF refletem estado ocupado na pílula/controle (`aria-busy`) e recuperam sem travar navegação.
   - Regiões dinâmicas (RU, sincronização de faltas, calculadora) usam `aria-live="polite"` quando pertinente sem deslocar layout.

5. **Responsividade:**
   - Verificar largura desktop (`1440px`), laptop (`1100px`) e reduzida (`768px`/`480px`) sem overflow horizontal indesejado em tabelas e horários.

## 2. Portão de verificação (em `extension/`)

```powershell
npm run compile
npm test
npm run build
```

Todos os comandos devem encerrar com código 0 e zero asserções puladas antes da entrega.
