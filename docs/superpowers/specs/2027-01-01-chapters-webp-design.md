# Capítulos em WebP

Branch `claude/chapters-webp`, sobre o PR #83 (hero). Aguarda homologação visual. Há um commit por
capítulo, para permitir reverter qualquer um isoladamente. Os PNGs continuam como originais.

| Capítulo     | Imagens | PNG (MB)  | WebP (MB) | Menor PSNR (dB) |
| ------------ | ------- | --------- | --------- | --------------- |
| Akari        | 9       | 9,2       | 1,0       | 36,8            |
| Kintsugi     | 21      | 51,6      | 10,2      | 31,2            |
| Gameplay     | 16      | 41,3      | 6,2       | 36,4            |
| Nove Reinos  | 19      | 32,3      | 5,6       | 27,9            |
| Companheiros | 6       | 15,1      | 2,7       | 32,6            |
| Bestiário    | 12      | 32,5      | 5,0       | 35,7            |
| Lua-Mãe      | 10      | 21,1      | 3,2       | 35,3            |
| Memórias     | 23      | 58,1      | 8,6       | 33,5            |
| Final        | 7       | 13,8      | 2,9       | 33,0            |
| Logotipo     | 1       | 1,6       | 0,2       | 36,5            |
| **Total**    | **124** | **276,7** | **45,6**  |                 |

Parâmetros da hero, com `method=5`: qualidade 88, alfa sem perda e `use_sharp_yuv`.

## Página inteira

Chromium headless, página percorrida até o fim, hero incluída:

- 1440 px: 130 imagens nas duas versões, 255 MB antes e 50,9 MB depois.
- 390 px: 112 imagens, 41,1 MB depois. A versão em PNG não foi medida nessa largura.
- Nenhuma resposta de erro, imagem quebrada ou exceção de JavaScript.
- Tempo até o portal a 50 Mbps simulados (2 execuções): 2,9 / 2,8 s. Antes da conversão eram
  7,3 / 7,8 s, e só com a hero convertida, 3,4 s.

## O que ficou de fora

- REMEMBER, incluindo as duas imagens de `/remember-experience` que a home carrega. As imagens que
  REMEMBER compartilha com a home continuam em PNG para ele.
- `akari_detailed.jpg`: já é JPEG; recomprimir só perderia qualidade.
- PNGs sem referência no código.

## Evidência

`assets/2027-01-01-chapters-webp/`: `detalhes-*.jpg` mostram pares PNG e WebP ampliados 2× no trecho de maior
diferença (as duas piores de cada capítulo e todas as peças com escrita); `capitulos-1440.jpg` compara
nove capítulos no site. Os emblemas dos reinos 05 e 08 têm a menor nota e merecem o olhar mais atento.

## Próximos passos

- Servir tamanhos menores no celular: hoje ele baixa a mesma imagem do desktop.
- Os PNGs originais ainda vão para o deploy por estarem em `public/`. Movê-los reduziria o pacote, mas
  depende da homologação e do uso compartilhado com REMEMBER.
