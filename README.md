# PSA · Mapas interativos dos territórios

Mapas interativos da página **Territórios** do site do [Projeto Saúde e Alegria](https://saudeealegria.org.br),
feitos com [MapLibre GL JS](https://maplibre.org) e mapa base do [OpenFreeMap](https://openfreemap.org)
(gratuito, sem chave de API e sem limite de visualizações).

## Mapas

| Mapa | Pasta | Prévia |
|---|---|---|
| UBS da Floresta | [`mapas/ubs-da-floresta`](mapas/ubs-da-floresta) | [abrir](https://walterowisk.github.io/psa-mapas-interativos-territorios/mapas/ubs-da-floresta/) |

## Estrutura

```
base/
  psa-mapa.css      visual comum a todos os mapas (cores e fontes do PSA)
  psa-mapa.js       motor: lê o CSV, desenha pinos, filtros, lista e balões
mapas/<nome-do-mapa>/
  dados.csv               pontos do mapa (fonte oficial)
  widget-elementor.html   trecho para colar num widget HTML do Elementor
  index.html              prévia (GitHub Pages)
  NOTAS.md                origem dos dados, histórico e pendências
```

## Como colocar um mapa no site

Copie todo o conteúdo do `widget-elementor.html` do mapa e cole num widget **HTML** do Elementor.

O widget carrega o código **e os pontos** deste repositório pelo [jsDelivr](https://www.jsdelivr.com),
fixados numa versão (ex.: `@v0.1.0`). Nada precisa ser enviado ao WordPress.

## Como atualizar um mapa

Este repositório é a única fonte dos dados. Para incluir, mudar ou remover pontos:

1. Os pontos são alterados em `mapas/<nome>/dados.csv` e enviados ao repositório (commit).
2. Crie uma release com a nova versão: *Releases → Draft a new release → tag* `vX.Y.Z` *(alvo: main) → Publish*.
3. No widget do Elementor, troque a versão antiga pela nova (*Localizar e substituir*, todas as ocorrências) e salve.

Mudanças no repositório só aparecem no site depois do passo 3: o que está publicado nunca muda sozinho.

### Formato do CSV

| Coluna | Obrigatória | Uso |
|---|---|---|
| `nome` | sim | título do balão e da lista |
| `latitude`, `longitude` | sim | graus decimais (ponto ou vírgula decimal) |
| `regiao` | recomendada | cor do pino e filtro |
| `texto` | não | parágrafo no balão |
| `foto` | não | endereço de uma imagem (Biblioteca de Mídia) |
| `link` | não | botão "Saiba mais" |
| *qualquer outra* | não | aparece no balão; o cabeçalho vira o rótulo (ex.: `Município`, `Inaugurada em`) |

## Opções do widget

Atributos do `<div class="psa-mapa">`:

| Atributo | Exemplo | Efeito |
|---|---|---|
| `data-csv` | endereço jsDelivr do `dados.csv` | de onde vêm os pontos |
| `data-csv-reserva` | outro endereço de CSV | opcional, usado se o principal falhar |
| `data-cores` | `{"Marajó":"#471F27"}` | cor fixa por região |
| `data-icone` | `cruz` ou `ponto` | símbolo dentro do pino |

## Versões

Cada versão publicada no site recebe uma tag (`v0.1.0`, `v0.2.0`…). O histórico de cada mapa fica
no `NOTAS.md` da pasta dele.

---
Desenvolvimento: [walterweb.dev](https://walterweb.dev)
