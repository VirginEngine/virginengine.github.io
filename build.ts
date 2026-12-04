/// <reference types="bun" />
import { rmSync } from "fs";

rmSync(`dist`, { recursive: true, force: true });

await Bun.build({
  entrypoints: [`./index.html`],
  outdir: `dist`,
  minify: true,
  compile: true,
  target: `browser`,
});

await Bun.$`bun x virginengine@latest build games/takeover.virginengine dist/takeover.html`;

export {};
