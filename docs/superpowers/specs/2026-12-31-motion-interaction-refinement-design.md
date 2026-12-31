# Refinamento de motion e interações — Tsukihara

Status: implementado em `claude/tender-keller-otcujq`, aguardando revisão. Sem merge nem deploy.
Direção de arte, textos, imagens e estrutura dos capítulos não mudaram.

## Direção

1. **A linha lidera, o conteúdo segue.** O fio carmesim já desenhado em cada capítulo abre a cena.
2. **Perto desliza, longe corta.** Até 1,75 viewport a página desliza; acima disso, um véu fecha, a
   página se move sem ser vista e a linha abre o capítulo seguinte (corte de eclipse).
3. **Todo estado responde na hora e pode ser interrompido.**

## Auditoria e o que mudou

| Achado                                                                                                                        | Mudança                                                                                                      |
| ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Âncoras paravam 200 px abaixo do topo (434 px em Eclipse) e varriam até ~47.000 px de cenas fixadas                           | `scroll-director.ts` é o único dono do scroll programático; offset 0, foco no capítulo, histórico preservado |
| O scramble japonês mudava a altura dos títulos                                                                                | `JpRevealText` reserva a composição final e troca só os glifos                                               |
| `ImmersiveWorld` (~50 MB, desenho contínuo, inclusive em reduced motion) não aparecia em nenhuma das 120 posições verificadas | Desmontado da home; o arquivo continua no repositório                                                        |
| O gateway esperava imagens, modelos e vídeo fora da primeira cena, mais 520 ms artificiais                                    | Espera só os 7 arquivos do primeiro quadro e 200 ms para a linha de progresso terminar                       |
| Menu mobile sem Esc, sem gestão de foco, alvo de 15 px                                                                        | Painel com `inert`, Esc, foco devolvido, alvo de 47 px e abertura por `clip-path`                            |
| Troca de reino em corte seco                                                                                                  | Crossfade com o reino anterior; setas, Home e End no índice                                                  |
| Hover com `padding`/`width`; foco removido em alguns links                                                                    | `interaction-motion.css`: transform/opacity e foco visível                                                   |
| Loops do hero rodavam fora da tela                                                                                            | Pausados por `IntersectionObserver`                                                                          |
| Troca de idioma recriava Lenis e entradas                                                                                     | Só recalcula os triggers                                                                                     |
| "Enquanto" perdia a última letra em Mother Moon (390 e 820 px)                                                                | A máscara do título ganhou folga lateral e o `overflow` saiu; sem reflow                                     |

## Evidência

Chromium headless com WebGL por software, builds servidos localmente. Mesmo script nos dois lados;
uma execução por cenário. Servem para comparar, não como números de produção.

| Medida (1440×900, salvo indicação)        | Antes           | Depois     |
| ----------------------------------------- | --------------- | ---------- |
| Clique no menu até o capítulo posicionado | 959–2.003 ms    | 187–227 ms |
| Distância do topo ao chegar               | 200 px (434 px) | 0 px       |
| Alturas distintas por título no reveal    | 3–5             | 1          |
| Gateway pronto, rede limitada a 50 Mbps   | 12,3 s          | 7,5 s      |
| Dados até o gateway                       | 72,5 MB         | 46,0 MB    |
| Animações ativas em reduced motion        | não medido      | 0          |

O véu ainda leva cerca de 0,5 s para abrir depois do posicionamento.

- Breakpoints: 1440×900, 820×1180 e 390×844, 13 seções cada, sem scroll horizontal nem erro de console.
- `format:check`, `lint` (0 erros), `test:hero` (22), `test:remember` e build passam.
- Scripts dos QAs visuais do CI executados localmente: Hero, Akari, Memory Bridge e hitareas passam.
  **Kintsugi, Gameplay e Nine Realms falham com o mesmo erro na baseline** e já falhavam em PRs
  anteriores (contratos antigos, como `[data-pillar]`). Não foram alterados aqui.

![Mother Moon em 820 px, antes e depois, com o mesmo tempo de espera na captura](assets/2026-12-31-motion/title-820-before-after.jpg)
![Corte de eclipse, quadros sucessivos](assets/2026-12-31-motion/eclipse-cut-frames.jpg)

## Limites e riscos

- Sem teste em Safari, Firefox, aparelho físico ou leitor de tela real.
- Desmontar o `ImmersiveWorld` é a decisão que mais merece revisão. Para reverter, monte o componente
  de novo em `immersive-experience.tsx` e ajuste `motion-contract.test.mjs`.

## Continuidade

- Os PNGs do hero ainda respondem pela maior parte dos 46 MB; comprimir em AVIF/WebP é o próximo ganho.
- Atualizar ou aposentar os três QAs visuais obsoletos.
- Voltar de `/remember` passa pelo gateway de novo; mudar isso é decisão de produto.
- Novas entradas: `data-reveal` (`seam`, `aperture`, `sequence`) em `use-story-motion.ts`. Não chame
  `scrollTo` direto; use `scrollDirector`.
