# Design System — SIGAA Modernizado

Sistema visual compartilhado entre as telas Shadow DOM (Nível 3), a camada universal de primitivos JSF (Nível 1), a pílula de controle, o popup e o dashboard Recon.

## 1. Princípios

1. **Clareza acadêmica acima de ornamento:** 95%+ de neutros monocromáticos foscos (`#0a0a0b` / `#121214` / `#f4f4f5` no escuro, `#f8f8f7` / `#ffffff` / `#18181b` no claro), sem tons azulados, ardósia ou roxos; acento primário invertido monocromático (`#f4f4f5` sobre `#0a0a0b` no escuro; `#18181b` sobre `#ffffff` no claro) para ação principal, indicador ativo e foco, mantendo cores de alerta estritamente contidas (`danger`, `warning`, `success`).
2. **Hierarquia por tipo, peso e divisória:** usar espaçamento e linhas de 1px (`--border` / `--border-subtle`) antes de criar novas caixas; cards estáticos usam `1px solid var(--border-subtle)` sem `box-shadow`, reservando sombras apenas para modais, popovers e dropdowns.
3. **Sem efeito de modelo pronto:** zero brilhos, barras laterais grossas, cards aninhados ou texto de marketing.
4. **Paridade entre temas e acessibilidade:** ambos os temas (`dark` padrão e `light`) mantêm contraste WCAG AA (≥ 4,5:1 para texto e ≥ 3,0:1 para bordas de campo e foco). A pílula `#sigaa-control-pill` (`--bg-surface`, `1px solid --border`, indicador neutro `#71717a`) oferece alternância rápida de tema (Nível 1 e Nível 3) e botão neutro `Ver Original` / `Ativar UI Moderna`, com folga inferior mínima de `64px` nos containers principais. O orquestrador garante `<meta name="viewport" content="width=device-width, initial-scale=1">` via `ensureViewportMeta()` quando a UI moderna está ativa.
5. **Segurança JSF absoluta:** o DOM original e seus formulários `javax.faces.ViewState` permanecem intactos; impressão usa o CSS original do SIGAA.

## 2. Tokens (`extension/src/ui/design-tokens.ts`)

Fonte única exportada por `THEME_TOKENS` e `SCALE_TOKENS`.
- **Nível 3 (Shadow DOM):** injetados em `:host` sem prefixo (`--bg-app`, `--accent`...) e com `:host([data-theme="light"])`.
- **Nível 1 (DOM global do SIGAA):** injetados em `html.sigaa-level1-active` com prefixo `--sg-` (`--sg-bg-app`, `--sg-accent`...) e `[data-sigaa-theme="light"]`, evitando colisão com o CSS legado.

| Token | Dark (padrão) | Light | Uso |
|---|---|---|---|
| `bg-app` / `bg-surface-lowest` | `#0a0a0b` | `#f8f8f7` | Canvas da página |
| `bg-surface-low` | `#0e0e10` | `#f1f1ef` | Faixas secundárias, cabeçalhos de modal/menu |
| `bg-surface` / `bg-glass` | `#121214` | `#ffffff` | Superfície principal (`#conteudo`, cards) |
| `bg-elevated` | `#18181b` | `#ffffff` | Botões neutros, menus flutuantes, hover de cards |
| `bg-hover` | `#1f1f23` | `#ededeb` | Hover em linhas de tabela e itens de menu |
| `bg-field` | `#0e0e10` | `#ffffff` | Fundo de `input`, `select` e `textarea` |
| `border` / `border-subtle` | `#242427` | `#e4e4e7` | Divisórias internas, borda de superfície e seções |
| `border-strong` | `#3f3f46` | `#d4d4d8` | Destaque de card ativo ou foco |
| `border-field` | `#6b6b73` | `#71717a` | Borda de campos de formulário e botões (≥ 3:1) |
| `text-primary` | `#f4f4f5` | `#18181b` | Títulos, texto principal e células |
| `text-secondary` | `#a1a1aa` | `#52525b` | Rótulos de formulário e descrições |
| `text-muted` | `#8e8e98` | `#63636e` | Metadados, placeholders, legendas e rodapé (≥ 4,5:1) |
| `text-subtle` | `#71717a` | `#71717a` | Indicadores neutros sutis e detalhes de baixo peso |
| `accent` | `#f4f4f5` | `#18181b` | Botão primário e aba ativa (monocromático invertido) |
| `accent-hover` | `#e4e4e7` | `#27272a` | Hover do botão primário |
| `on-accent` | `#0a0a0b` | `#ffffff` | Texto sobre `accent` |
| `accent-soft` | `rgba(244, 244, 245, 0.08)` | `rgba(24, 24, 27, 0.06)` | Seleção e paginação ativa |
| `focus-ring` | `#a1a1aa` | `#52525b` | Anel de foco acessível (≥ 3:1) |
| `link` / `link-hover` | `#e4e4e7` / `#ffffff` | `#18181b` / `#3f3f46` | Links de texto |
| `secondary` / `success` | `#71c29a` | `#166534` | Estado positivo / regular (alerta contido) |
| `info` / `info-soft` | `#60a5fa` / `rgba(96, 165, 250, 0.14)` | `#2563eb` / `rgba(37, 99, 235, 0.10)` | Estado acadêmico "Em curso" no fluxograma curricular |
| `warning` | `#d9a45b` | `#a16207` | Avisos e alerta de limite (alerta contido) |
| `danger` / `tertiary` | `#e56b6f` | `#b9383c` | Erros de validação e zona crítica (alerta contido) |
| `danger-container` | `rgba(229, 107, 111, 0.14)` | `rgba(185, 56, 60, 0.10)` | Fundo de lista de erros |
| `dept-{ck,cb,cd,eng,outros}` *(depreciado)* | Tons monocromáticos zinc/stone | Tons neutros escuros zinc/stone | Mantidos apenas por compatibilidade interna junto à `COURSE_PALETTE`; não usar badges, bolinhas ou filtros por departamento (Matemática/Física/Computação) na grade de disciplinas ou na agenda |
| `shadow-sm` / `shadow-md` | `0 1px 2px rgba(0, 0, 0, 0.4)` / `0 12px 32px rgba(0, 0, 0, 0.65)` | `0 1px 2px rgba(24, 24, 27, 0.06)` / `0 10px 28px rgba(24, 24, 27, 0.10)` | Exclusivo para modais, popovers, dropdowns e pílula flutuante |

## 3. Escalas (`SCALE_TOKENS`)

- **Espaçamento (grade 4/8px):** `--s-1` (4px), `--s-2` (8px), `--s-3` (12px), `--s-4` (16px), `--s-5` (20px), `--s-6` (24px), `--s-8` (32px), `--s-10` (40px), `--s-12` (48px).
- **Raios:** `--radius-xs` (4px), `--radius-sm` (6px — padrão para botões, campos, tags e caixas de busca), `--radius-md` (10px — `#conteudo` e cards principais), `--radius-lg` (12px — cards de destaque e modais), `--radius-full` (9999px — exclusivo para pontos de status circulares, badges de avatar e barras de progresso).
- **Tipografia:**
  - `--font-sans`: `Inter`, `IBM Plex Sans` (UI, formulários, rótulos, botões, cabeçalhos de tabela).
  - `--font-display`: `Inter`, `IBM Plex Sans` com `letter-spacing: -0.02em` em títulos principais.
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

- **Header único sem sidebar fixa:** barra superior em linha única com brasão UFC, busca `⌘K`, `Menu`, `Mapa do Campus`, sino de avisos, alternador de tema e seletor do usuário abrindo popover limpo com dados discentes e atalhos pessoais.
- **Cards clicáveis:** card inteiro como alvo (`role="link"` ou `<button>`), mudança sutil de `border-color`/`background` sem `translateY`.
- **Botão primário único:** um `.btn-primary` por formulário/bloco; ações secundárias usam `.btn` neutro ou `.btn-ghost`.
- **Identificação de disciplina:** títulos limpos na agenda e nos cards de disciplinas, sem bolinhas coloridas, códigos na frente ou badges/filtros de departamento; nunca usar cor de paleta clara como cor de texto.
- **Estado vazio:** em listas ou telas vazias, usar mensagem direta em uma linha (ex.: `"Nenhum aviso favoritado"`). Blocos opcionais dentro de cards (como atualização/último material do AVA) devem ser **omitidos** quando não houver dados, em vez de exibir texto de estado vazio.
- **Banner global de mensagens do SIGAA:** banner monocromático dispensável posicionado logo abaixo do header, com borda e ícone semântico contido (`danger`, `warning`, `success` ou neutro), sem auto-fechar e com trava de dispensa em `sessionStorage`.
- **Indicador de avisos no header:** contador numérico compacto (limitado a `9+`) no canto do sino quando houver novos comunicados, zerado ao abrir o popover de avisos.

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
