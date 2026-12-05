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
  dados.csv               pontos do mapa (cópia versionada)
  widget-elementor.html   trecho para colar num widget HTML do Elementor
  index.html              prévia (GitHub Pages)
  NOTAS.md                origem dos dados, histórico e pendências
```

## Como colocar um mapa no site

1. Envie o `dados.csv` do mapa para a Biblioteca de Mídia do WordPress.
2. Abra o `widget-elementor.html` do mapa, ajuste o `data-csv` com o endereço do arquivo enviado.
3. Cole todo o conteúdo num widget **HTML** do Elementor.

O widget carrega o código deste repositório pelo [jsDelivr](https://www.jsdelivr.com), fixado numa versão
(ex.: `@v0.1.0`). Mudanças no repositório só chegam ao site quando a versão do widget é trocada.

## Como atualizar os dados

Edite o CSV (Excel ou Google Planilhas), salve em **UTF-8** e substitua o arquivo na Biblioteca de Mídia
mantendo o mesmo nome. Depois, guarde uma cópia em `mapas/<nome>/dados.csv` aqui no repositório.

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
| `data-csv` | `/wp-content/uploads/mapas/ubs.csv` | CSV principal |
| `data-csv-reserva` | endereço jsDelivr do `dados.csv` | usado se o principal falhar |
| `data-cores` | `{"Marajó":"#471F27"}` | cor fixa por região |
| `data-icone` | `cruz` ou `ponto` | símbolo dentro do pino |

## Versões

Cada versão publicada no site recebe uma tag (`v0.1.0`, `v0.2.0`…). O histórico de cada mapa fica
no `NOTAS.md` da pasta dele.

---
Desenvolvimento: [walterweb.dev](https://walterweb.dev)
