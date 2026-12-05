// Writes a static HTML file for every content route, plus sitemap.xml.
// Runs after `vite build` and `vite build --ssr src/entry-server.tsx`.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const ssr = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);
const { render, allStaticPaths, getRouteMeta, fullTitle, SITE, GUIDES } = ssr;

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function setAttr(html, re, value) {
  if (!re.test(html)) throw new Error(`prerender: pattern not found in index.html: ${re}`);
  return html.replace(re, (_m, pre, post) => `${pre}${esc(value)}${post}`);
}

const today = new Date().toISOString().slice(0, 10);
const sitemap = [];

for (const route of allStaticPaths()) {
  const meta = getRouteMeta(route);
  const url = `${SITE}${route === '/' ? '/' : route}`;
  const title = fullTitle(meta);
  let html = template;

  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  html = setAttr(html, /(<meta name="description" content=")[^"]*(")/, meta.description);
  html = setAttr(html, /(<link rel="canonical" href=")[^"]*(")/, url);
  html = setAttr(html, /(<meta property="og:url" content=")[^"]*(")/, url);
  html = setAttr(html, /(<meta property="og:title" content=")[^"]*(")/, title);
  html = setAttr(html, /(<meta property="og:description" content=")[^"]*(")/, meta.description);
  html = setAttr(html, /(<meta name="twitter:url" content=")[^"]*(")/, url);
  html = setAttr(html, /(<meta name="twitter:title" content=")[^"]*(")/, title);
  html = setAttr(html, /(<meta name="twitter:description" content=")[^"]*(")/, meta.description);
  if (route.startsWith('/guides/')) html = html.replace('<meta property="og:type" content="website" />', '<meta property="og:type" content="article" />');

  const ld = meta.jsonLd ? `<script type="application/ld+json">${JSON.stringify(meta.jsonLd)}</script>` : '';
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, ld);

  const body = render(route);
  if (!html.includes('<div id="root"></div>')) throw new Error('prerender: #root not found');
  html = html.replace('<div id="root"></div>', `<div id="root">${body}</div>`);

  const outFile = route === '/' ? path.join(dist, 'index.html') : path.join(dist, `${route.slice(1)}.html`);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, html);

  const guide = route.startsWith('/guides/') ? GUIDES.find((g) => `/guides/${g.slug}` === route) : null;
  const priority = route === '/' ? '1.0' : route.startsWith('/guides') ? '0.8' : route.startsWith('/drills') || route.startsWith('/tools') ? '0.7' : '0.4';
  sitemap.push(`  <url>\n    <loc>${url}</loc>\n    <lastmod>${guide ? guide.updated : today}</lastmod>\n    <priority>${priority}</priority>\n  </url>`);
}

fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.join('\n')}\n</urlset>\n`,
);
fs.rmSync(ssrDir, { recursive: true, force: true });
console.log(`prerendered ${sitemap.length} pages + sitemap.xml`);
