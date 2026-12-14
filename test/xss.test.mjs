// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every text field, theme and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
// The check: the page has the same tags as the same garden with harmless text, one script, no on* attributes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderPlan, renderPreview } from '../skills/gardenplan-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/gardenplan-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/gardenplan-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '</text><script>alert(1)</script>',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** A garden whose every text field holds `t`. The plant name must match its placements. */
function garden(t, bedKind = 'rect') {
  const bed = bedKind === 'round' ? { name: t.bed, shape: 'round', diameter: 1.4 } : { name: t.bed, length: 2, width: 1 };
  return {
    title: t.title,
    subtitle: t.subtitle,
    unit: 'm',
    plants: [{ name: t.plant, spacing: 25, sow: [3, 4], harvest: '6-8', note: t.pnote }],
    beds: [{ ...bed, note: t.bnote, plants: [{ plant: t.plant, rows: 1 }] }],
  };
}
const BENIGN = { title: 'T', subtitle: 'S', plant: 'P', pnote: 'N', bed: 'B', bnote: 'M' };
const FIELDS = Object.keys(BENIGN);

const tagHistogram = (html) => {
  const h = {};
  for (const [, name] of html.matchAll(/<([a-z][a-z0-9]*)\b/gi)) h[name.toLowerCase()] = (h[name.toLowerCase()] || 0) + 1;
  return h;
};

function assertSafe(html, benign, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    // Look at attribute names only: drop quoted values, which hold escaped text.
    const bare = tag.replace(/"[^"]*"/g, '""');
    assert.doesNotMatch(bare, /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
    assert.doesNotMatch(bare, /javascript:/i, `${label}: javascript: URL in a tag`);
  }
  assert.deepEqual(tagHistogram(html), tagHistogram(benign), `${label}: the hostile text added or removed a tag`);
}

test('attack strings in every text field, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    for (const field of FIELDS) {
      const t = { ...BENIGN, [field]: attack };
      for (const kind of ['rect', 'round']) {
        for (const theme of THEME_IDS) {
          for (const paper of PAPER_IDS) {
            assertSafe(renderPlan(garden(t, kind), { theme, paper }), renderPlan(garden(BENIGN, kind), { theme, paper }), `${field}/${kind}/${theme}/${paper}: ${attack}`);
          }
        }
      }
    }
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const doc = { ...garden(BENIGN), lang: 'en" onload="alert(1)' };
  const html = renderPlan(doc);
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, renderPlan({ ...garden(BENIGN), lang: 'en' }), 'lang');
});

test('preview escapes too', () => {
  const t = { title: ATTACKS[0], subtitle: ATTACKS[1], plant: ATTACKS[2], pnote: ATTACKS[3], bed: ATTACKS[4], bnote: ATTACKS[5] };
  assertSafe(renderPreview(garden(t)), renderPreview(garden(BENIGN)), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261214;
  const CASES = 150;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const t = { title: text(12), subtitle: text(12), plant: text(8) + 'p', pnote: text(8), bed: text(8), bnote: text(8) };
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderPlan(garden(t, i % 2 ? 'round' : 'rect'), { theme }), renderPlan(garden(BENIGN, i % 2 ? 'round' : 'rect'), { theme }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, text ${JSON.stringify(t)})`;
      throw e;
    }
  }
});
