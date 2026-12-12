---
name: sigaa-taste-design
description: Regras visuais, de layout e de microcopy do SIGAA Modernizado. Ler junto com DESIGN.md antes de editar estilos, tokens ou templates em extension/src/ e extension/entrypoints/.
---

# SIGAA — Regras de Design e Auditoria Visual

Leia [DESIGN.md](../../../DESIGN.md) antes de criar ou alterar qualquer CSS, token ou template HTML da extensão.

## 1. Regras diretas

1. **Fonte única de tokens:** consuma apenas variáveis declaradas em `extension/src/ui/design-tokens.ts` (`--*` no Shadow DOM Nível 3 e `--sg-*` no Nível 1). Não adicione hex/rgb literais em `extension/src/screens/` ou `extension/src/ui/level1/`.
2. **Contenção máxima de 2 níveis:** canvas (`--bg-app`) → superfície (`--bg-surface`). Itens internos (`.material-row`, `.side-notice`, `.calc-row`, `.timeline-slot`, `.notice-card`, linhas de tabela no Nível 1) usam divisórias de 1px (`--border`), sem caixa própria.
3. **Sem padrões decorativos banidos:** zero gradientes, `backdrop-filter`, brilhos neon, pontos pulsantes, `border-left` espesso em cards, `translateY` em hover de card, ícones dentro de quadrados coloridos ou tons roxos/lavanda.
4. **Raios consistentes:** `--radius-sm` (6px) em botões, inputs, buscas e tags; reserve `9999px`/`--radius-full` para pontos circulares e barras de progresso.
5. **Tipografia funcional:** `Newsreader` só em títulos principais/display; `JetBrains Mono` (`tabular-nums`) só em códigos, horários, notas e contagens; `text-transform: uppercase` restrito a cabeçalhos de tabela/calendário (≤ 2 papéis por tela). Tamanho mínimo de metadados: `--fs-xs` (`0.75rem`).
6. **Ícones e microcopy:** use `ICONS.*` SVG de `design-tokens.ts` no lugar de emojis ou glifos (`↗`, `→`, `◀`, `▶`, `✓`). Textos em português direto, sentence case, sem slogans, subtítulos óbvios nem anglicismos.

## 2. Checagem objetiva antes de concluir

Execute em `extension/` após editar CSS ou templates:

```powershell
$files = Get-ChildItem src,entrypoints -Recurse -Include *.ts,*.html,*.css | Select-Object -ExpandProperty FullName
Select-String -Path $files -Pattern "linear-gradient|radial-gradient|backdrop-filter|background-clip:\s*text|border-left:\s*[2-9]px|translateY\(-|pulse-dot|hub-glow|status-dot"
Select-String -Path $files -Pattern "text-transform:\s*uppercase"
Select-String -Path (Get-ChildItem src\screens -Recurse -Include *.ts | Select-Object -ExpandProperty FullName) -Pattern "#[0-9a-fA-F]{3,8}\b"
```

Critérios de aprovação:
- Primeiro comando: **0 ocorrências**.
- Segundo comando: apenas cabeçalhos de tabela/grade (≤ 2 papéis).
- Terceiro comando: **0 novas ocorrências** em `src/screens/**`.
- Nenhum emoji (`✨`, `📡`, `📸`, `⚠️`) ou seta Unicode (`↗`, `→`, `◀`, `▶`) em UI visível.
