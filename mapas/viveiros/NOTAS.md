# Viveiros

Viveiros comunitários ativos apoiados pelo PSA.

- **Origem:** Google My Maps "Cópia de Viveiros_ATIVOS_2026" (1 camada "VIVEIROS", 6 pontos; cada ponto só
  traz o nome da comunidade)
- **Dados:** `dados.csv` (6 viveiros) e `areas.geojson` (contornos da Resex Tapajós-Arapiuns e do PAE Lago
  Grande, os mesmos do mapa de Meliponicultura)
- **Página no site:** Territórios

## Tratamento dos dados

- Coordenadas exatas do My Maps.
- **Território pela posição:** 5 viveiros na Resex Tapajós-Arapiuns e 1 (São Francisco do Arapiuns) no PAE
  Lago Grande. São José I fica na beira do rio, logo fora do contorno da Resex, e foi contado nela.

## Pendências — validar com o responsável pela área

- [ ] Confirmar a lista dos 6 viveiros ativos e o território de cada um.
- [ ] Texto de apresentação do painel (hoje: "Viveiros comunitários ativos nas comunidades atendidas pelo PSA.").
- [ ] Informações para as próximas versões (ex.: espécies, capacidade de produção, mudas produzidas,
      famílias envolvidas, ano de implantação, fotos).

## Histórico

| Versão | Data | O que mudou |
|---|---|---|
| viveiros-v1.0 | 14/12/2026 | Primeira versão, simples: 6 viveiros com nome da comunidade, áreas dos territórios, filtro por território, ícone de muda, enquadramento nos pontos. Motor 1.5.0 |
| viveiros-v1.1 | 18/12/2026 | Balões com padding de 14px em todos os lados e fonte de 13px nos campos dt/dd (novo padrão do CSS); motor 1.7.0 |
