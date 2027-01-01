# Arte procedural em Canvas: piloto do vento de pétalas

Branch `claude/canvas-art-pilot`, criada a partir do PR #81. Aguarda homologação. Nenhum asset foi
removido e o site continua usando as folhas pintadas por padrão.

## Critério

Substituir só quando houver ganho real de desempenho e o resultado ficar igual ou melhor que o
original. Um asset que não cumpre as duas condições permanece como está.

## Inventário

A home referencia 149 imagens, com 314 MB em disco (REMEMBER fora da conta). Classificação por
inspeção da hero ampliada e, nos demais capítulos, por nome, dimensões e uso:

| Grupo                                                  | Peso em disco | Classe             | Motivo                                                                     |
| ------------------------------------------------------ | ------------- | ------------------ | -------------------------------------------------------------------------- |
| Folhas de pétalas da hero (3)                          | 4,5 MB        | **Reconstruir**    | São vento, mas estavam congeladas e a 10–28% de opacidade. Feito no piloto |
| Atmosfera final `f06`                                  | 1,8 MB        | Candidato          | Partículas e névoa; reaproveita palco, atlas e campo                       |
| Fragmentos de memória `m03`, `l09`                     | 5,6 MB        | Candidato, avaliar | Partículas, mas com fragmentos pintados                                    |
| Névoas e montanhas da hero (3)                         | 3,6 MB        | Híbrido            | Há relevo, árvores e nuvens pintados; código só para névoa adicional       |
| Luas (`moon-*`, `f04`, `k14`)                          | 9,6 MB        | Manter             | Crateras e textura pintadas são o foco do quadro                           |
| Cerejeiras, chão, templo                               | 18,1 MB       | Manter             | Perda visível garantida; movimento já vem de CSS/GSAP                      |
| Personagens, reinos, bestiário, relíquias, fotografias | restante      | Manter             | Ilustração autoral                                                         |

## O que veio do estudo da VITRAXEL

Padrões, sem cópia de código (a engine é privada e este repositório é público):

- superfície pré-renderizada com orçamento e descarte explícitos (benchmark 001 / ADR-007);
- seed determinística e estado do campo separado do desenho;
- variante de movimento reduzido tratada como estado próprio.

Os cenários mais ricos da IONE v0.3 e de The Meridian são matrizes convertidas de estudos de imagem
(`convert-study.py`, `convert-chapter.py`). O desenho puramente procedural da engine é mais simples.
Por isso o piloto não usa pixel art: compõe as pétalas pixel a pixel em alta resolução, no estilo
pintado do Tsukihara.

## Estrutura

| Arquivo                                | Responsabilidade                                                   |
| -------------------------------------- | ------------------------------------------------------------------ |
| `experience/ambient/ambient-stage.ts`  | Tamanho, visibilidade, `requestAnimationFrame`, movimento reduzido |
| `experience/ambient/ambient-budget.ts` | Limite de densidade e de pixels                                    |
| `experience/ambient/surface-atlas.ts`  | Superfície única em cache, pintada em fatias com alvo de 5 ms      |
| `experience/ambient/seeded.ts`         | Números determinísticos e interpolação                             |
| `hero/wind/petal-art.ts`               | Arte: forma, luz, fibras e foco da pétala                          |
| `hero/wind/wind-field.ts`              | Movimento: arco do vento, profundidade e virada para o carmesim    |
| `hero/wind/petal-wind.ts`              | Junta arte, campo e palco                                          |

O canvas é decorativo, fica dentro da cena `aria-hidden` e não recebe ponteiro. Ele lê
`--hero-storm` e `--hero-eclipse`, já publicadas pela timeline: a rolagem controla o vento.

## Como avaliar

- `/lab/petals`: cena real com divisão arrastável entre as duas versões, eclipse e vento. A rota é
  `noindex` e deve ser removida depois da homologação.
- `NEXT_PUBLIC_HERO_PETALS=canvas npm run build`: site inteiro com o Canvas.

Evidências em `assets/2027-01-01-canvas/` (esquerda: atual; direita: Canvas).

## Medições

Chromium headless com **GPU por software**, execuções alternadas. Servem para comparar as versões,
não para prever fps em aparelhos reais.

| Medida                                  | Atual        | Canvas                        |
| --------------------------------------- | ------------ | ----------------------------- |
| Transferência das folhas                | 4,51 MB      | 0                             |
| Memória das imagens decodificadas       | 18,9 MB      | 1,8 MB + canvas de até 9,6 MB |
| fps 1440, calmaria (2 execuções)        | 7,8 / 7,4    | 10,4 / 9,6                    |
| fps 1440, tempestade                    | 5,3 / 4,8    | 5,9 / 5,8                     |
| Thread principal por quadro, calmaria   | 6,2 / 6,7 ms | 8,2 / 8,4 ms                  |
| Thread principal por quadro, tempestade | 7,1 / 7,6 ms | 13,3 / 18,5 ms                |
| Recálculo de estilo, calmaria           | 2,2 / 2,5 ms | 1,3 / 1,4 ms                  |

A memória é calculada por largura × altura × 4, não medida. O atlas leva cerca de 80 ms de CPU no
Node deste ambiente; a célula mais cara chegou a 5,4 ms, um pouco acima do alvo da fatia.

## Limitações

- O trabalho na thread principal por quadro **aumentou**. Sem GPU, o canvas é rasterizado na CPU; em
  um aparelho com GPU a expectativa é que caia, mas isso precisa ser medido antes da homologação.
- Não houve teste em aparelho físico nem em Safari ou Firefox.
- O rastro sedoso das folhas carmesins não foi recriado.
- As folhas velavam a cena. Sem elas o kanji de fundo e o templo aparecem com mais contraste.

## Ganho maior, fora do Canvas

Converter os 17 PNGs da hero para WebP (qualidade 82) reduziu 31,7 MB para 6,4 MB em teste local, sem
redesenhar nada. Só as pétalas cairiam de 4,5 MB para 1,1 MB. O Canvas se justifica pelo movimento e
pela nitidez; para peso puro, WebP/AVIF rende muito mais. Falta homologar a qualidade visual.

## Proposta de ampliação

1. Medir o piloto em um celular intermediário com GPU e homologar.
2. Converter as imagens mantidas para WebP/AVIF, com comparação visual por capítulo.
3. Reaproveitar o palco na atmosfera final (`f06`) e depois avaliar `m03` e `l09`.
4. Névoa procedural somente como camada adicional, nunca no lugar das montanhas pintadas.

## Candidatos à VITRAXEL

- Palco com orçamento de pixels, visibilidade e movimento reduzido.
- Atlas pintado em fatias, para não bloquear a entrada da cena.
- Campo de vento sem estado por partícula (posição em função do relógio e da seed).
- Material translúcido com foco variável, sem `filter: blur`.
