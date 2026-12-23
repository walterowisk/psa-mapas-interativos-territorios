# PSA · Mapas interativos dos territórios

Mapas interativos da página **Territórios** do site do [Projeto Saúde e Alegria](https://saudeealegria.org.br),
feitos com [MapLibre GL JS](https://maplibre.org) e mapa base do [OpenFreeMap](https://openfreemap.org)
(gratuito, sem chave de API e sem limite de visualizações).

## Mapas

| Mapa | Pasta | Prévia |
|---|---|---|
| UBS da Floresta | [`mapas/ubs-da-floresta`](mapas/ubs-da-floresta) | [abrir](https://walterwebdev.github.io/psa-mapas-interativos-territorios/mapas/ubs-da-floresta/) |
| Internet via Satélite | [`mapas/internet-via-satelite`](mapas/internet-via-satelite) | [abrir](https://walterwebdev.github.io/psa-mapas-interativos-territorios/mapas/internet-via-satelite/) |
| Programa Cisternas | [`mapas/programa-cisternas`](mapas/programa-cisternas) | [abrir](https://walterwebdev.github.io/psa-mapas-interativos-territorios/mapas/programa-cisternas/) |
| Meliponicultura | [`mapas/meliponicultura`](mapas/meliponicultura) | [abrir](https://walterwebdev.github.io/psa-mapas-interativos-territorios/mapas/meliponicultura/) |
| Viveiros | [`mapas/viveiros`](mapas/viveiros) | [abrir](https://walterwebdev.github.io/psa-mapas-interativos-territorios/mapas/viveiros/) |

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
fixados numa versão do mapa (ex.: `@ubs-v1.0`). Nada precisa ser enviado ao WordPress.

## Como atualizar um mapa

Este repositório é a única fonte dos dados. Para incluir, mudar ou remover pontos:

1. Os pontos são alterados em `mapas/<nome>/dados.csv` e enviados ao repositório (commit).
2. Crie uma release com a nova versão do mapa: *Releases → Draft a new release → tag* `<mapa>-vX.Y` *(alvo: main) → Publish*.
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

## Recursos

- Filtros por região, lista lateral e balões com as colunas do CSV
- Botão **Satélite** (imagens Esri) e **Ver todas**
- Painel lateral recolhível pela seta na borda do mapa (desktop e tablet na horizontal, inclusive em tela cheia)
- Zoom (-) limitado à área definida em `data-limites`
- Busca por nome na lista (quando o widget tem o campo `pm-busca`)
- Círculos proporcionais a um valor, painel com totais que acompanham os filtros, filtro por situação e ordenação da lista (`pm-ordem`)
- O mapa só é criado quando chega perto da tela

## Vários mapas na mesma página

Cada mapa vai no seu próprio widget HTML, cada um com a sua versão. Cada cópia do `psa-mapa.js`
assume só o mapa do widget em que está (a partir do motor 1.2.0), então versões diferentes convivem
na mesma página. Não junte dois mapas no mesmo widget, e não deixe plugins de otimização
(WP Rocket: *Combinar JavaScript* / *Atrasar JavaScript*) moverem esses scripts de lugar.

## Painel de números

Dentro de `.pm-resumo`, cada `<b data-k="…">` é atualizado com os filtros: `total` (soma de `data-valor`,
ou contagem de pontos), `pontos`, `regioes` e `sit:<situação>` (ex.: `sit:Novo beneficiário`).
Blocos `.pm-fatos` são texto fixo, para números que não vêm do mapa.

## Opções do widget

Atributos do `<div class="psa-mapa">`:

| Atributo | Exemplo | Efeito |
|---|---|---|
| `data-csv` | endereço jsDelivr do `dados.csv` | de onde vêm os pontos |
| `data-csv-reserva` | outro endereço de CSV | opcional, usado se o principal falhar |
| `data-cores` | `{"Marajó":"#471F27"}` | cor fixa por região |
| `data-icone` | `cruz`, `ponto` ou `antena` | símbolo dentro do pino |
| `data-cor` | `#0C5058` | cor única dos pinos quando o CSV não tem `regiao` |
| `data-agrupar` | `sim` | agrupa pinos próximos em círculos com o número de pontos |
| `data-valor` | `Famílias atendidas` | coluna numérica: círculos proporcionais, valor na lista e soma no painel `.pm-resumo` |
| `data-situacao` | `Situação` | coluna de situação: filtros em `.pm-situacoes`; o que não é "Concluído" ganha contorno tracejado |
| `data-rotulo-valor` / `data-rotulo-pontos` | `famílias atendidas` / `comunidades` | textos da legenda e do leitor de tela |
| `data-situacao-destaque` | `Novo beneficiário` | situação que recebe destaque (selo nos pinos, filtro, barra do painel) |
| `data-rotulo-destaque` | `novos beneficiários` | texto da contagem em destaque na lista de regiões |
| `data-areas` | endereço de um `areas.geojson` | áreas desenhadas sob os pinos (propriedade `nome` = região); clicar filtra |
| `style="--pm-pop-pad:16px 18px"` | qualquer padding CSS | espaçamento interno dos balões (padrão 14px) |
| `data-enquadrar` | `pontos` | abre e filtra enquadrando só os pontos, sem considerar o tamanho das áreas |
| `data-lista` | `regioes` | a lista lateral mostra as regiões com contagens, em vez dos pontos |
| `data-limites` | `[[-88,-38],[-28,12]]` | área máxima do zoom (-); padrão: Brasil e parte da América do Sul |

## Versões

Cada mapa tem a própria sequência de versões, criada como release no GitHub só quando vai para o site:
`ubs-v1.0`, `ubs-v1.1`… Cada widget fica preso à versão do seu mapa, então mudar um mapa (ou o código
comum em `base/`) nunca altera os outros que já estão publicados. Enquanto um mapa está em ajustes,
não há release: os commits guardam o histórico e a prévia mostra a versão em desenvolvimento.
O histórico de cada mapa fica no `NOTAS.md` da pasta dele.

---
Desenvolvimento: [walterweb.dev](https://walterweb.dev)
