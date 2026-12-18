# Internet via Satélite

Mapa das instalações de internet banda larga via satélite em comunidades indígenas, quilombolas,
extrativistas e ribeirinhas da Amazônia.

- **Dados:** `dados.csv` (180 pontos; colunas `nome`, `latitude`, `longitude`)
- **Origem:** mapa do uMap [instala-starlink-v1](https://umap.openstreetmap.fr/en/map/instala-starlink-v1_1479622) e planilha "antenas_starlink_psa-georef1-upload-umap"
- **Página no site:** Territórios
- **Balão:** só o nome do ponto
- **Opções do widget:** cor única (`data-cor`), ícone de antena (`data-icone="antena"`),
  pinos próximos agrupados (`data-agrupar="sim"`) e busca por nome na lista

## Histórico

| Versão | Data | O que mudou |
|---|---|---|
| internet-v1.0 | 2026-12-06 | Primeira versão em MapLibre + OpenFreeMap, migrada do uMap. Removidos os 5 pontos chamados só "Aldeia" e o ponto "Novo Lugar" (duplicado de "Maró"). Busca "Buscar localidade…". Motor 1.2.0 (convive com outros mapas na mesma página) |
| internet-v1.1 | 2026-12-07 | Atualização do motor (1.2.0 → 1.3.0), sem mudança nos dados nem no visual: balão sempre acima dos pinos, lateral rola por inteiro se faltar espaço |
| internet-v1.2 | 2026-12-07 | Atualização do motor (1.3.0 → 1.3.1), sem mudança nos dados nem no visual: em tela cheia, a lateral rola com a rodinha do mouse em sites com rolagem suave (Lenis / plugin MouseWheel Smooth Scroll). Fora da tela cheia nada muda. Barra de rolagem da lateral na cor #0C5058 (Rio Tapajós) |
| internet-v1.3 | 2026-12-13 | Sem mudança nos dados. Espaçamento interno da lateral: esquerda 24px, topo 20px, direita 20px (desktop e tablet na horizontal). Pinos e círculos não passam mais por cima dos botões "Ver todas" e "Satélite" |
| internet-v1.4 | 18/12/2026 | Balões com padding de 14px em todos os lados e fonte de 13px nos campos dt/dd (novo padrão do CSS); motor 1.7.0 |

## Pendências (dados)

- [ ] 40 pontos sem nome de comunidade ("Ponto 35", "Ponto 64"…)
- [ ] Nomes repetidos em lugares diferentes: "Ipaupixuna" (2), "Santa Cruz" (2), "Jacareacanga" (2, a ~500 m)
- [ ] Pontos quase sobrepostos: "Pedreira" e "Telecentro" (104 m)
