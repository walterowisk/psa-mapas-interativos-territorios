# Meliponicultura

Meliponários apoiados pelo PSA: manejo de abelhas nativas sem ferrão, cadeia de valor da sociobiodiversidade
que une renda, conservação da biodiversidade, polinização, segurança alimentar e saberes tradicionais.

Em 2025: 106 visitas técnicas, 610 caixas entregues, oficinas comunitárias, melhoria de meliponários e
capacitações em mel, própolis e pólen; 162 produtores atendidos.

- **Origem:** Google My Maps "Cópia de Meliponicultura_2026" (9 camadas: 5 de pontos, 4 de áreas)
- **Dados:** `dados.csv` (172 pontos) e `areas.geojson` (6 territórios; Região do Ituqui a partir do KML `regiao-ituqui.kml` (37 vértices; o Quilombo Maria
  Valentina fica dentro dela e é desenhado por cima); PAE Tapará a partir do KML `pae-tapara.kml` enviado em 16/12/2026 (166 vértices, sem
  simplificação); Flona Tapajós a partir do KML oficial
  `FLONA_Tapajos_set2023.kml` — 23.557 vértices simplificados para 248, precisão ~200 m)
- **Página no site:** Territórios

## Privacidade (importante)

No My Maps, cada ponto é identificado pelo **nome do produtor**, com a localização exata. Este repositório é
público e o mapa vai para um site público, então:

- **nenhum nome de pessoa** foi copiado — cada ponto aparece como "Meliponário";
- as coordenadas são as **exatas** do My Maps (decisão do PSA, 14/12/2026 — antes estavam arredondadas a ~100 m);
- só foram mantidos nomes de **comunidade** quando a planilha os trazia (Bom Futuro, São Francisco, Surucuá).

Ao atualizar os dados, continuar sem nomes de pessoas.

## Tratamento dos dados

- **Território de cada ponto** pela posição: dentro da área → aquele território; fora de todas as áreas mas a
  até 3 km de uma → o território mais próximo (são comunidades na beira do rio, onde o contorno do My Maps
  passa antes da margem); mais longe → "Outras comunidades".
- **Áreas:** contornos simplificados (precisão de ~150–300 m) para o mapa carregar rápido; ilhotas mínimas da
  Resex descartadas.

## Campos (a partir da descrição de cada ponto no My Maps)

- **nome** (título do balão): comunidade, quilombo ou aldeia; grafias corrigidas (ex.: "CARARIACÁ" → Carariacá,
  "TAPARÁ GRANDRE" → Tapará Grande, "Pau d`arco do ituqui" → Pau d'Arco do Ituqui; "Pixuna" → Pixuna do Tapará e "São Francisco do Arapiuns" → São Francisco, a pedido do PSA). Sem descrição → "Meliponário".
- **Abelhas manejadas**: texto da descrição com grafia padronizada ("Jandaira", sem acento; "e" entre espécies). Sem
  informação → "-".
- **Quant. colmeias**: número da descrição; 0 ou sem informação → "-". O painel soma as colmeias dos pontos filtrados.
- **_abelhas** (oculta, só para o filtro): espécies do ponto separadas por ";" — Jandaira, Jandaira da várzea,
  Canudo (amarela e preta), Tucano (amarela e preta), Uruçu (inclui boca de renda), Moça branca, Mosquito,
  Abelha sabão.
- Nomes de pessoas e fotos **não** são copiados.

## Pendências (dados) — validar com o coordenador da área

- [ ] **6 pontos sem descrição** (título "Meliponário", abelhas e colmeias "-"): 4 na Resex (2 perto de Anã, 2 ao sul,
      perto de -2.73, -55.17) e 2 no PAE Tapará (perto de Tapará Grande).
- [ ] **24 pontos sem espécie de abelha** (18 só com território/comunidade ou iniciantes; 6 sem descrição) não aparecem
      quando um filtro de abelha está ativo.
- [ ] Colmeias: Aminã tem 2 produtores com 100 colmeias cada e o Quilombo São José um com 82 — conferir.
- [x] A descrição traz o território de cada ponto: os 13 de "Outras comunidades" são **PA Ituqui** (12) e
      **Flona Tapajós** (1). Resolvido: Flona Tapajós e Região do Ituqui (16/12/2026).

- [ ] **"Outras comunidades" (13 novos beneficiários):** 12 ficam juntos a ~15 km a leste do Quilombo Maria
      Valentina (região de Ipaupixuna / Ituqui?) e 1 perto de Prainha (Flona Tapajós?). Confirmar os nomes
      dos territórios e, se houver, o contorno das áreas.
- [ ] **Totais:** o mapa tem 172 pontos; o texto de 2025 falava em 162 produtores atendidos.
- [ ] **Possíveis repetições:** 3 "novos beneficiários" estão a menos de 20 m de pontos "já atendidos"
      (Bom Futuro, São Francisco e um no PAE Tapará) — mesma pessoa em duas camadas?
- [ ] **Camada trocada:** 2 pontos da camada "Resex Tapajós Arapiuns" ficam dentro do PAE Tapará (o mapa usa a
      posição: PAE Tapará).
- [ ] Data de atualização dos dados para a nota do painel.

## Histórico

| Versão | Data | O que mudou |
|---|---|---|
| meliponicultura-v1.2 | 18/12/2026 | No balão, "Colmeias" passa a "Quant. colmeias" (coluna renomeada; lista e painel continuam "colmeias"). Balões com padding de 14px em todos os lados e fonte de 13px nos campos dt/dd (novo padrão do CSS de todos os mapas) |
| meliponicultura-v1.1 | 17/12/2026 | "Outras comunidades" vira Região do Ituqui, com área (o Quilombo Maria Valentina fica dentro dela). Novo contorno do PAE Tapará (inclui Tapará Grande / Flexal II). Área da Flona Tapajós (Prainha I passa para ela). Lista lateral com os locais (comunidades, quilombos e aldeias) — clicar filtra o local (motor 1.7.0). Balão com comunidade (título), abelhas manejadas e colmeias; filtro por abelha; soma de colmeias no painel (motor 1.6.0). Removidos a situação "Já atendido" / "Novo beneficiário" (balões, filtro, selo, contagem e barra do painel) e o quadro "Em 2025"; painel mostra meliponários e territórios |
| meliponicultura-v1.0 | 14/12/2026 | Primeira versão, com localização exata e pendências de dados a validar com o coordenador da área: áreas dos territórios, pinos agrupados com ícone de favo, selo de novo beneficiário, lista por território, painel com totais e resultados de 2025. Motor 1.4.0 |
