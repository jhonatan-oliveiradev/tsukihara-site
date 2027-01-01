# Case de desempenho: o "antes" no site publicado

Medido em 2027-01-01 em https://tsukihara.apps.enex.studio, só leitura. O site no ar corresponde à `main`
(a44e562): o HTML difere do build local apenas em identificadores de build, e o CSS, em uma classe
utilitária ausente (`.contents`).

## Resultado (mediana de 3 execuções)

| Medida                              | Celular  | Desktop  |
| ----------------------------------- | -------- | -------- |
| Tempo até o portal                  | 46,0 s   | 20,8 s   |
| Dados baixados até o portal         | 94,7 MB  | 100,2 MB |
| Imagens na página inteira (1 vez)   | 301,9 MB | 337,4 MB |
| Lighthouse: desempenho              | 35       | 69       |
| Lighthouse: LCP                     | 16,6 s   | 0,7 s    |
| Lighthouse: Speed Index             | 84,6 s   | 17,6 s   |
| Lighthouse: bloqueio (TBT)          | 4.120 ms | 500 ms   |
| Lighthouse: peso da página ao abrir | 187 MB   | 192 MB   |
| Lighthouse: acessibilidade e SEO    | 100      | 100      |

Tempo até o portal: celular a 20 Mbps, 390 px, 3×; desktop a 50 Mbps, 1440 px.

## Composição do peso

O fundo 3D (`ImmersiveWorld`) responde por 116,4 MB dos 187 MB no celular. O PR #81 já o desmontou, porque
não aparecia em nenhuma posição verificada. A estimativa de ~50 MB registrada naquele PR estava baixa.
Na versão final nenhum modelo 3D é pedido ao abrir a home no celular.

## Como comparar

- Não misturar fontes. O laboratório local deu 27,5 s no celular para a mesma versão, porque lá as texturas
  3D não chegavam a baixar antes do portal. O "depois" do case precisa vir do site publicado após o
  deploy, com os mesmos comandos.
- O ambiente é um contêiner de 4 núcleos, sem GPU, atrás de um proxy HTTP/1.1. TBT e nota de desempenho
  são piores que em um aparelho com GPU. Repetir no mesmo tipo de ambiente.
- O navegador cancela vídeo e áudio durante o carregamento; isso aparece como "falhas" e é esperado.

## Repetir depois do deploy

```bash
node medir-site.mjs portal
node medir-site.mjs page
npx lighthouse@13.9.1 https://tsukihara.apps.enex.studio/ --output=json --max-wait-for-load=120000
npx lighthouse@13.9.1 https://tsukihara.apps.enex.studio/ --preset=desktop --output=json --max-wait-for-load=120000
```

Três execuções de cada, uma por vez. Dados em `assets/2027-01-01-case-baseline/`.
