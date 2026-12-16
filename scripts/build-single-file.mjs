// Builds dist/ first (npm run build), then inlines JS, CSS and the map images into ONE html file
// that can be opened by double-click or shared by e-mail:  npm run build:single  ->  KABOCHA.html
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);
const assets = new URL('assets/', dist);
const files = readdirSync(assets);
const js = readFileSync(new URL(files.find((f) => f.endsWith('.js')), assets), 'utf8');
const css = readFileSync(new URL(files.find((f) => f.endsWith('.css')), assets), 'utf8');
const dataUri = (name, mime) => `data:${mime};base64,${readFileSync(new URL(name, dist)).toString('base64')}`;
const jpg = dataUri('korea-travel-map.jpg', 'image/jpeg');
const svg = dataUri('korea-map.svg', 'image/svg+xml');
const favicon = dataUri('favicon.svg', 'image/svg+xml');

let html = readFileSync(new URL('index.html', dist), 'utf8');
const inlineJs = js
  .split('/korea-travel-map.jpg').join(jpg)
  .split('/korea-map.svg').join(svg)
  .replace(/<\/script/gi, '<\\/script');
const inlineCss = css.split('/korea-travel-map.jpg').join(jpg).split('/korea-map.svg').join(svg);

html = html
  .replace(/<script[^>]*src="[^"]*assets\/[^"]*"[^>]*><\/script>/, '')
  .replace(/<link[^>]*href="[^"]*assets\/[^"]*\.css"[^>]*>/, '')
  .replace(/<link rel="icon"[^>]*>/, `<link rel="icon" href="${favicon}" type="image/svg+xml">`)
  .replace('</head>', `<style>${inlineCss}</style></head>`)
  .replace('</body>', () => `<script type="module">${inlineJs}</script></body>`);

writeFileSync(new URL('../KABOCHA.html', import.meta.url), html);
console.log(`KABOCHA.html written (${(html.length / 1024).toFixed(0)} KB)`);
