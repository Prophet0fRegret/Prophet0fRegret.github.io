# Yash Kalwani — portfolio redesign

Astro and TypeScript, built as a static site. This branch is a design preview: the copy is provisional and the graphics are original illustrations, not studio assets. The live GitHub Pages site still publishes `main`; don't change its publishing source for this preview.

## Local preview

Use Node 24 or newer from an active LTS line.

```sh
npm ci
npm run dev
```

`npm test` builds the site and checks the generated pages. `npm run preview` serves that production build locally. Content for the employer panels and the work archive lives in `src/data/portfolio.ts`.

Design reference: [Brittany Chiang](https://brittanychiang.com/). This implementation does not use her source code or assets.
