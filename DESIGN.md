# Design System — SIGAA Modernizado

Sistema visual compartilhado entre as telas Shadow DOM (Nível 3), a camada universal de primitivos JSF (Nível 1), a pílula de controle, o popup e o dashboard Recon.

## 1. Princípios

1. **Clareza acadêmica acima de ornamento:** 90–95% de neutros quentes, um único acento primário para a ação principal, indicador ativo e foco.
2. **Hierarquia por tipo, peso e divisória:** usar espaçamento e linhas de 1px (`--border`) antes de criar novas caixas com borda e fundo.
3. **Sem efeito de modelo pronto:** zero brilhos, barras laterais grossas, cards aninhados ou texto de marketing.
4. **Paridade entre temas e acessibilidade:** ambos os temas (`dark` padrão e `light`) mantêm contraste WCAG AA (≥ 4,5:1 para texto e ≥ 3,0:1 para bordas de campo e foco).
5. **Segurança JSF absoluta:** o DOM original e seus formulários `javax.faces.ViewState` permanecem intactos; impressão usa o CSS original do SIGAA.

## 2. Tokens (`extension/src/ui/design-tokens.ts`)

Fonte única exportada por `THEME_TOKENS` e `SCALE_TOKENS`.
- **Nível 3 (Shadow DOM):** injetados em `:host` sem prefixo (`--bg-app`, `--accent`...) e com `:host([data-theme="light"])`.
- **Nível 1 (DOM global do SIGAA):** injetados em `html.sigaa-level1-active` com prefixo `--sg-` (`--sg-bg-app`, `--sg-accent`...) e `[data-sigaa-theme="light"]`, evitando colisão com o CSS legado.

| Token | Dark (padrão) | Light | Uso |
|---|---|---|---|
| `bg-app` / `bg-surface-lowest` | `#100e0c` | `#f4f0ea` | Canvas da página |
| `bg-surface-low` | `#1d1b19` | `#ebe5dc` | Faixas secundárias, cabeçalhos de modal/menu |
| `bg-surface` / `bg-glass` | `#211f1d` | `#faf7f2` | Superfície principal (`#conteudo`, cards) |
| `bg-elevated` | `#2c2927` | `#ffffff` | Botões neutros, menus flutuantes, hover de cards |
| `bg-hover` | `#373432` | `#e5ddd1` | Hover em linhas de tabela e itens de menu |
| `bg-field` | `#171513` | `#ffffff` | Fundo de `input`, `select` e `textarea` |
| `border` | `rgba(81, 69, 56, 0.35)` | `rgba(120, 105, 88, 0.22)` | Divisórias internas e linhas de tabela |
| `border-subtle` | `rgba(158, 142, 127, 0.25)` | `rgba(120, 105, 88, 0.34)` | Borda de superfície e separador de seções |
| `border-strong` | `rgba(252, 185, 109, 0.36)` | `rgba(154, 90, 14, 0.34)` | Destaque de card ativo ou foco |
| `border-field` | `#786c5e` | `#8f8377` | Borda de campos de formulário e botões (≥ 3:1) |
| `text-primary` | `#e8e1dd` | `#1f1b17` | Títulos, texto principal e células |
| `text-secondary` | `#d5c3b3` | `#53483e` | Rótulos de formulário e descrições |
| `text-muted` | `#b0a092` | `#675b50` | Metadados, placeholders, legendas e rodapé (≥ 4,5:1) |
| `accent` / `focus-ring` | `#fcb96d` | `#9a5a0e` | Botão primário, aba ativa, anel de foco |
| `accent-hover` | `#d99b52` | `#7f4a0b` | Hover do botão primário |
| `on-accent` | `#482900` | `#ffffff` | Texto sobre `accent` |
| `accent-soft` | `rgba(252, 185, 109, 0.14)` | `rgba(154, 90, 14, 0.12)` | Seleção e paginação ativa |
| `link` / `link-hover` | `#f0c48f` / `#fcd9ae` | `#8a4f0c` / `#6e3f09` | Links de texto |
| `secondary` / `success` | `#7ed8b2` | `#0d6e52` | Estado positivo / regular |
| `warning` | `#fcb96d` | `#9a5a0e` | Avisos e alerta de limite |
| `danger` | `#ffb4ab` | `#b91c1c` | Erros de validação e zona crítica |
| `danger-container` | `rgba(147, 0, 10, 0.45)` | `rgba(185, 28, 28, 0.12)` | Fundo de lista de erros |
| `dept-{ck,cb,cd,eng,outros}` | Azuis/verdes/âmbar/terracota dessaturados | Tons escuros saturados | Indicadores discretos de área (com variantes `-text` e `-soft`) |
| `shadow-sm` / `shadow-md` | `0 2px 8px ...` / `0 16px ...` | `0 2px 6px ...` / `0 12px ...` | Menus suspensos e diálogos |

## 3. Escalas (`SCALE_TOKENS`)

- **Espaçamento (grade 4/8px):** `--s-1` (4px), `--s-2` (8px), `--s-3` (12px), `--s-4` (16px), `--s-5` (20px), `--s-6` (24px), `--s-8` (32px), `--s-10` (40px), `--s-12` (48px).
- **Raios:** `--radius-xs` (4px), `--radius-sm` (6px — padrão para botões, campos, tags e caixas de busca), `--radius-md` (10px — `#conteudo` e cards principais), `--radius-lg` (12px — cards de destaque e modais), `--radius-full` (9999px — exclusivo para pontos de status circulares, badges de avatar e barras de progresso).
- **Tipografia:**
  - `--font-sans`: `IBM Plex Sans` (UI, formulários, rótulos, botões, cabeçalhos de tabela).
  - `--font-display`: `Newsreader` (exclusivo para título principal `h1` / datas em destaque).
  - `--font-mono`: `JetBrains Mono` + `font-variant-numeric: tabular-nums` (exclusivo para códigos de turma, horários, notas, contagens e colunas numéricas).
  - Escala: `--fs-xs` (`0.75rem`), `--fs-sm` (`0.8125rem`), `--fs-base` (`0.875rem`), `--fs-md` (`1rem`), `--fs-lg` (`1.125rem`), `--fs-xl` (`1.375rem`). Pesos: `400`, `500`, `600` (e `700` apenas em display/títulos principais).

## 4. Superfícies e contenção

- **Máximo de 2 níveis de contenção:** Canvas (`--bg-app`) → Superfície (`--bg-surface`).
- No **Nível 1**, `#container` permanece transparente; apenas `#conteudo` (ou `#relatorio-container` / `#relatorio-paisagem-container`) recebe superfície e borda (`--sg-bg-surface` + `1px solid --sg-border-subtle`). Tabelas, `fieldset`, `.descricaoOperacao` e painéis internos ficam transparentes e se separam apenas por linhas `1px solid --sg-border`.
- No **Nível 3**, listas dentro de cards (`.material-row`, `.side-notice`, `.calc-row`, `.timeline-slot`, `.notice-card`, `details.subcat-group`) são separadas por `border-top: 1px solid var(--border)` sem bordas nem fundos próprios.

## 5. Primitivos Nível 1 (`extension/src/ui/level1/`)

Toda regra visual fica sob `html.sigaa-level1-active` dentro de `@media screen` (exceto `--sg-*` em `tokens.ts`). Em `@media print`, prevalece o CSS original do SIGAA e `#sigaa-control-pill` é ocultado.

| Grupo | Seletores SIGAA cobertos | Tratamento | Arquivo |
|---|---|---|---|
| Tokens | `html.sigaa-level1-active`, `[data-sigaa-theme="light"]` | Injeta `--sg-*` e `color-scheme` | `tokens.ts` |
| Base e legado | `body`, `h1..h4`, `a`, `hr`, `[bgcolor]`, `font[color]`, `[style*="background..."]` | Tipografia, links, foco e neutralização de inline branco/preto/vermelho | `base.ts` |
| Chrome | `#container`, `#menu-acessibilidade`, `#cabecalho`, `#info-sistema`, `#painel-usuario`, `#menu-usuario`, `#info-usuario`, `#conteudo`, `nav.breadcrumb`, `.descricaoOperacao`, `#rodape` | Fundo transparente no chrome, `#conteudo` como única superfície | `chrome.ts` |
| Navegação | `#menu-dropdown`, `.ThemeOfficeMenu`, `.ThemeOfficeSubMenu`, `.ytab-strip`, `.rich-tabpanel`, `.rich-panel`, `.rich-panelbar*`, `.rich-stglpanel*`, `.rich-datascr*`, `.paginacao` | Sublinha ativa nas abas, hover neutro em menus e paginação | `navigation.ts` |
| Formulários | `table.formulario`, `.subFormulario`, `fieldset`, `legend`, `ul.form`, `th.required`, `input`, `select`, `textarea`, `.botoes`, `.form-actions`, `.mce-tinymce`, `.rich-calendar-*` | Campos com `--sg-bg-field`/`--sg-border-field`, 1º `submit` não-destrutivo/não-cancelamento com `--sg-accent` | `forms.ts` |
| Tabelas | `table.listagem`, `.listing`, `.visualizacao`, `.participantes`, `.tabelaRelatorio`, `.infoAltRem`, `p.empty-listing`, `p.vazio` | Sem zebra; linhas de 1px, `tabular-nums`, hover sutil | `tables.ts` |
| Feedback | `#painel-erros`, `ul.erros`, `ul.warning`, `ul.info`, `ul.success`, `.rich-messages`, `.msgErro`, `td.erro` | Contorno de 1px + fundo semântico suave | `feedback.ts` |
| Overlays | `.rich-mpnl-*`, `table.rich-mp-content-table`, `.panel-container .hd/.bd/.ft`, `.ydlg*`, `#cboxContent`, `#cboxTitle` | **Apenas** cor, borda e sombra | `overlays.ts` |
| Relatórios | `html.sigaa-level1-active.sigaa-l1-report` (`#relatorio-container`, `#relatorio-paisagem-container`, `#relatorio-cabecalho`, `#relatorio-rodape`) | Segue o tema na tela; fundo claro apenas no logo do cabeçalho no modo escuro | `reports.ts` |

**Propriedades proibidas em overlays e painéis dinâmicos do SIGAA:**
Em qualquer seletor contendo `rich-mpnl`, `rich-modalpanel`, `ThemeOfficeSubMenu`, `ydlg`, `panel-container`, `.mask`, `cbox`, `colorbox`, `#dialog`, `#mascara`, `cepIndicator`, `#painel-erros`, `stglpanel`, `panelbar` ou `rich-calendar`, é **proibido** declarar `display`, `visibility`, `position`, `z-index`, `top` ou `left`. Nunca estilizar `.rich-mpnl-mask-div`, `#cboxOverlay` ou `rich-mpnl-shadow`.

## 6. Componentes Nível 3

- **Cards clicáveis:** card inteiro como alvo (`role="link"` ou `<button>`), mudança sutil de `border-color`/`background` sem `translateY`.
- **Botão primário único:** um `.btn-primary` por formulário/bloco; ações secundárias usam `.btn` neutro ou `.btn-ghost`.
- **Identificação de disciplina:** ponto circular de `8px` (`--turma-color` / `--slot-color`) antes do título; nunca usar cor de paleta clara como cor de texto.
- **Estado vazio:** mensagem direta em uma linha explicando o motivo e o próximo passo (ex.: "AVA ainda não sincronizado").

## 7. Padrões proibidos

- Gradientes (`linear-gradient`, `radial-gradient`), `backdrop-filter`, `background-clip: text`, brilhos neon (`box-shadow: 0 0 ...` colorido) e pontos pulsantes (`.pulse-dot`).
- Barras laterais coloridas (`border-left: 2px+` em cards), quadrados coloridos atrás de ícones, `translateY` em hover de cards e `999px`/`9999px` em botões, buscas ou tags.
- Rótulos `.eyebrow` em `uppercase` com `letter-spacing` acima de todo título (`uppercase` permitido só em cabeçalhos de tabela/calendário).
- Cards aninhados (caixa com borda/fundo dentro de outra caixa com borda/fundo) e fileiras de KPIs que repetem os dados da faixa abaixo.
- Emojis (`✨`, `📡`, `📸`, `⚠️`) ou glifos Unicode (`↗`, `→`, `◀`, `▶`, `✓`) no lugar de `ICONS.*` SVG.
- Tons roxos/lavanda (`hue 270°–330°`) e valores hex literais fora de `design-tokens.ts` (salvo popup/recon com comentário espelhando `THEME_TOKENS`).

## 8. Microcopy (pt-BR)

- Sentence case em títulos de seção, abas, rótulos e badges; verbos no infinitivo + objeto nos botões ("Salvar evento", "Capturar tela atual").
- Sem exclamações, slogans, subtítulos óbvios ou jargão técnico em inglês ("Log", "ESC").
- Usar numerais (`3 materiais`, nunca `3 registro(s)`) e reticências tipográficas (`…`) em estados de carregamento.
- Mensagens de erro indicam o que falhou e o próximo passo sem pedir desculpas.

## 9. Movimento

- Transições curtas (`140ms–200ms ease`) limitadas a `background-color`, `border-color`, `color`, `opacity` e `transform` (somente chevrons/spinners funcionais).
- Respeitar `@media (prefers-reduced-motion: reduce)`.

## 10. Referências

- [Impeccable (`pbakaus/impeccable`)](https://github.com/pbakaus/impeccable)
- [Anthropic `frontend-design`](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
- [Vercel Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines)
- [UI Skills (`ibelick/ui-skills`)](https://github.com/ibelick/ui-skills)
- [Taste Skill (`Leonxlnx/taste-skill`)](https://github.com/Leonxlnx/taste-skill)
- *Refactoring UI* (Adam Wathan & Steve Schoger)
- [WCAG 2.2 SC 2.5.8 — Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
