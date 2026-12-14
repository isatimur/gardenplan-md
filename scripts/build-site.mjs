// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example in every theme
//   site/shots/<theme>.jpg                 the first plan sheet of the first example, per theme
//   site/shots/calendar|seeds|labels.jpg   the other sheets of the first example (default theme)
//   site/shots/ex-<example>.jpg            the first sheet of each example in its own theme
//   site/symbols.svg                       the plant symbols, for decoration on the page
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright and skill-kit; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPlan } from '../skills/gardenplan-md/scripts/lib/render.mjs';
import { validate } from '../skills/gardenplan-md/scripts/lib/validate.mjs';
import { symbolDefs } from '../skills/gardenplan-md/scripts/lib/symbols.mjs';
import { THEME_IDS, DEFAULT_THEME } from '../skills/gardenplan-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/gardenplan-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
rmSync(shotDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const pages = [];
const docs = {};
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  docs[name] = doc;
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderPlan(doc, { theme }));
    pages.push({ out, name, theme });
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

writeFileSync(path.join(site, 'symbols.svg'), symbolDefs().replace('class="gp-defs" ', '').replace('width="0" height="0" ', '') + '\n');
console.log('wrote site/symbols.svg');

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { withBrowser } = await import('skill-kit');
  const first = path.basename(examples.includes('front-bed.json') ? 'front-bed.json' : examples[0], '.json');
  await withBrowser(async ({ page, open }) => {
    const shoot = async (file, index, target) => {
      await open(file);
      const fit = await page.evaluate(() => document.documentElement.dataset.fit);
      if (fit !== 'ok') throw new Error(`${file}: the text does not fit the page`);
      const sheets = await page.$$('.sheet');
      await sheets[index].screenshot({ path: path.join(shotDir, target), type: 'jpeg', quality: 84 });
      console.log(`shot site/shots/${target}`);
    };
    for (const theme of THEME_IDS) await shoot(path.join(exDir, `${first}-${theme}.html`), 0, `${theme}.jpg`);
    const home = path.join(exDir, `${first}-${DEFAULT_THEME}.html`);
    await shoot(home, 1, 'calendar.jpg');
    await shoot(home, 2, 'seeds.jpg');
    await shoot(home, 3, 'labels.jpg');
    for (const name of Object.keys(docs)) {
      await shoot(path.join(exDir, `${name}-${docs[name].theme || DEFAULT_THEME}.html`), 0, `ex-${name}.jpg`);
    }
  }, { viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1.5 });
}
