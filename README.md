# ReSIGAA — SIGAA Modernizado (UFC)

Extensão de navegador (Manifest V3 · WXT + TypeScript + Shadow DOM) para modernização visual progressiva e ferramentas de produtividade no SIGAA da UFC (`https://si3.ufc.br/sigaa/*`), preservando integralmente os formulários JSF e o estado de sessão (`javax.faces.ViewState`).

Arquitetura completa em [docs/architecture.md](docs/architecture.md) e especificações do sistema visual em [DESIGN.md](DESIGN.md).

## Camadas de Interface

- **Nível 3 (Shadow DOM isolado):** Reconstrução completa de telas-chave sem remover o DOM original do SIGAA:
  - **Portal do Discente:** agenda diária e semanal integrada, cards de disciplinas com cálculo de carga horária e controle de faltas em horas-aula, mural de avisos e menu categorizado.
  - **Turma Virtual (AVA):** tópicos de aula filtráveis, marcação de progresso local, quadro de avisos, Boletim Analytics com gráfico SVG, simulador de notas com regra da Avaliação Final (UFC), Mapa de Frequências e fallback para **Modo Formulário Nível 1** em subpáginas editáveis.
  - **Progresso no Curso:** fluxograma interativo por períodos com grafo de pré/correquisitos, sincronização da Estrutura Curricular e planejador semestral local.
  - **Login, Menu Principal e Aviso Pós-Login:** interfaces focadas nos temas escuro e claro (WCAG AA).
- **Nível 1 (Camada Universal):** Folha de estilos escopada (`html.sigaa-level1-active`) aplicada automaticamente a telas legadas, formulários, tabelas, modais RichFaces/YUI e relatórios de impressão (`#relatorio-container`), mantendo a impressão original do sistema (`@media print`).
- **Pílula Flutuante (`#sigaa-control-pill`):** Alternância rápida entre tema claro/escuro e entre a interface modernizada e o SIGAA original (`Ver Original`).

## Ferramentas de Produtividade (QoL)

- **Tradutor de códigos de horário:** Decodifica códigos UFC (`35M12`, `24T34`, `6N12`, `246M34`) diretamente em tabelas Nível 1 (tooltips `<abbr>`), na busca `⌘K` e em campos de filtro por horário.
- **Busca `⌘K` com sinônimos de calouros e Guia Acadêmico:** Mapeia termos naturais (*atestado*, *declaração de vínculo*, *IRA*, *faltas*, *trancar*, *histórico*) e disponibiliza um modal discreto com regras de aprovação/AF, limite de 25% de faltas em horas-aula e tradutor interativo.
- **Cardápio do RU Multi-Campus:** Consulta somente leitura ao cardápio oficial do Restaurante Universitário (`ufc2012.ufc.br`) com seletor para Fortaleza, Sobral, Quixadá, Russas e Crateús.

## Setup e Desenvolvimento

```powershell
cd extension
npm install
npm run compile      # checagem de tipos (tsc --noEmit)
npm test             # suíte automatizada (Vitest + Happy-DOM)
npm run build        # gera o bundle MV3 em extension/.output/chrome-mv3
```

Para build Firefox: `npm run build:firefox`. Para desenvolvimento com reload automático: `npm run dev`.

### Carregar / Recarregar no Chrome ou Edge

1. Abra `chrome://extensions` (ou `edge://extensions`) e ative o **Modo do desenvolvedor**.
2. Clique em **Carregar sem compactação** e selecione `extension/.output/chrome-mv3`.
3. Após novos builds (`npm run build`), clique no ícone de **Recarregar** no cartão da extensão.

## Estrutura

```text
extension/
  entrypoints/   content.ts · background.ts · popup/ · recon/ (dashboard)
  src/core/      detector · jsf-bridge · course-meta · ru-cardapio · schedule-decoder · freshman-guide
  src/recon/     sanitizer · serializer · fingerprint · jsf-events · anonymizer · flow-tracker · writer · idb
  src/screens/   portal-discente · ava · progresso-curso · login · menu-principal · aviso-logon · progresso
  src/ui/        design-tokens · global-theme · orchestrator · level1/
  tests/         recon · level1 · qol · progresso-curso · screens
captures/        README do corpus local do modo Recon (capturas locais são ignoradas no Git)
docs/            documentação de arquitetura
```
