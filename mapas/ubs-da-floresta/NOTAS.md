# UBS da Floresta

Mapa das Unidades Básicas de Saúde (UBS) entregues pelo programa Saúde na Floresta.

- **Dados:** `dados.csv` (15 unidades)
- **Origem:** mapa do uMap [UBS-da-Floresta](https://umap.openstreetmap.fr/en/map/ubs-da-floresta_1489993) e planilha "Lista de UBS entregues com latitude/longitude"
- **Página no site:** Territórios
- **Atualização:** pontos editados só neste repositório; o site lê o `dados.csv` pela versão fixada no widget

## Colunas do balão

`Município` e `Inaugurada em` aparecem no balão com esses rótulos. Para incluir outra informação,
basta criar uma coluna nova no CSV: o cabeçalho vira o rótulo.

## Histórico

| Versão | Data | O que mudou |
|---|---|---|
| v0.1.0 | 2026-12-05 | Primeira versão em MapLibre + OpenFreeMap, migrada do uMap. Nome corrigido para "UBS Barro Alto". Pontos lidos direto do repositório |

## Pendências

- [ ] Correções pedidas pelo Walter (próxima rodada)
- [ ] Avaliar agrupamento dos pinos próximos (Marajó e Arapiuns) na visão geral
- [ ] Preencher `foto`, `texto` e `link` quando houver material
