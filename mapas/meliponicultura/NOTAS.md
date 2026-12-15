# Meliponicultura

Meliponários apoiados pelo PSA: manejo de abelhas nativas sem ferrão, cadeia de valor da sociobiodiversidade
que une renda, conservação da biodiversidade, polinização, segurança alimentar e saberes tradicionais.

Em 2025: 106 visitas técnicas, 610 caixas entregues, oficinas comunitárias, melhoria de meliponários e
capacitações em mel, própolis e pólen; 162 produtores atendidos.

- **Origem:** Google My Maps "Cópia de Meliponicultura_2026" (9 camadas: 5 de pontos, 4 de áreas)
- **Dados:** `dados.csv` (172 pontos) e `areas.geojson` (4 territórios)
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

## Pendências (dados) — validar com o coordenador da área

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
| (próxima) | — | Removidos a situação "Já atendido" / "Novo beneficiário" (balões, filtro, selo, contagem e barra do painel) e o quadro "Em 2025"; painel mostra meliponários e territórios |
| meliponicultura-v1.0 | 14/12/2026 | Primeira versão, com localização exata e pendências de dados a validar com o coordenador da área: áreas dos territórios, pinos agrupados com ícone de favo, selo de novo beneficiário, lista por território, painel com totais e resultados de 2025. Motor 1.4.0 |
