// Writes the SVG files in assets/.
//   node scripts/build.mjs            build the assets
//   node scripts/build.mjs --frames   also write still frames to .preview/ for checks

import { mkdir, writeFile } from 'node:fs/promises';
import { findBats } from './find-bats.mjs';
import { findBluebonnets } from './find-bluebonnets.mjs';
import { findSprings } from './find-springs.mjs';
import { hero } from './hero.mjs';
import { cursorIcon } from './lib/scene.mjs';

const root = new URL('../', import.meta.url);
const assets = new URL('assets/', root);
await mkdir(assets, { recursive: true });

// The three pages of the story. Each page has a full picture and a close-up.
const pages = { bluebonnets: findBluebonnets, springs: findSprings, bats: findBats };

const files = {
  'hero-dark.svg': hero('dark'),
  'hero-light.svg': hero('light'),
  'cursor.svg': cursorIcon(),
};
for (const [id, make] of Object.entries(pages)) {
  files[`find-${id}.svg`] = make();
  files[`found-${id}.svg`] = make({ found: true });
}
for (const [name, svg] of Object.entries(files)) {
  await writeFile(new URL(name, assets), svg);
  console.log(`${name.padEnd(28)} ${(Buffer.byteLength(svg) / 1024).toFixed(1)} kB`);
}

if (process.argv.includes('--frames')) {
  const dir = new URL('.preview/frames/', root);
  await mkdir(dir, { recursive: true });
  const sheets = {
    hero: {
      columns: 3,
      variants: { dark: (options) => hero('dark', options), light: (options) => hero('light', options) },
      times: [0, 1.9, 2.6, 4.2, 4.9, 6.0, 6.7, 7.75, 8.0, 8.7, 9.95, 10.8, 12.3, 12.55, 14.5],
    },
  };
  for (const [id, make] of Object.entries(pages)) {
    sheets[id] = {
      columns: 1,
      variants: { find: make, found: (options) => make({ ...options, found: true }) },
      times: { find: [0, 5.8, 6.3, 12, 16.3], found: [0.8, 5] },
    };
  }
  for (const [id, { columns, variants, times }] of Object.entries(sheets)) {
    const cells = [];
    for (const [mode, make] of Object.entries(variants)) {
      for (const time of Array.isArray(times) ? times : times[mode]) {
        const name = `${id}-${mode}-${time}.svg`;
        await writeFile(new URL(name, dir), make({ freezeAt: time }));
        cells.push(`<figure class="${mode}"><img src="frames/${name}"><figcaption>${id} ${mode} · ${time}s</figcaption></figure>`);
      }
    }
    await writeFile(
      new URL(`.preview/frames-${id}.html`, root),
      `<!doctype html><meta charset="utf-8"><title>frames ${id}</title>
<style>body{margin:0;padding:12px;background:#0d1117;font:11px ui-monospace,monospace;color:#8b949e;display:grid;grid-template-columns:repeat(${columns},1fr);gap:10px}
figure{margin:0;padding:6px}figure.light{background:#fff;color:#57606a}img{width:100%;display:block}</style>
${cells.join('\n')}`,
    );
  }
  console.log('frames written to .preview/');
}
