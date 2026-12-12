# SIGAA Modernizado

Extensão de navegador para modernizar progressivamente a interface do SIGAA (JSF/JSP).
Arquitetura completa em [docs/architecture.md](docs/architecture.md).

**Fase atual: 0 — Recon** (mapear telas e fluxos para `captures/`).

## Setup

```powershell
cd extension
npm install
npm run build        # gera extension/.output/chrome-mv3
npm test             # testes do sanitizer/fingerprint
```

Carregar no Chrome/Edge: `chrome://extensions` → *Modo do desenvolvedor* → *Carregar sem compactação* → `extension/.output/chrome-mv3`.
(Para desenvolvimento com reload automático: `npm run dev`.)

## Usando o modo Recon

1. Clique no ícone da extensão → **Abrir Dashboard**.
2. **Escolher pasta** → selecione a raiz deste repositório (ou `captures/`). O modo Recon funciona só no Chrome/Edge; a extensão final também terá build para Firefox (`npm run build:firefox`).
3. Em **Configurações**, adicione seu nome (e outros) nos termos a anonimizar.
4. Faça login no SIGAA e navegue normalmente. Cada tela nova é capturada, sanitizada e gravada; os cliques viram arestas em `captures/flows/`.
5. Telas que mudam sem recarregar (filtros, abas) → popup → **📸 Capturar tela atual**.
6. Mantenha a aba do Dashboard aberta (a fila persiste se fechar; grava quando reabrir).

> Instância alvo: `https://si3.ufc.br/sigaa/*` (definido em `extension/entrypoints/content.ts`). Perfil: discente.

## Estrutura

```
extension/
  entrypoints/   content.ts · background.ts · popup/ · recon/ (dashboard)
  src/recon/     sanitizer · serializer · fingerprint · jsf-events · anonymizer · flow-tracker · writer · idb
  tests/
captures/        corpus gerado (ver captures/README.md)
docs/
```
