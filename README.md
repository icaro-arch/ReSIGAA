# ReSIGAA

Extensão de navegador para deixar o **SIGAA da UFC** (`si3.ufc.br/sigaa`) mais limpo, legível e prático no dia a dia — com modo escuro e claro, atalhos pensados para estudantes e sem quebrar o funcionamento original do sistema.

> Projeto independente feito por estudante, sem vínculo oficial com a UFC. Tudo roda localmente no seu navegador, sem coleta de dados e sem alterar a forma como o SIGAA envia seus formulários.

---

## O que muda na prática

- **Portal do Discente mais limpo:** agenda do dia, grade semanal com exportação em `.ics` (para Google Calendar ou Apple Calendar), cards de disciplinas com controle de faltas e integração com a frequência do AVA.
- **Busca rápida (`Ctrl+K` / `⌘K`):** encontre documentos, telas e ações sem caçar em menus antigos. Também reconhece termos comuns de quem acabou de entrar (*atestado*, *histórico*, *declaração de vínculo*, *IRA*, *trancar*) e traduz códigos de horário da UFC (`35M12`, `24T34`, `6N12`).
- **Cardápio do RU e Avisos do Portal:** cardápio do Restaurante Universitário (Fortaleza, Sobral, Quixadá, Russas e Crateús) integrado à agenda e sino de avisos no topo com contador de novos comunicados e favoritos salvos localmente.
- **Turma Virtual (AVA) reorganizada:** tópicos filtráveis com marcação de revisão, telas dedicadas para Tarefas, Avaliações, Notícias, Plano de Curso, Participantes e Frequência, além de calculadora de notas com a regra oficial de Avaliação Final (AF) da UFC.
- **Progresso no Curso em fluxograma:** grade interativa por período, destaque de pré-requisitos e equivalências, simulador de reprovação em cascata e planejador semestral.
- **Mapa do Campus (Pici):** consulta rápida a blocos, salas, bibliotecas e RU clicando direto na sala da disciplina ou pelo botão no topo.
- **Telas legadas + escape instantâneo:** formulários, tabelas e telas internas seguem o mesmo tema (preservando a impressão original do SIGAA). Se precisar ver a página exatamente como ela é, basta clicar em **Ver Original** na pílula no canto da tela.
- **Backup local:** exporte ou importe em JSON seus eventos da agenda, faltas marcadas, tópicos revisados e avisos favoritados pelo menu do usuário.

---

## Como instalar

Você vai precisar de **Node.js 18+** instalado.

```bash
git clone https://github.com/icaro-arch/ReSIGAA.git
cd ReSIGAA/extension
npm install
npm run build
```

### Chrome, Edge, Brave ou Opera

1. Acesse `chrome://extensions` (ou `edge://extensions`).
2. Ative o **Modo do desenvolvedor** no canto superior direito.
3. Clique em **Carregar sem compactação** e selecione a pasta `extension/.output/chrome-mv3`.

Sempre que atualizar o repositório, rode `npm run build` novamente e clique em **Recarregar** no cartão da extensão.

### Firefox

```bash
npm run build:firefox
```

1. Acesse `about:debugging#/runtime/this-firefox`.
2. Clique em **Carregar extensão temporária** e selecione o arquivo `extension/.output/firefox-mv2/manifest.json`.

---

## Privacidade e como funciona

- **Sem servidores externos e sem telemetria:** suas anotações, eventos, faltas e preferências ficam apenas no armazenamento local do navegador.
- **Sessão e formulários intactos:** a extensão não remove formulários nem forja requisições no SIGAA — os cliques na nova interface acionam os elementos nativos da página, preservando o `javax.faces.ViewState` e a sessão original.
- **Consultas públicas somente-leitura:** a extensão acessa apenas o cardápio público do RU (`ufc2012.ufc.br`) e a página pública de notícias do portal (`si3.ufc.br/admin/public`), sempre sem enviar cookies da sua sessão.

---

## Desenvolvimento

A extensão é feita em **TypeScript** com [WXT](https://wxt.dev/) (Manifest V3 para Chromium / Manifest V2 para Firefox), Shadow DOM para as telas reconstruídas e testes com **Vitest + Happy-DOM**.

```bash
cd extension
npm run dev          # desenvolvimento com recarregamento automático (Chrome)
npm run dev:firefox  # desenvolvimento no Firefox
npm run compile      # checagem de tipos (tsc --noEmit)
npm test             # suíte de testes automatizados
npm run build        # build de produção (Chrome)
npm run zip          # empacota o .zip pronto para distribuição
```

### Estrutura do repositório

```text
ReSIGAA/
├── extension/
│   ├── entrypoints/   # content script, service worker, popup e dashboard
│   ├── public/        # ícones e assets estáticos
│   ├── src/
│   │   ├── core/      # detecção de telas, ponte JSF, RU, notícias, mapa, .ics
│   │   ├── screens/   # telas modernizadas (Portal, AVA, Progresso, Login...)
│   │   ├── ui/        # tokens visuais, orquestrador e tema global (Nível 1)
│   │   └── recon/     # utilitário opcional de inspeção de telas (Modo Desenvolvedor)
│   └── tests/         # testes unitários e de integração
├── docs/              # documentação técnica da arquitetura
└── DESIGN.md          # guia visual e tokens do projeto
```

Para detalhes técnicos sobre a arquitetura das camadas (Nível 1 / Nível 3) e a ponte com o JSF, consulte [docs/architecture.md](docs/architecture.md) e [DESIGN.md](DESIGN.md).

---

## Licença

Distribuído sob a licença MIT. Veja [LICENSE](LICENSE) para mais detalhes.
