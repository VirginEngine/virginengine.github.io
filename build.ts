/// <reference types="bun" />
import fs from "fs";

await buildSite();

await Bun.$`bun x virginengine@0.28.0-dev.13 build games/takeover.virginengine dist/takeover.html`;
await Bun.$`bun x virginengine@0.28.0-dev.13 build games/bloons-tower-defence.virginengine dist/bloons-tower-defence.html`;
await Bun.$`bun x virginengine@0.28.0-dev.13 build games/cinder-march.virginengine dist/cinder-march.html`;
await Bun.$`bun x virginengine@0.28.0-dev.13 build games/skyfire.virginengine dist/skyfire.html`;

async function buildSite() {
  const config: Bun.BuildConfig = {
    entrypoints: [`./index.html`],
    outdir: `dist`,
    minify: true,
    compile: false,
    target: `browser`,
    naming: {
      asset: `[hash].[ext]`,
    },
    define: {
      "process.env.NODE_ENV": `"production"`,
    },
  };

  // cleaning
  fs.rmSync(`dist`, {
    recursive: true,
    force: true,
  });

  // build all the HTML files
  const { outputs } = await Bun.build(config);

  // remove empty scripts
  for (const art of outputs) {
    if (art.size === 0) await Bun.file(art.path).delete();
  }

  const htmlArtifact = outputs.find((a) => a.path.endsWith(`.html`))!;

  let html = await htmlArtifact.text();
  html = minifyHtml(html);

  await Bun.write(htmlArtifact.path, html);
}

function minifyHtml(html: string): string {
  // bun makes empty script tag and left comments, so it can be removed to reduce the size of the output file
  html = removeScriptsAndComments(html);

  // bun minify css and js but not html, so we need to minify it manually
  html = minifyHtmlSyntax(html);
  return html;
}

function removeScriptsAndComments(text: string): string {
  return text
    .replaceAll(`<script></script>`, ``) // remove empty script
    .replaceAll(`<script type="module"></script>`, ``) // remove empty script
    .replaceAll(/<!--[\s\S]*?-->/g, ``);
}

// function minified html skipping <script> tag content
function minifyHtmlSyntax(text: string) {
  const scripts: string[] = [];
  const token = (i: number) => `__SCRIPT_BLOCK_${i}__`;

  // extract all script blocks (handles attributes too)
  const withoutScripts = text.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (m) => {
    const i = scripts.length;
    scripts.push(m); // keep original
    return token(i);
  });

  // minify html
  const minified = withoutScripts
    .replaceAll(`\n`, ` `)
    .replaceAll(/\s{2,}/g, ` `)
    .replaceAll(/ > | >|> /g, `>`)
    .replaceAll(/ < | <|< /g, `<`)
    .replaceAll(/ ; | ;|; /g, `;`)
    .replaceAll(/ { | {|{ /g, `{`)
    .replaceAll(/ } | }|} /g, `}`)
    .replaceAll(/ " | "|" /g, `"`)
    .replaceAll(/ , | ,|, /g, `,`)
    .replaceAll(/\s+crossorigin/g, ``); // remove cross origin
  // .replaceAll(`: `, `:`); // color: red; => color:red;

  // restore script blocks
  return minified
    .replace(/__SCRIPT_BLOCK_(\d+)__/g, (_, n) => scripts[n])
    .replace(/;\n<\/script|;<\/script|\n<\/script/, `</script`); // remove ';' if exists and '\n'
}
