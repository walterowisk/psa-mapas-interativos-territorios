# UBS da Floresta

Mapa das Unidades Básicas de Saúde (UBS) entregues pelo programa Saúde na Floresta.

- **Dados:** `dados.csv` (16 unidades)
- **Origem:** mapa do uMap [UBS-da-Floresta](https://umap.openstreetmap.fr/en/map/ubs-da-floresta_1489993) e planilha "Lista de UBS entregues com latitude/longitude"
- **Página no site:** Territórios
- **Atualização:** pontos editados só neste repositório; o site lê o `dados.csv` pela versão fixada no widget

## Colunas do balão

`Município` e `Inaugurada em` aparecem no balão com esses rótulos. Para incluir outra informação,
basta criar uma coluna nova no CSV: o cabeçalho vira o rótulo.

## Histórico

| Versão | Data | O que mudou |
|---|---|---|
| ubs-v1.0 | 2026-12-05 | Primeira versão em MapLibre + OpenFreeMap, migrada do uMap. Nome corrigido para "UBS Barro Alto". Total fixo (15*, até agosto de 2026). Botões no topo, mapa padrão sem satélite. Zoom (-) limitado ao Brasil e parte da América do Sul. Ajustes de layout no celular. Balão: título em Red Hat Text 600 (18px; 16px no celular), região logo abaixo do título (peso 400). Título do painel: "Mapa Interativo UBS da Floresta" (Skranji 400). Altura do mapa 680px. Painel lateral recolhível (desktop e tablet na horizontal), também em tela cheia |
| ubs-v1.1 | 2026-12-07 | Atualização do motor (1.0 → 1.3.0), sem mudança nos dados nem no visual: balão sempre acima dos pinos, cada motor assume só o mapa do próprio widget, enquadramento inicial mais robusto |
| ubs-v1.2 | 2026-12-07 | Atualização do motor (1.3.0 → 1.3.1), sem mudança nos dados nem no visual: em tela cheia, a lateral rola com a rodinha do mouse em sites com rolagem suave (Lenis / plugin MouseWheel Smooth Scroll). Fora da tela cheia nada muda. Barra de rolagem da lateral na cor #0C5058 (Rio Tapajós) |
| ubs-v1.3 | 2026-12-13 | Nova UBS Parauá (Santarém, inaugurada em outubro de 2026), primeira da região Baixo Tapajós (cor #2F7F86). Total 16* e nota "* até outubro de 2026.". Espaçamento interno da lateral: esquerda 24px, topo 20px, direita 20px (desktop e tablet na horizontal). Pinos e círculos não passam mais por cima dos botões "Ver todas" e "Satélite" |
| ubs-v1.4 | 18/12/2026 | Balões com padding de 14px em todos os lados e fonte de 13px nos campos dt/dd (novo padrão do CSS); motor 1.7.0 |
| ubs-v1.5 | 19/12/2026 | Nomes corrigidos no Marajó, a pedido do PSA em 19/12/2026: "UBS Barro Alto" → "UBS Bairro Alto" e "UBS Campina" → "UBS Campinas" |

## Pendências

- [ ] Avaliar agrupamento dos pinos próximos (Marajó e Arapiuns) na visão geral
- [ ] Preencher `foto`, `texto` e `link` quando houver material
