/// <reference types="bun" />

await Bun.$`bun run build`;

import indexFile from "./index.html";
import bloons from "./dist/bloons-tower-defence.html";
import cinderMarch from "./dist/cinder-march.html";
import takeover from "./dist/takeover.html";

Bun.serve({
  routes: {
    "/": indexFile,
    "/bloons-tower-defence": bloons,
    "/cinder-march": cinderMarch,
    "/takeover": takeover,
  },
});
