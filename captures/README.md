# Corpus de capturas do SIGAA (gerado pelo modo Recon)

> [!CAUTION]
> Revise antes de commitar: a anonimização é automática (CPF, e-mail, telefone, CEP, matrícula, termos configurados), mas **não é infalível**.

## Estrutura

```
captures/
├─ index.jsonl                         # 1 linha por captura (id, screen, title, path, url…)
├─ screens/<slug>/<id>.html            # DOM sanitizado e formatado
├─ screens/<slug>/<id>.meta.json       # fingerprint, estatísticas, ação de origem
└─ flows/<sessao>.jsonl                # arestas: tela A —[ação]→ tela B
```

## Convenções do HTML sanitizado

| Marcador | Significado |
|---|---|
| `value="[VIEWSTATE len=N]"` | `javax.faces.ViewState` removido (N = tamanho original) |
| `data-jsf-form`, `data-jsf-params` | Extraído de `jsfcljs(form, {params}, target)` no `onclick` |
| `data-a4j-form`, `data-a4j-params` | Extraído de `A4J.AJAX.Submit(...)` (requisição AJAX parcial) |
| `data-submit` | Outro mecanismo de submit detectado (`oamSubmitForm`, `form.submit`) |
| `data-img="arquivo.gif"` | Nome do ícone original (ícones do SIGAA carregam significado) |
| `<!-- +N linhas omitidas -->` | Tabela/select repetitivo truncado |
| `[NOME]`, `[CPF]`, `[MATRICULA]`… | Dado pessoal anonimizado |
| `j_id…` em ids/names | **Volátil** — nunca usar como seletor fixo |

`kind` na meta: `load` (página nova via POST/GET), `ajax` (atualização parcial A4J após clique), `manual` (botão "Capturar").
