// What `npm run print-check` prints. The kit (skill-kit) does the rest:
// it opens each case in Chromium, prints it to PDF, and checks the page count and the text scale.
// A plan prints one page per bed, plus the calendar, the seed list and the labels.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPlan } from '../skills/gardenplan-md/scripts/lib/render.mjs';
import { validate } from '../skills/gardenplan-md/scripts/lib/validate.mjs';
import { PAPER_IDS } from '../skills/gardenplan-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/gardenplan-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function* cases() {
  const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
  for (const file of examples) {
    const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
    const { errors } = validate(doc);
    if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) {
        yield { name: `${path.basename(file, '.json')}-${theme}-${paper}`, html: renderPlan(doc, { theme, paper }), pages: doc.beds.length + 3 };
      }
    }
  }
}

// Below this the fit script has shrunk the text too far to read.
export const minScale = 0.7;

// Plan drawings are millimetres on the page, so they must stay inside their sheet and inside the plan box.
export async function measure(page) {
  const bad = await page.evaluate(() => {
    let n = 0;
    for (const svg of document.querySelectorAll('.plan-svg')) {
      const sheet = svg.closest('.sheet').getBoundingClientRect();
      const r = svg.getBoundingClientRect();
      if (r.left < sheet.left - 1 || r.right > sheet.right + 1 || r.bottom > sheet.bottom + 1) n++;
      const legend = svg.closest('.plan-body').querySelector('.legend').getBoundingClientRect();
      if (r.right > legend.left + 1 && r.left < legend.right - 1) n++;
    }
    return n;
  });
  return { ok: bad === 0, note: 'plan drawings inside their sheets, clear of the legend' };
}
