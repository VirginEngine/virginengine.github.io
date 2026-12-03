/// <reference types="bun" />

await Bun.build({
  entrypoints: [`./index.html`],
  outdir: `dist`,
  minify: true,
  compile: true,
  target: `browser`,
});

export {};
