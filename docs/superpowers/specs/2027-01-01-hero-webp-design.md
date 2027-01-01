# Hero em WebP

Branch `claude/hero-webp`, sobre o PR #81. Aguarda homologação visual.

As 17 imagens de `public/hero-elements` passam a ser servidas em WebP. Os PNGs continuam no
repositório como originais. Duas delas também aparecem no capítulo Kintsugi.

| Medida                                    | PNG            | WebP           |
| ----------------------------------------- | -------------- | -------------- |
| Peso das 17 imagens                       | 31,7 MB        | 7,5 MB         |
| Tempo até o portal (50 Mbps, 2 execuções) | 7,3 / 7,8 s    | 3,4 / 3,4 s    |
| Dados transferidos até o portal           | 44,9 / 47,1 MB | 20,3 / 20,7 MB |

Medido em Chromium headless com rede simulada. A memória das imagens decodificadas não muda.

## Parâmetros

Pillow 13: `quality=88, method=6, alpha_quality=100, use_sharp_yuv=True`. O canal alfa fica sem perda
para preservar as bordas suaves. `use_sharp_yuv` protege o carmesim, porque WebP com perda guarda a
cor em meia resolução.

Qualidade 82 daria 6,5 MB e 92 daria 8,5 MB. Nas imagens vermelhas o PSNR fica entre 30 e 33 dB
mesmo em 92: o limite é a resolução de cor, não a qualidade. AVIF 4:4:4 é a alternativa se a
homologação apontar perda.

## Evidência

`assets/2027-01-01-hero-webp/`: `detalhes-2x.jpg` mostra pares PNG e WebP no trecho de 200 px com maior
diferença de oito imagens; os outros dois comparam a hero no site (esquerda PNG, direita WebP).

## Próximo passo

Aplicar a mesma conversão aos demais capítulos, um por vez e com a mesma comparação. REMEMBER fica fora.
