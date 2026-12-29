/**
 * Assemble the landing page into `.output/site`.
 *
 *   pnpm site         # build it
 *   pnpm site --serve # build it and open a local server on :8732
 *
 * The page itself is one HTML file and one stylesheet with no build step, so
 * "assemble" means copy `site/`, copy generated images out of `docs/`, and copy
 * the built extension into `demo/` so visitors can run it. Needs `pnpm build`.
 *
 * The deploy workflow runs this and publishes the result. Nothing in CI knows
 * anything this script does not, which is the point: if the page is broken in
 * production it is broken here too, and you can see it in ten seconds.
 */
import {
  cpSync,
  createReadStream,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(ROOT, '.output/site');
const PORT = 8732;

/** Where the page's images come from, and what it calls them. */
const ASSETS = [
  ['docs/demo', 'assets/demo'],
  ['docs/backdrops', 'assets/backdrops'],
  ['docs/sprites', 'assets/sprites'],
  ['.output/chrome-mv3', null],
];

const missing = ASSETS.map(([from]) => from).filter((from) => !existsSync(join(ROOT, from)));
if (missing.length > 0) {
  throw new Error(
    `Nothing to publish — ${missing.join(', ')} not generated.\n` +
      'Run: pnpm build && pnpm shots && pnpm backdrops && pnpm sprites',
  );
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

cpSync(join(ROOT, 'site'), OUT, { recursive: true });
for (const [from, to] of ASSETS) {
  if (!to) continue; // copied into demo/ below
  cpSync(join(ROOT, from), join(OUT, to), { recursive: true });
}

const uiOut = join(OUT, 'assets/ui');
mkdirSync(uiOut, { recursive: true });
// The product crest is identity, not interchangeable scene art. Keep the
// landing-page favicon in lockstep with the Chrome toolbar and dashboard.
cpSync(join(ROOT, 'public/icons/icon-32.png'), join(uiOut, 'crest.png'));

/**
 * The demo is the built extension itself, opened as a page. Its files expect
 * to live at the root of an extension, so root paths become relative ones, and
 * a policy blocks every request that leaves this site. Installed art is left
 * out: the demo shows what the public release contains.
 */
const BUILD = join(ROOT, '.output/chrome-mv3');
const DEMO = join(OUT, 'demo');
for (const part of ['chunks', 'assets', 'icons']) {
  cpSync(join(BUILD, part), join(DEMO, part), { recursive: true });
}
const POLICY =
  "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self' blob:";
for (const page of ['sidepanel.html', 'dashboard.html', 'setup.html']) {
  const html = readFileSync(join(BUILD, page), 'utf8')
    .replace(/(href|src)="\//g, '$1="')
    .replace(
      '<head>',
      `<head>\n    <meta name="robots" content="noindex">\n    <meta http-equiv="Content-Security-Policy" content="${POLICY}">`,
    );
  writeFileSync(join(DEMO, page), html);
}
for (const file of readdirSync(join(DEMO, 'chunks'))) {
  const path = join(DEMO, 'chunks', file);
  const code = readFileSync(path, 'utf8')
    .replaceAll('`/assets/', '`assets/')
    .replace(/return`\/`\+(\w+)/g, 'return new URL($1,document.baseURI).href'); // preload prefix
  writeFileSync(path, code);
}

/**
 * GitHub Pages runs everything through Jekyll unless told not to, and Jekyll
 * silently drops files and directories beginning with an underscore. Nothing
 * here starts with one today; the marker means nothing ever has to remember.
 */
writeFileSync(join(OUT, '.nojekyll'), '');

const bytes = (dir) =>
  readdirSync(dir, { withFileTypes: true }).reduce(
    (sum, e) =>
      sum + (e.isDirectory() ? bytes(join(dir, e.name)) : statSync(join(dir, e.name)).size),
    0,
  );

console.log(`built .output/site  ${(bytes(OUT) / 1024 / 1024).toFixed(2)} MB`);

/* ------------------------------------------------------------------ serve */

if (process.argv.includes('--serve')) {
  const MIME = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.js': 'text/javascript',
    '.mjs': 'text/javascript',
    '.woff2': 'font/woff2',
  };

  createServer((req, res) => {
    let path = join(OUT, decodeURIComponent(req.url.split('?')[0]));
    if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html');
    if (!path.startsWith(OUT) || !existsSync(path)) {
      res.writeHead(404).end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': MIME[extname(path)] ?? 'application/octet-stream' });
    createReadStream(path).pipe(res);
  }).listen(PORT, () => console.log(`http://localhost:${PORT}`));
}
