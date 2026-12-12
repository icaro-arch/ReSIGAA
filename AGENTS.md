# Guia do Repositório — SIGAA Modernizado

Extensão de navegador Manifest V3 (WXT + TypeScript `strict` + Shadow DOM) que moderniza progressivamente a interface JSF/JSP do SIGAA (UFC) sem quebrar o estado de sessão (`javax.faces.ViewState`).

## 1. Regra de Busca e Contexto (Leia Primeiro)

- **Nunca** execute buscas globais de texto/código dentro de `captures/` (`captures/screens/` e `captures/flows/` contêm ~129 mil linhas de fixtures HTML/JSON e já estão excluídas no `.ignore`).
- Pesquise símbolos e estilos apenas em `extension/src/`, `extension/entrypoints/` e `extension/tests/`.
- Só abra arquivos em `captures/screens/<slug>/` por caminho exato quando precisar inspecionar o DOM de uma tela específica para ajustar `detector.ts` ou algum `parser.ts`.

## 2. Mapa de Arquitetura (`extension/`)

- `entrypoints/`
  - `content.ts`: bootstrap no SIGAA (`MutationObserver` + detecção + montagem da UI / Recon).
  - `background.ts`: Service Worker MV3.
  - `popup/` e `recon/`: popup de controle e dashboard do modo Recon (File System Access API).
- `src/core/`
  - `detector.ts`: identifica telas (`ScreenId` e nível `1 | 3`) por estrutura semântica do DOM.
  - `jsf-bridge.ts`: fila serial/lock e cliques nativos no DOM oculto preservando `jsfcljs` e `A4J.AJAX.Submit`.
  - `course-meta.ts`: inferência de área/cores, carga horária, snapshots locais do AVA e eventos customizados.
  - `ru-cardapio.ts`: busca, cache e parser do cardápio do RU UFC.
- `src/recon/`: captura, `sanitizer.ts`, `anonymizer.ts`, `fingerprint.ts`, `flow-tracker.ts`, `writer.ts`.
- `src/ui/`: `orchestrator.ts` (Shadow DOM Nível 3 + pílula flutuante), `design-tokens.ts` (`THEME_TOKENS`, `SCALE_TOKENS`, `SHADOW_BASE_CSS`, `ICONS`, `COURSE_PALETTE`, `escHtml`), `global-theme.ts` (cloak Nível 3 + composição do Nível 1), `level1/` (`tokens`, `base`, `chrome`, `navigation`, `forms`, `tables`, `feedback`, `overlays`, `reports`, `index` — camada universal Nível 1).
- `src/screens/`:
  - `portal-discente/`: `parser.ts` + `ui/` (`index.ts`, `template.ts`, `styles.ts`, `timetable.ts`, `timeline.ts`, `ru-view.ts`, `agenda-modal.ts`, `menu-controls.ts`).
  - `ava/`: `parser.ts` + `ui/` (`index.ts`, `views.ts`, `styles.ts`, `boletim-analytics.ts`).
  - `progresso-curso/`: `types.ts`, `prereq-engine.ts`, `parser.ts`, `curriculum-cache.ts`, `ui/` (`index.ts`, `styles.ts`, `flowchart-view.ts`, `planner-view.ts`).
  - `login/ui.ts`, `menu-principal/ui.ts`, `aviso-logon/ui.ts`, `progresso/ui.ts`.
- `tests/`: `recon.test.ts`, `screens.test.ts`, `level1.test.ts` e `progresso-curso.test.ts` (Vitest + Happy-DOM testando parsers, Shadow DOM, bridges, camada Nível 1 e contraste).

## 3. Invariantes Obrigatórios

1. **DOM original intacto:** Em telas Nível 3, apenas oculte o conteúdo original via CSS (`sigaa-level3-active`), nunca remova formulários ou inputs `ViewState`.
2. **Sem IDs voláteis:** Nunca hardcode IDs `j_id_jsp_*` em seletores; use `id` estáveis, classes ou textos de `<th>`/`<label>`.
3. **Escaping obrigatório:** Todo texto extraído do DOM do SIGAA deve passar por `escHtml()` (`@/src/ui/design-tokens`) antes de ir para `innerHTML` no Shadow DOM.
4. **Detalhe completo da arquitetura:** Consulte `docs/architecture.md` quando alterar o pipeline do Recon ou contratos entre camadas.
5. **Padrão visual (UI/CSS):** Consulte `DESIGN.md` e aplique as skills `.agents/skills/sigaa-taste-design` e `.agents/skills/sigaa-uiux-audit` ao alterar qualquer estilo, token ou layout em `extension/src/`.

## 4. Verificação (executar em `extension/`)

- `npm run compile` — checagem de tipos (`tsc --noEmit`)
- `npm test` — suíte automatizada (`vitest run`)
- `npm run build` — bundle completo MV3 (`wxt build`)
