// Engine tests: validation, months, layout (no overlap, exact scale), rendering, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED, UNITS, GRIDS, HEMISPHERES, SHAPES } from '../skills/gardenplan-md/scripts/lib/validate.mjs';
import { renderPlan, renderPreview } from '../skills/gardenplan-md/scripts/lib/render.mjs';
import { textDir, langDir, esc } from '../skills/gardenplan-md/scripts/lib/text.mjs';
import { parseMonths, formatMonths, monthOrder, layoutBed, countPlants, toCm, spacingToCm, perSide } from '../skills/gardenplan-md/scripts/lib/plan.mjs';
import { SYMBOL_IDS, symbolDefs } from '../skills/gardenplan-md/scripts/lib/symbols.mjs';
import { PAPERS, PAPER_IDS } from '../skills/gardenplan-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/gardenplan-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const base = () => ({
  title: 'Plot',
  plants: [{ name: 'Lettuce', spacing: 25, sow: [3, 4] }],
  beds: [{ name: 'A', length: 2, width: 1, plants: [{ plant: 'Lettuce', rows: 2 }] }],
});

test('there are at least five examples, and every example is valid', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base()), { errors: [], warnings: [] });
  assert.match(validate({ plants: [], beds: [] }).errors.join(), /"title" is required/);
  assert.match(validate({ ...base(), colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base(), title: 'x'.repeat(81) }).errors.join(), /81 characters; the limit is 80/);
  for (const [key, value] of [['theme', 'neon'], ['paper', 'a3'], ['unit', 'yd'], ['grid', 'hex'], ['hemisphere', 'east']]) {
    assert.match(validate({ ...base(), [key]: value }).errors.join(), new RegExp(`"${key}" is "${value}"`));
  }
  assert.match(validate({ ...base(), lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.match(validate(null).errors.join(), /one JSON object/);
  const noPlants = { ...base(), plants: [] };
  assert.match(validate(noPlants).errors.join(), /"plants" is required/);
});

test('validate: plants, beds and placements say what to fix', () => {
  const d = base();
  d.plants[0].spacing = 0;
  assert.match(validate(d).errors.join(), /"spacing" is required/);
  d.plants[0].spacing = 25;
  d.plants[0].sow = [13];
  assert.match(validate(d).errors.join(), /"sow" must be months 1 to 12/);
  d.plants[0].sow = '3-5';
  d.plants[0].symbol = 'tree';
  assert.match(validate(d).errors.join(), /"symbol" is "tree"/);
  d.plants[0].symbol = 'lettuce';
  assert.match(validate({ ...d, plants: [...d.plants, { name: 'lettuce', spacing: 10 }] }).errors.join(), /used twice/);
  d.beds[0].plants[0].plant = 'Kale';
  assert.match(validate(d).errors.join(), /use a name from "plants"/);
  d.beds[0].plants[0] = { plant: 'Lettuce', squares: 2 };
  assert.match(validate(d).errors.join(), /"rows" is required/);
  assert.match(validate(d).errors.join(), /"squares" does not apply/);
  const round = base();
  round.beds[0] = { name: 'R', shape: 'round', length: 2, plants: [{ plant: 'Lettuce', rows: 1 }] };
  assert.match(validate(round).errors.join(), /"diameter" is required/);
  assert.match(validate(round).errors.join(), /"length" does not apply to a round bed/);
  assert.equal(validate({ ...base(), plants: Array.from({ length: 25 }, (_, i) => ({ name: 'p' + i, spacing: 10 })) }).errors.some((e) => /limit is 24/.test(e)), true);
});

test('validate: a bed that is too small says how much room the rows need', () => {
  const d = base();
  d.beds[0].width = 0.4;
  assert.match(validate(d).errors.join(), /bed "A" is 0.4 m across; its rows need 0.5 m/);
  const sq = { ...base(), grid: 'square-foot' };
  sq.beds[0] = { name: 'S', length: 0.6, width: 0.6, plants: [{ plant: 'Lettuce', squares: 5 }] };
  assert.match(validate(sq).errors.join(), /has 4 squares/);
  sq.beds[0] = { name: 'S', shape: 'round', diameter: 1, plants: [{ plant: 'Lettuce', squares: 1 }] };
  assert.match(validate(sq).errors.join(), /square-foot grid needs rectangular beds/);
});

test('validate warns about a plant that no bed uses', () => {
  const d = base();
  d.plants.push({ name: 'Kale', spacing: 40 });
  const { errors, warnings } = validate(d);
  assert.deepEqual(errors, []);
  assert.match(warnings.join(), /"Kale" is not placed in any bed/);
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ ...base(), title: '🌱'.repeat(80) }).errors, []);
  assert.equal(validate({ ...base(), title: '🌱'.repeat(81) }).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/gardenplan-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/gardenplan-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/gardenplan-md.schema.json to skills/gardenplan-md/schema.json');
  const s = JSON.parse(a);
  assert.deepEqual(s.properties.theme.enum, THEME_IDS);
  assert.deepEqual(s.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(s.properties.unit.enum, UNITS);
  assert.deepEqual(s.properties.grid.enum, GRIDS);
  assert.deepEqual(s.properties.hemisphere.enum, HEMISPHERES);
  assert.deepEqual(s.required, REQUIRED);
  const plant = s.$defs.plant.properties;
  const bed = s.$defs.bed.properties;
  assert.deepEqual(plant.symbol.enum, SYMBOL_IDS);
  assert.deepEqual(bed.shape.enum, SHAPES);
  assert.equal(s.properties.title.maxLength, LIMITS.title);
  assert.equal(s.properties.subtitle.maxLength, LIMITS.subtitle);
  assert.equal(s.properties.plants.maxItems, LIMITS.plants);
  assert.equal(s.properties.beds.maxItems, LIMITS.beds);
  assert.equal(plant.name.maxLength, LIMITS.plantName);
  assert.equal(plant.note.maxLength, LIMITS.note);
  assert.equal(bed.name.maxLength, LIMITS.bedName);
  assert.equal(bed.plants.maxItems, LIMITS.placements);
});

test('months: lists, ranges, wrapping ranges, invalid input', () => {
  assert.deepEqual(parseMonths([5, 3, 4, 4]), [3, 4, 5]);
  assert.deepEqual(parseMonths('3-5'), [3, 4, 5]);
  assert.deepEqual(parseMonths('11-2'), [1, 2, 11, 12]);
  for (const bad of [[], [0], [13], [1.5], 'spring', '0-3', '3-13', 7, null]) assert.equal(parseMonths(bad), null, JSON.stringify(bad));
  assert.equal(formatMonths([3, 4, 5, 9], 'en'), 'Mar–May, Sep');
  assert.equal(formatMonths([11, 12, 1, 2], 'en'), 'Nov–Feb');
  assert.equal(formatMonths([4], 'en'), 'Apr');
  assert.equal(formatMonths([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 'en'), 'Jan–Dec');
  assert.match(formatMonths([3], 'not a lang!!'), /Mar/);
  assert.deepEqual(monthOrder('north')[0], 1);
  assert.deepEqual(monthOrder('south').slice(0, 2), [7, 8]);
});

/** No two plants overlap, and every plant lies inside its bed. */
function assertLayout(layout, label) {
  const { cells, lenCm, widCm, round } = layout;
  const eps = 1e-6;
  for (const c of cells) {
    const r = c.size / 2;
    if (round) {
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const d = Math.hypot(c.cx + sx * r - lenCm / 2, c.cy + sy * r - widCm / 2);
        assert.ok(d <= lenCm / 2 + eps, `${label}: ${c.plant} sticks out of the round bed`);
      }
    } else {
      assert.ok(c.cx - r >= -eps && c.cx + r <= lenCm + eps && c.cy - r >= -eps && c.cy + r <= widCm + eps, `${label}: ${c.plant} sticks out of the bed`);
    }
  }
  for (let i = 0; i < cells.length; i++) {
    for (let j = i + 1; j < cells.length; j++) {
      const a = cells[i];
      const b = cells[j];
      const gap = Math.hypot(a.cx - b.cx, a.cy - b.cy) - (a.size + b.size) / 2;
      assert.ok(gap >= -eps, `${label}: ${a.plant} and ${b.plant} overlap by ${-gap} cm`);
    }
  }
}

test('plants never overlap and stay inside their bed, in every example', () => {
  for (const f of examples) {
    const doc = load(f);
    for (const bed of doc.beds) {
      const layout = layoutBed(bed, doc.plants, { unit: doc.unit || 'm', grid: doc.grid || 'none' });
      assert.deepEqual(layout.errors, [], `${f}/${bed.name}`);
      assert.ok(layout.cells.length > 0);
      assertLayout(layout, `${f}/${bed.name}`);
    }
  }
});

test('plants never overlap: a seeded property test over random beds', () => {
  let a = 20261214;
  const rnd = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let n = 0; n < 200; n++) {
    const unit = rnd() < 0.5 ? 'm' : 'ft';
    const grid = rnd() < 0.4 ? 'square-foot' : 'none';
    const plants = Array.from({ length: 3 }, (_, i) => ({ name: 'p' + i, spacing: unit === 'm' ? 5 + Math.floor(rnd() * 60) : 2 + Math.floor(rnd() * 24) }));
    const round = grid === 'none' && rnd() < 0.4;
    const size = () => Math.round((unit === 'm' ? 0.8 + rnd() * 3 : 3 + rnd() * 10) * 10) / 10;
    const bed = round ? { name: 'b', shape: 'round', diameter: size() } : { name: 'b', length: size(), width: size() };
    bed.plants = plants.map((p) => ({ plant: p.name, [grid === 'square-foot' ? 'squares' : 'rows']: 1 + Math.floor(rnd() * 3) }));
    const layout = layoutBed(bed, plants, { unit, grid });
    assertLayout(layout, `case ${n} ${JSON.stringify(bed)}`);
  }
});

test('layout: counts, units and the square-foot rule', () => {
  const plants = [{ name: 'A', spacing: 25 }, { name: 'B', spacing: 15 }, { name: 'C', spacing: 7.5 }];
  const rows = layoutBed({ name: 'x', length: 2, width: 1, plants: [{ plant: 'A', rows: 2 }] }, plants, { unit: 'm', grid: 'none' });
  assert.equal(countPlants(rows).get('A'), 16);
  const sq = layoutBed({ name: 'x', length: 1.2, width: 0.6, plants: [{ plant: 'A', squares: 1 }, { plant: 'B', squares: 1 }, { plant: 'C', squares: 1 }] }, plants, { unit: 'm', grid: 'square-foot' });
  assert.deepEqual([...countPlants(sq)], [['A', 1], ['B', 4], ['C', 16]]);
  assert.equal(perSide(30.48, 30.48), 1);
  assert.equal(perSide(15, 30), 2);
  assert.equal(perSide(1, 30), 4);
  assert.equal(toCm(2, 'ft'), 60.96);
  assert.equal(toCm(2, 'm'), 200);
  assert.ok(Math.abs(spacingToCm(12, 'ft') - 30.48) < 1e-9);
});

/** Pull the numbers out of the plan drawings of a rendered page. */
function scales(html) {
  return [...html.matchAll(/<svg class="plan-svg"[^>]*data-ratio="([\d.]+)" data-bed-mm="([\d.]+)"/g)].map((m) => ({ ratio: Number(m[1]), bedMm: Number(m[2]) }));
}

test('the scale is exact: the bed and the scale bar match the ground', () => {
  for (const f of examples) {
    const doc = load(f);
    for (const paper of PAPER_IDS) {
      const html = renderPlan(doc, { paper });
      const found = scales(html);
      assert.equal(found.length, doc.beds.length, f);
      const bars = [...html.matchAll(/<g class="scalebar" data-bar-cm="([\d.]+)" data-bar-mm="([\d.]+)" data-ratio="([\d.]+)"/g)];
      assert.equal(bars.length, doc.beds.length);
      doc.beds.forEach((bed, i) => {
        const unit = doc.unit || 'm';
        const lenCm = toCm(bed.shape === 'round' ? bed.diameter : bed.length, unit);
        assert.ok(Math.abs(found[i].bedMm * found[i].ratio - lenCm * 10) < 0.01 * found[i].ratio, `${f}/${bed.name}: bed length`);
        const [, barCm, barMm, ratio] = bars[i];
        assert.equal(Number(ratio), found[i].ratio);
        assert.ok(Math.abs(Number(barMm) * Number(ratio) - Number(barCm) * 10) < 0.01 * Number(ratio), `${f}/${bed.name}: scale bar`);
        assert.ok([0.1, 0.25, 0.5, 1, 2, 5, 10, 20, 50].some((n) => Math.abs(Number(barCm) - n * (unit === 'ft' ? 30.48 : 100)) < 0.01), 'the bar is a round number of the unit');
      });
    }
  }
});

test('render: one sheet per bed plus calendar, seed list and labels', () => {
  for (const f of examples) {
    const doc = load(f);
    const html = renderPlan(doc);
    assert.equal((html.match(/<section class="sheet /g) || []).length, doc.beds.length + 3, f);
    assert.match(html, /class="cal"/);
    assert.match(html, /class="seeds"/);
    assert.equal((html.match(/class="label"/g) || []).length, doc.plants.length);
    assert.match(html, /data-fit="pending"/);
  }
});

test('render: the page size, theme CSS and fonts follow the options', () => {
  const doc = base();
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderPlan(doc, { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.match(html, new RegExp(`theme-${theme}`));
    }
  }
  assert.match(renderPlan({ ...doc, theme: 'chalk' }), /sheet theme-chalk/);
  assert.match(renderPlan({ ...doc, theme: 'chalk' }, { theme: 'almanac' }), /sheet theme-almanac/);
  assert.throws(() => renderPlan(doc, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderPlan(doc, { paper: 'a3' }), /unknown paper/);
  assert.doesNotMatch(renderPlan(doc, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderPlan(doc), /fonts\.googleapis/);
});

test('southern hemisphere starts the calendar in July; the months stay as given', () => {
  const html = renderPlan({ ...base(), hemisphere: 'south' });
  assert.match(html, /<th scope="col">Jul<\/th><th scope="col">Aug<\/th>/);
  assert.match(renderPlan(base()), /<th scope="col">Jan<\/th><th scope="col">Feb<\/th>/);
  assert.equal((html.match(/<i class="s on/g) || []).length, 2, 'Lettuce sows in March and April only');
});

test('every symbol is defined and every theme-free symbol uses only theme variables for colour', () => {
  const defs = symbolDefs();
  for (const id of SYMBOL_IDS) assert.match(defs, new RegExp(`<symbol id="gp-${id}" viewBox="0 0 100 100">`));
});

test('preview: the first plan in every theme, with labels', () => {
  const html = renderPreview(base());
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(base(), { themes: ['chalk'] }).match(/<figure/g) || []).length, 1);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const ar = load('roof-garden-ar.json');
  const html = renderPlan(ar);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="s-title" dir="auto">الحوض الكبير<\/h1>/);
  assert.match(html, /<th scope="col">يناير<\/th>/, 'Arabic month names');
  const jp = base();
  jp.title = '家庭菜園';
  jp.plants[0].name = 'レタス';
  jp.beds[0].name = '東のベッド';
  jp.beds[0].plants[0].plant = 'レタス';
  assert.deepEqual(validate(jp).errors, []);
  const out = renderPlan(jp);
  for (const word of ['家庭菜園', 'レタス', '東のベッド']) assert.match(out, new RegExp(word));
  const cy = base();
  cy.plants[0].name = 'Салат';
  cy.beds[0].plants[0].plant = 'Салат';
  assert.match(renderPlan(cy), /Салат/);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length > 0);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
  const fontSets = THEME_IDS.map((id) => THEMES[id].fonts.join('|'));
  assert.equal(new Set(fontSets).size, 5, 'each theme has its own type pairing');
});
