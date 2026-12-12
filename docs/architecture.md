# Arquitetura — SIGAA Modernizado (Browser Extension)

## 1. Princípios

| Princípio | Consequência prática |
|---|---|
| **O DOM original é a fonte da verdade** | Nunca forjamos `POST` manualmente (pelo menos no início). Toda ação = `element.click()` / `form.submit()` no elemento original → o `jsfcljs` e o `ViewState` continuam sob controle do próprio JSF. |
| **Identificação por estrutura, não por URL/ID** | Cada tela tem um *fingerprint* (título/breadcrumb, nomes de forms, cabeçalhos de tabela, textos-âncora). |
| **Seletores semânticos** | Classes (`listagem`, `formulario`, `subFormulario`...), textos de `<th>`/`<label>`, posição relativa. IDs `j_id_jsp_*` só são usados *em runtime*, lidos do DOM atual, nunca hardcoded. |
| **Evolução incremental por tela** | Cada tela evolui independentemente: Nível 0 (original) → 1 (CSS) → 2 (widgets) → 3 (substituição total). |
| **Capturas = fixtures de teste** | O corpus capturado no modo Recon vira a base de testes automatizados dos parsers. |

## 2. Visão em camadas

```mermaid
flowchart TD
    subgraph Page["Página SIGAA (aba)"]
        DOM["DOM original JSF"]
    end

    subgraph CS["Content Script"]
        DET["Screen Detector<br/>(fingerprints)"]
        OBS["DOM Observer<br/>(load + A4J/MutationObserver)"]
        PAR["Parsers por tela<br/>DOM → modelo tipado"]
        BR["JSF Bridge<br/>(fila de ações, mutex, click/submit)"]
        UI["UI Layer<br/>N1 CSS · N2 widgets · N3 Shadow DOM"]
        REC["Recon Mode<br/>sanitizer + flow tracker"]
    end

    subgraph EXT["Extensão"]
        BG["Service Worker<br/>(estado, mensagens)"]
        DASH["Recon Dashboard<br/>(página da extensão)"]
        POP["Popup<br/>(toggles)"]
    end

    FS[("Repositório local<br/>captures/")]

    DOM --> OBS --> DET
    DET --> PAR --> UI
    UI -- "intenção do usuário" --> BR -- "click() no elemento original" --> DOM
    DET --> REC --> BG --> DASH -- "File System Access API" --> FS
    POP --> BG
```

### Componentes do runtime
1. **Screen Detector** — registro de telas `{ id, fingerprint(doc): score }`. Escolhe a de maior score; tela desconhecida → `unknown` (e o Recon gera um fingerprint provisório).
2. **DOM Observer** — dispara detecção no load e em atualizações parciais (RichFaces/A4J re-renderizam trechos sem recarregar a página).
3. **Parsers** — funções puras `parse(doc) → Model` por tela. Testáveis offline com `happy-dom` contra as capturas.
4. **JSF Bridge** — API do tipo `bridge.trigger(ref)` onde `ref` é um descritor semântico (“link com texto *Ver Notas* na linha cujo código = X”). Resolve no DOM atual e clica. Fila serial + bloqueio contra duplo-submit + detecção de expiração de sessão.
5. **UI Layer** — Nível 3 monta a nova interface dentro de um **Shadow DOM** (isolamento de CSS) e esconde o conteúdo original (`display: none` via `html.sigaa-level3-active`, **não** removido), mantendo forms e `ViewState` intactos. Telas não mapeadas em Nível 3 (`generic` e `relatorio`) recebem a camada universal de **Nível 1**.

### Nível 1 — Camada universal de primitivos (`src/ui/level1/`)

- **Escopo e tokens:** Todas as regras são prefixadas por `html.sigaa-level1-active` (com `.sigaa-l1-report` em relatórios) e consomem variáveis `--sg-*` geradas a partir de `THEME_TOKENS` e `SCALE_TOKENS` em `src/ui/design-tokens.ts` (tema `dark` padrão; `light` via `data-sigaa-theme="light"`).
- **Isolamento de impressão:** Os módulos de estilo (`base`, `chrome`, `navigation`, `forms`, `tables`, `feedback`, `overlays`, `reports`) são envolvidos em `@media screen` pelo `level1/index.ts` e compostos em `global-theme.ts` junto ao cloak de pré-carregamento. Em `@media print`, apenas `#sigaa-control-pill` é ocultado, preservando a formatação de impressão original do SIGAA.
- **Propriedades proibidas em elementos dinâmicos JSF:** Modais, menus suspensos, máscaras e painéis retráteis do RichFaces/YUI/Colorbox (`rich-mpnl`, `ThemeOfficeSubMenu`, `ydlg`, `panel-container`, `.mask`, `colorbox`, `#dialog`, `#mascara`, `#painel-erros`, `stglpanel`, `panelbar`, `rich-calendar`) recebem apenas regras de cor, borda e sombra — nunca `display`, `visibility`, `position`, `z-index`, `top` ou `left` — para não interferir na abertura/fechamento controlado pelos scripts da página.

> [!NOTE]
> Cliques disparados pelo content script (mundo isolado) ainda executam os handlers `onclick` inline da página, então `jsfcljs` funciona sem precisar injetar script no *main world*. Se alguma tela exigir acesso a variáveis JS da página, usamos um script `world: "MAIN"` pontual.

## 3. Modo Recon (primeiro entregável)

### Fluxo de captura
```mermaid
sequenceDiagram
    participant U as Você
    participant CS as Content Script (Recon)
    participant BG as Service Worker
    participant D as Recon Dashboard
    participant R as Repo (captures/)

    U->>CS: navega normalmente (Recon ON)
    U->>CS: clica em link/botão
    CS->>BG: registra "ação" (texto, tipo, form, chave jsfcljs) antes da navegação
    Note over CS: nova página carrega (POST)
    CS->>CS: clona DOM → sanitiza → fingerprint provisório
    CS->>BG: snapshot + meta + aresta (telaAnterior --ação--> telaAtual)
    BG->>D: entrega
    D->>R: grava .html / .meta.json / flows.jsonl
```

### Pipeline do Sanitizer (clone do documento, nunca o original)

| Etapa | Ação |
|---|---|
| Remover lixo | `<script>`, `<style>`, `<link>`, `<noscript>`, comentários, `<iframe>`, imagens (mantém `alt`), atributos `style`, `width/height/bgcolor/align` etc. |
| `ViewState` | `value` → `"[VIEWSTATE len=48213]"`. Demais hidden inputs: mantém `name`, trunca `value` > 64 chars. |
| Eventos JSF | Mantém `onclick`, mas também extrai para atributos legíveis: `jsfcljs(form,{'k':'v'},'')` → `data-jsf-form="..."` `data-jsf-params='{"k":"v"}'`. Mesma lógica para `A4J.AJAX.Submit` (`data-a4j-*`). |
| IDs voláteis | Mantidos (necessários para entender a relação `onclick` ↔ form), marcados com `data-volatile` quando casam `j_id`. |
| Tabelas longas | Mantém cabeçalho + primeiras N linhas (configurável) + `<!-- +137 linhas omitidas -->`. |
| **Anonimização** | CPF, e-mail, telefone, matrícula, seu nome (lista configurável) → `[CPF]`, `[NOME]`… — importante porque isso vai para o repositório. |
| Normalização | Colapsa whitespace, formata (pretty-print) para diffs legíveis. |

### Metadados por captura (`.meta.json`)
`url`, `title`, breadcrumb/título detectado, fingerprint provisório (forms + nomes, `<th>`s, legendas), tamanho original vs. limpo, ação que levou até aqui, presença de A4J, timestamp, versão do sanitizer.

### Gravação no repositório
- **Principal:** *File System Access API* no Recon Dashboard — você escolhe uma vez a pasta `captures/` do repo; o handle fica persistido em IndexedDB e os arquivos são escritos direto.
- **Fallback:** export em `.zip` via `chrome.downloads`.

## 4. Estrutura do repositório

```
SIGAA/
├─ extension/                  # WXT (MV3, Chrome + Firefox) + TypeScript
│  ├─ entrypoints/
│  │  ├─ content.ts            # bootstrap: observer → detector → recon/ui
│  │  ├─ background.ts
│  │  ├─ popup/
│  │  └─ recon/                # Recon Dashboard (escrita em disco)
│  └─ src/
│     ├─ core/                 # detector, observer, jsf-bridge, session
│     ├─ recon/                # sanitizer, jsf-event-extractor, flow-tracker, anonymizer
│     ├─ screens/<tela>/       # fingerprint.ts · parser.ts · ui/ (por tela)
│     └─ ui/                   # design system, tema CSS global (Nível 1)
├─ captures/                   # corpus gerado pelo Recon
│  ├─ screens/<slug>/<timestamp>.html
│  ├─ screens/<slug>/<timestamp>.meta.json
│  ├─ flows/<sessao>.jsonl     # arestas de navegação
│  └─ INDEX.md                 # gerado: telas conhecidas + grafo Mermaid
├─ tests/                      # vitest + happy-dom: parsers × capturas
└─ docs/
```

## 5. Roadmap

| Fase | Entrega | Critério de pronto |
|---|---|---|
| **0 — Recon** | Sanitizer, flow tracker, dashboard, export | Capturas legíveis (< ~5% do tamanho original) das telas principais |
| **1 — Catálogo** | Fingerprints oficiais + `INDEX.md` + grafo de fluxos | Toda tela capturada é detectada com id estável |
| **2 — Nível 1** | Tema CSS global (tipografia, tabelas, forms, responsivo) | Zero mudança funcional |
| **3 — Parsers + Bridge** | Parsers testados para telas-chave; JSF Bridge com fila | Testes verdes contra fixtures |
| **4 — Nível 2** | Widgets (ex.: resumo de notas, calendário, filtros em tabelas) | Injetados sem quebrar a tela |
| **5 — Nível 3** | Telas substituídas em Shadow DOM, DOM original oculto | Navegação completa sem ver o SIGAA original |

## 6. Riscos

| Risco | Mitigação |
|---|---|
| Duplo-submit / ações concorrentes dessincronizando `ViewState` | Fila serial na Bridge; bloquear UI até nova página/A4J concluir |
| Expiração de sessão | Detectar tela de login/“sessão expirada” como uma *screen* própria |
| Mudanças de layout pelo servidor | Fingerprints com score + testes contra capturas novas (regressão) |
| Vazamento de dados pessoais no repo | Anonimizador obrigatório + revisão antes de commit; `captures/raw/` no `.gitignore` se algum dia guardarmos bruto |
| Diferenças entre instâncias do SIGAA (cada universidade customiza) | Detector e parsers parametrizáveis por instância |
