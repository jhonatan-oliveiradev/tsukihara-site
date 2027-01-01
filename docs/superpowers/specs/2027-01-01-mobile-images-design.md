# Imagens menores no celular e balanço de desempenho

Branch `claude/responsive-images`, sobre o PR #84. Aguarda homologação visual.

## Decisão

Em telas de até 480 px, 63 imagens passam a ter uma versão menor. A largura de cada uma vem do tamanho
em que ela realmente aparece, medido em 360, 390 e 430 px: 2× o maior valor, com mínimo de 640 px. Só
entram imagens em que isso corta ao menos 20% da largura.

Os `sizes` existentes não serviam de base. Uma paisagem com `object-fit: cover` em tela vertical ocupa
até 4× a largura que `100vw` declara, e escolher o arquivo por ele borraria os fundos. Essas
imagens continuam com a versão grande.

- `src/content/mobile-images.json`: fonte única, com caminho e largura.
- `scripts/build-mobile-images.mjs`: gera `public/mobile/**` a partir dos PNGs originais. Rodar após mudar
  o manifesto ou uma imagem.
- `components/shared/art-image.tsx`: substitui `next/image` e usa `<picture>` com `display: contents`,
  para não alterar layout nem seletores.
- O visualizador de Lost Memories mantém a versão grande, porque amplia a peça.
- REMEMBER não foi alterado.

## Resultado do celular (390 px, 3×)

| Medida                                    | WebP (PR #84) | Com esta branch |
| ----------------------------------------- | ------------- | --------------- |
| Imagens na página inteira                 | 41,1 MB       | 28,5 MB         |
| Tempo até o portal (20 Mbps, 2 execuções) | 5,0 / 5,0 s   | 3,7 / 3,5 s     |

O desktop baixa as mesmas 130 imagens e os mesmos 50,9 MB.

## Balanço: site original contra versão final

"Original" é a `main` antes do PR #81. "Final" soma #81, #83, #84 e esta branch. O piloto em Canvas
(#82) não está incluído.

| Medida                               | Original             | Final             |
| ------------------------------------ | -------------------- | ----------------- |
| Celular: tempo até o portal, 20 Mbps | 27,5 / 27,6 / 27,5 s | 3,6 / 3,2 / 3,5 s |
| Celular: dados até o portal          | 65 MB                | 7,6 a 8,9 MB      |
| Celular: imagens na página inteira   | 301,9 MB             | 28,5 MB           |
| Desktop: tempo até o portal, 50 Mbps | 12,4 / 11,9 / 20,5 s | 2,8 / 2,5 / 2,8 s |
| Desktop: dados até o portal          | 71 a 84 MB           | 14,6 a 16,5 MB    |
| Desktop: imagens na página inteira   | 337,4 MB             | 50,9 MB           |

Uma execução do site original no desktop (20,5 s) destoou das outras; a mediana é 12,4 s.

### Como citar estes números

- São medidas de laboratório: Chromium headless, rede simulada, servidor local e GPU por software.
  Não são dados de visitantes nem notas do Lighthouse.
- "Tempo até o portal" é o momento em que a tela de entrada fica utilizável, não o fim do carregamento.
- Nada disso está em produção. Antes de publicar um caso, repetir no site publicado e em um celular real.
- Script e saída bruta: `assets/2027-01-01-mobile-images/medicao.mjs` e `medicao.txt`.

## Limitações

- Em telas 3×, a versão menor tem 2× de densidade. Em pixels reais não apareceu diferença
  (`nitidez-pixels-reais.jpg`: acima a grande, abaixo a menor), mas falta conferir em aparelho.
- Celular deitado e tablet recebem a versão grande.
