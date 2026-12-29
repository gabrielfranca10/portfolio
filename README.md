# Portfólio de Gabriel França

React, TypeScript e Vite, com Three.js no corpo de pontos, GSAP + Lenis no scroll e Motion (Framer Motion) nos detalhes de interface.

## Rodar

```bash
npm install
npm run dev
```

`npm run build` gera a pasta `dist`, pronta para Vercel, Netlify ou GitHub Pages.

## Onde mexer

| Quero mudar | Arquivo |
|---|---|
| Textos, links e projetos, em PT e EN | `src/content.ts` |
| Cores e tamanhos de letra | `src/styles/base.css` (e `COLORS` em `src/stage/shapes.ts`) |
| Layout das seções | `src/styles/sections.css` |
| Formas de pontos | `src/stage/shapes.ts` |
| Posição e tamanho das formas na tela | `WIDE` e `TALL` em `src/stage/engine.ts` |
| Retrato 3D da abertura | `public/gabriel-3d.webp` (os olhos que seguem o mouse ficam em `public/retrato` e `src/components/Face.tsx`) |
| Vídeos dos projetos | `public/projetos` |
| Prints dos sites de clientes | `public/telas` |
| Currículos do botão de download | `public/curriculo-gabriel-franca.pdf` (full stack) e `public/curriculo-gabriel-franca-backend.pdf` |

## Como o corpo de pontos funciona

Cada seção com `data-stage="nome-da-forma"` pede uma forma. O motor carrega a forma atual e a próxima na GPU e mistura as duas no vertex shader, seguindo a borda da seção que entra na tela. São 17 mil pontos no desktop e 9 mil no celular.

O labirinto é gerado e resolvido no navegador (`src/stage/maze.ts`), com uma BFS sobre o par posição e chave.

Quem usa "reduzir movimento" no sistema vê as mesmas formas paradas, e sem WebGL o site continua completo.

## Publicação

Cada push na `main` publica o site em https://gabrielfranca10.github.io/portfolio/ pelo GitHub Actions (`.github/workflows/deploy.yml`).

Se o endereço mudar, troque também os links absolutos em `index.html` (`og:image`, `og:url` e `canonical`).
