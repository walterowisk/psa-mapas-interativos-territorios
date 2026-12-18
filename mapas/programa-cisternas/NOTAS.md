# Programa Cisternas

Comunidades atendidas pelo Programa Cisternas, que promove o acesso à água para consumo humano e animal
e para a produção de alimentos por meio de tecnologias sociais simples, de baixo custo e fácil apropriação.
Atuação do PSA em parceria com o governo federal.

- **Dados:** `dados.csv` — 51 comunidades, 1.106 famílias atendidas
  - Resex Tapajós-Arapiuns: 27 comunidades, 745 famílias (24 concluídas, 3 em andamento)
  - Óbidos: 4 comunidades, 120 famílias (1 concluída, 3 em andamento)
  - Oriximiná: 20 comunidades, 241 famílias (todas concluídas)
- **Origem:** planilha "Coordenadas Programa Cisternas Santarém, Aveiro, Óbidos e Oriximiná" (uma aba por região).
  Não havia mapa no uMap.
- **Página no site:** Territórios

## Tratamento dos dados

- Nomes da aba Resex convertidos de CAIXA ALTA para nomes próprios ("NOVA VISTA DO ARAPIUNS" → "Nova Vista do Arapiuns")
- "N.S.das Graças" → "Nossa Senhora das Graças"; "Espirito Santo" → "Espírito Santo"
- Espaços sobrando removidos ("ESCRIVÃO ")
- Situação padronizada: "Concluído" e "Em andamento"
- Linhas de total da planilha descartadas (o mapa soma os valores sozinho)

## Como funciona

- Cada comunidade é um círculo proporcional ao número de famílias (`data-valor`)
- Círculo cheio = concluído; contorno tracejado com pulso = em andamento (`data-situacao`)
- Filtros por região e por situação, combináveis; o painel soma famílias e comunidades visíveis
- Lista ordenável por número de famílias ou A–Z
- Legenda de tamanhos só em telas grandes e tablets (no celular ela cobria o mapa)

## Histórico

| Versão | Data | O que mudou |
|---|---|---|
| cisternas-v1.0 | 2026-12-07 | Primeira versão: círculos proporcionais às famílias, filtros por região e situação, painel com totais, lista ordenável, legenda só em telas grandes e tablets. Motor 1.3.0 |
| cisternas-v1.1 | 2026-12-07 | Atualização do motor (1.3.0 → 1.3.1), sem mudança nos dados nem no visual: em tela cheia, a lateral rola com a rodinha do mouse em sites com rolagem suave (Lenis / plugin MouseWheel Smooth Scroll). Fora da tela cheia nada muda. Barra de rolagem da lateral na cor #0C5058 (Rio Tapajós) |
| cisternas-v1.2 | 2026-12-13 | Sem mudança nos dados. Espaçamento interno da lateral: esquerda 24px, topo 20px, direita 20px (desktop e tablet na horizontal). Pinos e círculos não passam mais por cima dos botões "Ver todas" e "Satélite" |
| cisternas-v1.3 | 18/12/2026 | Balões com padding de 14px em todos os lados e fonte de 13px nos campos dt/dd (novo padrão do CSS); motor 1.7.0 |

## Pendências

- [x] Nota: "Dados atualizados até novembro de 2026."
