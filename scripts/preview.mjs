// Writes .preview/readme.html: the README as GitHub renders it, with the local SVG files.
//   node scripts/preview.mjs
// It sends README.md to the GitHub Markdown API through the gh CLI, so gh must be signed in.

import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const readme = await readFile(new URL('README.md', root), 'utf8');
const remote = 'https://github.com/joshrobertsv2/joshrobertsv2/raw/main/';

const html = execFileSync('gh', ['api', 'markdown', '-f', 'mode=gfm', '-F', 'text=@-'], { input: readme, encoding: 'utf8' })
  .replaceAll(remote, '../');

const page = `<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>README preview</title>
<style>
:root{--bg:#fff;--fg:#1f2328;--muted:#59636e;--line:#d1d9e0;--soft:#f6f8fa;--link:#0969da;--code:rgba(129,139,152,.12)}
@media (prefers-color-scheme:dark){:root{--bg:#0d1117;--fg:#f0f6fc;--muted:#9198a1;--line:#3d444d;--soft:#151b23;--link:#4493f8;--code:rgba(101,108,118,.2)}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif}
.box{max-width:896px;margin:24px auto;padding:24px;border:1px solid var(--line);border-radius:6px}
@media (max-width:600px){.box{margin:0;padding:16px;border:0}}
.md>*:first-child{margin-top:0}.md>*:last-child{margin-bottom:0}
.md p,.md ul,.md table,.md details,.md pre,.md .highlight{margin:0 0 16px}
.md h2,.md h3{margin:24px 0 16px;font-weight:600;line-height:1.25}
.md h2{font-size:1.5em;padding-bottom:.3em;border-bottom:1px solid var(--line)}
.md h3{font-size:1.25em}
.md a{color:var(--link);text-decoration:none}.md a:hover{text-decoration:underline}
.md img{max-width:100%;box-sizing:content-box;border-style:none}
.md ul{padding-left:2em}.md li+li{margin-top:.25em}
.md code{padding:.2em .4em;font:85% ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,"Liberation Mono",monospace;background:var(--code);border-radius:6px}
.md pre{padding:16px;overflow:auto;font-size:85%;line-height:1.45;background:var(--soft);border-radius:6px}
.md pre code{padding:0;background:none;font-size:100%}
.md table{display:block;width:max-content;max-width:100%;overflow:auto;border-spacing:0;border-collapse:collapse}
.md th,.md td{padding:6px 13px;border:1px solid var(--line)}.md th{font-weight:600}
.md tr:nth-child(2n){background:var(--soft)}
.md summary{cursor:pointer}
.md .anchor{display:none}
</style>
<div class="box"><article class="md">
${html}
</article></div>
<script>
// GitHub gives each heading an id and sends a link such as #find-the-cursor to it. This does the same for the preview.
const slug = (text) => text.trim().toLowerCase().replace(/[^\\w\\- ]/g, '').replace(/ /g, '-');
for (const h of document.querySelectorAll('.md h2,.md h3')) h.id = 'user-content-' + slug(h.textContent);
addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  const key = 'user-content-' + decodeURIComponent(link.getAttribute('href').slice(1));
  const target = document.getElementById(key) || document.querySelector('[name="' + key + '"]');
  if (target) { event.preventDefault(); target.scrollIntoView(); }
});
</script>
`;
await mkdir(new URL('.preview/', root), { recursive: true });
await writeFile(new URL('.preview/readme.html', root), page);
console.log('wrote .preview/readme.html');
