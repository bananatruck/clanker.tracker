/**
 * Open the built site in Chrome and hold it to what it says about itself.
 *
 *   node check-site.mjs <dir> <base> [selector to click ...]
 *
 * Fails if any page contacts a host, sets a cookie, or writes a storage key or
 * database that privacy.html does not list (data-host, data-cookie,
 * data-storage). Also checks the head tags, images, links, contrast, and that
 * nothing scrolls sideways at 360, 768 and 1440 px. Needs Chrome; no packages.
 */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';

const [dir, base, ...clicks] = process.argv.slice(2);
const root = resolve(dir);
const SITE = `https://bananatruck.github.io${base}`;
const MIME = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain', '.wasm': 'application/wasm',
};
const failures = [];
const fail = (page, message) => failures.push(`${page}: ${message}`);

const privacy = readFileSync(join(root, 'privacy.html'), 'utf8');
const listed = (name) =>
  new Set([...privacy.matchAll(new RegExp(`data-${name}="([^"]+)"`, 'g'))].map((m) => m[1]));
const allowed = { host: listed('host'), cookie: listed('cookie'), storage: listed('storage') };

const sitemap = readFileSync(join(root, 'sitemap.xml'), 'utf8');
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, ''));
if (!pages.includes('')) fail('sitemap.xml', 'does not list the home page');
if (!pages.some((p) => p.startsWith('privacy'))) fail('sitemap.xml', 'does not list the privacy page');

const server = createServer((req, res) => {
  const path = decodeURIComponent(req.url.split('?')[0]);
  let file = join(root, path.slice(base.length - 1));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!path.startsWith(base) || !file.startsWith(root) || !existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
const origin = `http://127.0.0.1:${server.address().port}`;

const profile = mkdtempSync(join(tmpdir(), 'check-site-'));
const chromePath =
  process.env.CHROME ??
  ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync);
const chrome = spawn(chromePath, [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=0',
  `--user-data-dir=${profile}`, 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });
const endpoint = await new Promise((found, lost) => {
  let log = '';
  chrome.stderr.on('data', (chunk) => {
    log += chunk;
    const match = /DevTools listening on (ws:\S+)/.exec(log);
    if (match) found(match[1]);
  });
  chrome.on('exit', () => lost(new Error(`Chrome did not start\n${log}`)));
});

const ws = new WebSocket(endpoint);
await new Promise((open) => ws.addEventListener('open', open, { once: true }));
const pending = new Map();
let onEvent = () => {};
let lastId = 0;
ws.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data);
  if (!message.id) return onEvent(message);
  const { done, lost } = pending.get(message.id);
  pending.delete(message.id);
  if (message.error) lost(new Error(message.error.message));
  else done(message.result);
});
const send = (method, params = {}, sessionId) =>
  new Promise((done, lost) => {
    pending.set(++lastId, { done, lost });
    ws.send(JSON.stringify({ id: lastId, method, params, sessionId }));
  });
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

const HEAD = `(() => {
  const meta = (k) => document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]')?.content ?? '';
  return {
    title: document.title, h1: document.querySelectorAll('h1').length, lang: document.documentElement.lang,
    description: meta('description'), ogTitle: meta('og:title'), ogImage: meta('og:image'), card: meta('twitter:card'),
    canonical: document.querySelector('link[rel=canonical]')?.href ?? '',
    ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent),
    noAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).map((i) => i.src),
    links: [...document.querySelectorAll('a[href]')].map((a) => a.href),
    ids: [...document.querySelectorAll('[id]')].map((e) => e.id),
  };
})()`;
const STORAGE = `(async () => [
  ...Object.keys(localStorage), ...Object.keys(sessionStorage),
  ...(await indexedDB.databases()).map((d) => d.name), ...(await caches.keys()),
])()`;

// WCAG 1.4.3 for text on plain colours. Text over a picture is left to the eye.
const CONTRAST = `(() => {
  const paint = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const parse = (colour) => {
    paint.clearRect(0, 0, 1, 1); paint.fillStyle = colour; paint.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = paint.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255];
  };
  const blend = (top, under) => under.map((v, i) => top[i] * top[3] + v * (1 - top[3]));
  const behind = (el) => {
    if (!el) return [255, 255, 255];
    const style = getComputedStyle(el);
    if (style.backgroundImage !== 'none') return null;
    const colour = parse(style.backgroundColor);
    if (colour[3] === 1) return colour.slice(0, 3);
    const under = behind(el.parentElement);
    return under && blend(colour, under);
  };
  const light = (rgb) => { const [r, g, b] = rgb.map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const low = [];
  for (const el of document.body.querySelectorAll('*')) {
    if (!el.checkVisibility({ opacityProperty: true }) || el.closest('[aria-hidden=true], :disabled, svg')) continue;
    const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    const under = text && behind(el);
    if (!under) continue;
    const style = getComputedStyle(el), size = parseFloat(style.fontSize);
    const [a, b] = [light(blend(parse(style.color), under)), light(under)].sort((x, y) => y - x);
    const ratio = (a + 0.05) / (b + 0.05);
    if (ratio < (size >= 24 || (size >= 18.66 && style.fontWeight >= 700) ? 3 : 4.5))
      low.push(ratio.toFixed(2) + ':1 on "' + text.slice(0, 40) + '"');
  }
  return low;
})()`;

const titles = new Map();
for (const page of pages) {
  const name = page || 'index';
  const { browserContextId } = await send('Target.createBrowserContext');
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const call = (method, params) => send(method, params, sessionId);
  const run = async (expression) =>
    (await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.value;

  onEvent = ({ method, params }) => {
    if (method === 'Network.requestWillBeSent') {
      const url = new URL(params.request.url);
      if (/^(https?|wss?):$/.test(url.protocol) && url.origin !== origin && !allowed.host.has(url.host))
        fail(name, `contacts ${url.host}, which the privacy page does not list`);
    }
    if (method === 'Network.responseReceived' && params.response.status >= 400)
      fail(name, `${params.response.status} for ${params.response.url.replace(origin, '')}`);
    if (method === 'Runtime.exceptionThrown')
      fail(name, `script error: ${params.exceptionDetails.exception?.description ?? params.exceptionDetails.text}`);
  };
  for (const domain of ['Page', 'Network', 'Runtime']) await call(`${domain}.enable`);

  for (const width of [360, 768, 1440]) {
    await call('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 700 });
    await call('Page.navigate', { url: origin + base + page });
    await sleep(900);
    const over = await run('document.documentElement.scrollWidth - innerWidth');
    if (over > 0) fail(name, `scrolls ${over}px sideways at ${width}px`);
  }

  for (const line of await run(CONTRAST)) fail(name, `contrast ${line}`);

  const head = await run(HEAD);
  if (head.h1 !== 1) fail(name, `${head.h1} h1 elements`);
  if (!head.lang) fail(name, 'no lang');
  if (!head.title || titles.has(head.title)) fail(name, 'title missing or repeated');
  titles.set(head.title, name);
  if (head.description.length < 50) fail(name, 'description missing or too short');
  if (head.canonical !== SITE + page) fail(name, `canonical is ${head.canonical}`);
  if (head.noAlt.length) fail(name, `images without alt: ${head.noAlt}`);
  if (page === '') {
    if (!head.ogTitle || head.card !== 'summary_large_image') fail(name, 'share tags incomplete');
    const image = join(root, head.ogImage.replace(SITE, ''));
    if (!head.ogImage.startsWith(SITE) || !existsSync(image)) fail(name, 'og:image is not a file on this site');
    else {
      const png = readFileSync(image);
      if (png.readUInt32BE(16) !== 1200 || png.readUInt32BE(20) !== 630) fail(name, 'og:image is not 1200x630');
    }
    if (!head.ld.length) fail(name, 'no structured data');
    for (const block of head.ld) if (!JSON.parse(block)['@type']) fail(name, 'structured data has no type');
    if (!head.links.some((href) => /\/privacy(\.html)?$/.test(href))) fail(name, 'no link to the privacy page');
  }
  for (const href of head.links) {
    if (!href.startsWith(origin)) continue;
    const url = new URL(href);
    const file = join(root, url.pathname.slice(base.length - 1));
    if (!existsSync(file)) fail(name, `dead link ${url.pathname}`);
    else if (url.hash.length > 1 && !url.hash.includes('/') && url.pathname === base + page && !head.ids.includes(url.hash.slice(1)))
      fail(name, `dead anchor ${url.hash}`);
  }

  // Lazy images only load when reached, so walk the page before judging them.
  await run(`(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) {
    scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } })()`);
  await sleep(400);
  const broken = await run('[...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src)');
  if (broken.length) fail(name, `broken images: ${broken}`);

  if (page === '')
    for (const selector of clicks) {
      const hit = await run(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); e?.click(); return !!e; })()`);
      if (!hit) fail(name, `nothing to click at ${selector}`);
      await sleep(2500);
    }

  for (const key of await run(STORAGE))
    if (![...allowed.storage].some((k) => (k.endsWith('*') ? key.startsWith(k.slice(0, -1)) : k === key)))
      fail(name, `stores "${key}", which the privacy page does not list`);
  const { cookies } = await send('Storage.getCookies', { browserContextId });
  for (const cookie of cookies)
    if (!allowed.cookie.has(cookie.name)) fail(name, `sets cookie "${cookie.name}", which the privacy page does not list`);

  await send('Target.disposeBrowserContext', { browserContextId });
}

chrome.kill();
server.close();
await new Promise((gone) => chrome.once('exit', gone));
// Chrome's helper processes can outlive it for a moment and still write here.
for (let left = 50; ; left--) {
  try {
    rmSync(profile, { recursive: true, force: true });
    break;
  } catch (error) {
    if (!left) throw error;
    await new Promise((wait) => setTimeout(wait, 100));
  }
}

if (failures.length) {
  console.error([...new Set(failures)].map((f) => `✗ ${f}`).join('\n'));
  process.exit(1);
}
console.log(`✓ ${pages.length} pages: hosts, cookies and storage match privacy.html; head, links and layout ok`);
