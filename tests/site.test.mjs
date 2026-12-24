// Static checks on what is published beside the game: the share/meta tags,
// the files they point at, the security headers, and the two properties the
// security review rests on — nothing is loaded from another origin, and
// nothing a visitor controls is ever written into the page as HTML.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (name) => readFileSync(root + name, 'utf8');
const html = read('index.html');
const head = html.slice(0, html.indexOf('</head>'));
const script = html.slice(html.lastIndexOf('<script>'), html.lastIndexOf('</script>'));
const SITE = 'https://music-game-iva.vercel.app';

test('head has a description, a canonical URL and share tags', () => {
  assert.match(head, /<meta name="description" content="[^"]{50,170}">/);
  assert.ok(head.includes(`<link rel="canonical" href="${SITE}/">`));
  for (const p of ['og:title', 'og:description', 'og:url', 'og:image', 'og:image:alt']) {
    assert.match(head, new RegExp(`<meta property="${p}" content="[^"]+">`), p);
  }
  assert.ok(head.includes('<meta name="twitter:card" content="summary_large_image">'));
});

test('the share image is an absolute URL to a 1200x630 PNG that exists', () => {
  const url = head.match(/<meta property="og:image" content="([^"]+)">/)[1];
  assert.ok(url.startsWith(SITE + '/'));
  const png = readFileSync(root + url.slice(SITE.length + 1));
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
});

test('structured data is valid JSON describing the game', () => {
  const ld = JSON.parse(head.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(ld['@type'], 'VideoGame');
  assert.equal(ld.url, SITE + '/');
});

test('every icon the page and the manifest name is in the repository', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  const files = manifest.icons.map((i) => i.src);
  files.push(head.match(/<link rel="apple-touch-icon" href="([^"]+)">/)[1]);
  files.push(head.match(/<link rel="manifest" href="([^"]+)">/)[1]);
  for (const f of files) assert.ok(existsSync(root + f.slice(1)), f);
});

test('robots.txt allows crawling and points at a sitemap of the one page', () => {
  const robots = read('robots.txt');
  assert.doesNotMatch(robots, /^Disallow:\s*\/\s*$/m);
  assert.ok(robots.includes(`Sitemap: ${SITE}/sitemap.xml`));
  assert.deepEqual([...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]), [SITE + '/']);
});

test('nothing is loaded from another origin', () => {
  // Meta tags and JSON-LD only *name* URLs; these are the attributes that fetch.
  const fetched = [...html.matchAll(/<(?:script|img|iframe|audio|video|source|embed|object)\b[^>]*\bsrc\s*=\s*["']([^"']+)/gi)]
    .map((m) => m[1])
    .concat([...html.matchAll(/<link\b(?![^>]*rel="canonical")[^>]*\bhref\s*=\s*["']([^"']+)/gi)].map((m) => m[1]));
  for (const url of fetched) assert.ok(url.startsWith('/') || url.startsWith('data:'), url);
  assert.doesNotMatch(html, /@import|url\(\s*["']?https?:/i);
  assert.doesNotMatch(script, /\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|new Image\(|importScripts/);
});

test('the game keeps nothing on the device and reads nothing from the address bar', () => {
  assert.doesNotMatch(script, /localStorage|sessionStorage|indexedDB|document\.cookie/);
  assert.doesNotMatch(script, /location\.(search|hash|href)|URLSearchParams|document\.referrer|postMessage|window\.name/);
  assert.doesNotMatch(script, /\beval\(|new Function\(|document\.write/);
});

test('vercel.json sets the security headers on every path, CSP as report-only', () => {
  const all = JSON.parse(read('vercel.json')).headers.find((h) => h.source === '/(.*)');
  const map = Object.fromEntries(all.headers.map((h) => [h.key, h.value]));
  assert.match(map['Strict-Transport-Security'], /max-age=\d{8}/);
  assert.equal(map['X-Content-Type-Options'], 'nosniff');
  assert.equal(map['X-Frame-Options'], 'DENY');
  assert.ok(map['Referrer-Policy']);
  assert.ok(map['Permissions-Policy'].includes('microphone=()'));
  const csp = map['Content-Security-Policy-Report-Only'];
  assert.ok(csp.includes("default-src 'none'"));
  assert.doesNotMatch(csp, /https?:|\*/);
  assert.equal(map['Content-Security-Policy'], undefined);
});

test('controls drawn as <div> or <canvas> have a role and a name', () => {
  for (const id of ['mAimLeft', 'mAimRight']) {
    assert.match(html, new RegExp(`id="${id}" role="button" aria-label="[^"]+"`), id);
  }
  for (const id of ['dCanvas', 'mobileRingCanvas', 'mobileFieldCanvas']) {
    assert.match(html, new RegExp(`<canvas id="${id}" role="img" aria-label="[^"]+"`), id);
  }
});

test('the 404 page is in Bulgarian, is not indexed and leads back to the game', () => {
  const page = read('404.html');
  assert.match(page, /<html lang="bg">/);
  assert.match(page, /<meta name="robots" content="noindex">/);
  assert.match(page, /<a href="\/">/);
  assert.doesNotMatch(page, /https?:|<script/);
});

test('notes and tests are not published with the game', () => {
  const ignored = read('.vercelignore').split('\n');
  for (const name of ['tests', 'security', '*.md', 'greptile.json']) assert.ok(ignored.includes(name), name);
});

test('the start screen says that nothing is collected', () => {
  assert.match(html, /Играта не събира данни/);
});
