// Render a garden document to one self-contained HTML file, one printed sheet per page:
// a to-scale plan for each bed, the sowing calendar, the seed list and cut-out plant labels.
// A small inline script shrinks the text of a sheet until it fits (data-fit="ok" on <html>).

import { esc, langDir } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { symbolDefs, DEFAULT_SYMBOL } from './symbols.mjs';
import { layoutBed, countPlants, parseMonths, monthOrder, monthName, formatMonths } from './plan.mjs';

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d8d6cd;min-height:100vh;display:flex;flex-direction:column;align-items:center;gap:32px;padding:32px 16px}
.gp-defs{position:absolute;width:0;height:0;overflow:hidden}
.sheet{position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;display:flex;flex-direction:column;padding:12mm 13mm 9mm;
  font-size:calc(var(--scale,1) * 10pt);line-height:1.35;background:var(--paper);color:var(--ink);font-family:var(--body);overflow-wrap:anywhere;
  box-shadow:0 1px 2px rgba(0,0,0,.1),0 18px 44px rgba(0,0,0,.18)}
.s-head{flex:none;height:22mm;display:flex;justify-content:space-between;align-items:flex-start;gap:8mm}
.s-kicker{font-size:.8em;letter-spacing:.06em;color:var(--muted)}
.s-title{font-family:var(--display);font-size:2.5em;line-height:1.05;font-weight:var(--display-weight,600);color:var(--title,var(--ink))}
.s-meta{font-size:.82em;line-height:1.45;color:var(--muted);text-align:start;min-width:50mm}
.s-meta b{font-weight:600;color:var(--ink)}
.s-meta div{display:flex;gap:.5em}
.north{flex:none;width:9mm;height:12.6mm;fill:var(--ink);stroke:none}
.north text{font:700 7px var(--body);fill:var(--ink);text-anchor:middle}
.s-body{flex:1 1 auto;min-height:0;overflow:hidden}
.s-foot{flex:none;height:7mm;display:flex;justify-content:space-between;align-items:flex-end;font-size:.72em;letter-spacing:.04em;color:var(--muted)}
.plan-body{display:flex;gap:6mm;align-items:stretch}
.plan-fig{flex:none;direction:ltr;position:relative}
.plan-svg{display:block}
.plan-svg text{font-family:var(--body);font-size:3.1px;fill:var(--ink)}
.plan-svg .dim line,.plan-svg .dim path{stroke:var(--muted);stroke-width:.25;fill:none}
.plan-svg .dim text,.plan-svg .num{fill:var(--muted);text-anchor:middle}
.plan-svg .num{font-size:3px}
.plan-svg .bed{fill:var(--soil);stroke:var(--bed-line);stroke-width:.9}
.plan-svg .gridline{stroke:var(--grid);stroke-width:.3;fill:none}
.plan-svg .ring{fill:none;stroke:var(--ring);stroke-width:.2}
.plan-svg .bar-a{fill:var(--ink)}
.plan-svg .bar-b{fill:var(--paper);stroke:var(--ink);stroke-width:.3}
.plan-svg .bar-t{font-size:3px;text-anchor:middle}
.plan-svg .scale-t{font-size:3px;fill:var(--muted);text-anchor:start}
.legend{flex:1 1 auto;min-width:0;align-self:flex-start;background:var(--panel);border:.3mm solid var(--line);border-radius:var(--radius,1.2mm);padding:3.2mm 3.6mm}
.legend h2{font-family:var(--display);font-size:1.15em;font-weight:var(--display-weight,600);margin-bottom:2.2mm;padding-bottom:1.6mm;border-bottom:.3mm solid var(--line)}
.legend ul{list-style:none}
.legend li{display:flex;align-items:center;gap:2.6mm;padding:1.1mm 0}
.legend li+li{border-top:.2mm dotted var(--line)}
.sym{flex:none;width:8mm;height:8mm}
.lg-name{flex:1 1 auto;font-weight:600;min-width:0}
.lg-n{flex:none;font-size:.82em;color:var(--muted);text-align:end;font-variant-numeric:tabular-nums}
.lg-note{margin-top:3mm;font-size:.8em;color:var(--muted)}
.cal{width:100%;border-collapse:collapse;table-layout:fixed;margin-top:1mm}
.cal th,.cal td{padding:0;font-weight:500}
.cal thead th{font-size:.82em;color:var(--muted);text-align:center;padding-bottom:1.6mm;border-bottom:.3mm solid var(--line)}
.cal thead th:first-child{text-align:start;width:46mm}
.cal tbody th{text-align:start;font-weight:600;padding:var(--pad,1mm) 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:1.08em}
.cal tbody th .sym{width:7mm;height:7mm;vertical-align:middle;margin-inline-end:2.2mm}
.cal tbody td,.cal tbody th{border-bottom:.2mm dotted var(--line)}
.cal td{height:auto;vertical-align:middle}
.cal td i{display:block;height:var(--lane,1.35mm);margin:.4mm 0;background:transparent}
.cal td i.on.s{background:var(--bar-s)}
.cal td i.on.p{background:var(--bar-p)}
.cal td i.on.h{background:var(--bar-h)}
.cal td i.on:not(.b){margin-inline-start:-.3mm}
.cal td i.on:not(.e){margin-inline-end:-.3mm}
.cal td i.on.b{border-start-start-radius:1mm;border-end-start-radius:1mm;margin-inline-start:.4mm}
.cal td i.on.e{border-start-end-radius:1mm;border-end-end-radius:1mm;margin-inline-end:.4mm}
.keys{display:flex;gap:6mm;margin-top:4mm;font-size:.85em;color:var(--muted)}
.keys span{display:inline-flex;align-items:center;gap:1.8mm}
.keys i{display:inline-block;width:7mm;height:2.2mm;border-radius:1mm}
.keys .s{background:var(--bar-s)}.keys .p{background:var(--bar-p)}.keys .h{background:var(--bar-h)}
.cal-note{margin-top:2.4mm;font-size:.8em;color:var(--muted)}
.seeds{width:100%;border-collapse:collapse}
.seeds th,.seeds td{text-align:start;padding:1.5mm 2mm;border-bottom:.25mm solid var(--line);vertical-align:middle}
.seeds thead th{font-size:.78em;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);border-bottom:.45mm solid var(--ink)}
.seeds td.n{font-variant-numeric:tabular-nums;font-weight:600}
.seeds .sym{width:6mm;height:6mm;vertical-align:middle;margin-inline-end:2mm}
.seeds td:first-child{font-weight:600}
.labels{display:grid;grid-template-columns:repeat(6,1fr);gap:0;height:100%;align-content:start}
.label{position:relative;height:41mm;border:.25mm dashed var(--muted);margin:-.125mm;padding:3mm 2.6mm 2mm;display:flex;flex-direction:column;align-items:center;text-align:center;gap:1.1mm;background:var(--label,transparent)}
.label::before{content:"";position:absolute;top:1.6mm;inset-inline-start:50%;width:2.6mm;height:2.6mm;margin-inline-start:-1.3mm;border-radius:50%;border:.25mm solid var(--muted)}
.label .sym{width:14mm;height:14mm;margin-top:3mm}
.label b{font-family:var(--display);font-size:1.18em;line-height:1.1;font-weight:var(--display-weight,600);max-width:100%}
.label span{font-size:.74em;color:var(--muted);line-height:1.3}
.preview{display:flex;flex-direction:column;align-items:center;gap:10px}
.preview .zoom{zoom:.42}
.preview figcaption{font:500 15px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
@media print{
  html,body{width:var(--page-w)}
  body{background:none;padding:0;display:block;min-height:0}
  .sheet{box-shadow:none;height:calc(var(--h) - .4mm);break-after:page;page-break-after:always}
  .sheet:last-of-type{break-after:auto;page-break-after:auto}
}`;

// Shrink the text of a sheet in small steps until its body fits. Runs again after
// web fonts load and before printing. Sets data-fit on <html> for the checks.
const FIT_SCRIPT = `(function(){function fit(){var bad=0;document.querySelectorAll('.sheet').forEach(function(c){var b=c.querySelector('.s-body');var s=1;c.style.setProperty('--scale','1');function over(){return b&&(b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1);}while(over()&&s>0.56){s=Math.round((s-0.03)*100)/100;c.style.setProperty('--scale',String(s));}c.setAttribute('data-scale',String(s));if(over())bad++;});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

// ---------- small helpers ----------

const f = (v) => String(+v.toFixed(3));
const num = (v) => String(Math.round(v * 100) / 100);
const RATIOS = [1, 2, 2.5, 5, 8, 10, 12, 15, 20, 25, 30, 40, 50, 75, 100, 150, 200, 250, 300, 400, 500, 750, 1000];
const NICE = { m: [0.1, 0.25, 0.5, 1, 2, 5, 10, 20], ft: [0.5, 1, 2, 5, 10, 20, 50] };
const symOf = (plant) => plant.symbol || DEFAULT_SYMBOL;
const symbolSvg = (plant) => `<svg class="sym" viewBox="0 0 100 100" aria-hidden="true"><use href="#gp-${symOf(plant)}"/></svg>`;
const spacingText = (plant, unit) => `${num(plant.spacing)} ${unit === 'ft' ? 'in' : 'cm'}`;
const sizeText = (bed, unit) => (bed.shape === 'round' ? `Ø ${num(bed.diameter)} ${unit}` : `${num(bed.length)} × ${num(bed.width)} ${unit}`);
const areaText = (bed, unit) => {
  const a = bed.shape === 'round' ? Math.PI * (bed.diameter / 2) ** 2 : bed.length * bed.width;
  return unit === 'ft' ? `${num(a)} sq ft` : `${num(a)} m²`;
};

function pageParts(doc) {
  return {
    unit: doc.unit || 'm',
    grid: doc.grid || 'none',
    hemisphere: doc.hemisphere || 'north',
    lang: doc.lang || 'en',
  };
}

// ---------- the to-scale plan ----------

/** Plan geometry for a paper: the box the drawing may use, in mm. */
function planBox(paper) {
  return { w: paper.w - 26 - 76, h: paper.h - 21 - 22 - 7 - 4 };
}

/** Draw one bed to scale. All coordinates are millimetres on the printed page: 1 mm = ratio mm on the ground. */
export function planSvg(bed, layout, doc, paper) {
  const { unit, grid } = pageParts(doc);
  const box = planBox(paper);
  const sq = grid === 'square-foot';
  const margin = { l: 15, t: sq ? 17 : 13, r: 6, b: 17 };
  const maxW = box.w - margin.l - margin.r;
  const maxH = box.h - margin.t - margin.b;
  const ratio = RATIOS.find((r) => (layout.lenCm * 10) / r <= maxW && (layout.widCm * 10) / r <= maxH) || RATIOS[RATIOS.length - 1];
  const mm = (cm) => (cm * 10) / ratio;
  const bw = mm(layout.lenCm);
  const bh = mm(layout.widCm);
  const ox = margin.l + (maxW - bw) / 2;
  const oy = margin.t;
  const parts = [];

  // bed
  parts.push(
    layout.round
      ? `<circle class="bed" cx="${f(ox + bw / 2)}" cy="${f(oy + bh / 2)}" r="${f(bw / 2)}"/>`
      : `<rect class="bed" x="${f(ox)}" y="${f(oy)}" width="${f(bw)}" height="${f(bh)}" rx=".6"/>`,
  );

  // square-foot grid and its numbers
  if (sq) {
    const s = mm(layout.sqCm);
    for (let i = 0; i <= layout.cols; i++) parts.push(`<line class="gridline" x1="${f(ox + i * s)}" y1="${f(oy)}" x2="${f(ox + i * s)}" y2="${f(oy + layout.rows * s)}"/>`);
    for (let j = 0; j <= layout.rows; j++) parts.push(`<line class="gridline" x1="${f(ox)}" y1="${f(oy + j * s)}" x2="${f(ox + layout.cols * s)}" y2="${f(oy + j * s)}"/>`);
    for (let i = 0; i < layout.cols; i++) parts.push(`<text class="num" x="${f(ox + (i + 0.5) * s)}" y="${f(oy - 1.8)}">${i + 1}</text>`);
    for (let j = 0; j < layout.rows; j++) parts.push(`<text class="num" x="${f(ox - 2.2)}" y="${f(oy + (j + 0.5) * s + 1)}" style="text-anchor:end">${j + 1}</text>`);
  }

  // plants
  const byName = new Map(doc.plants.map((p) => [p.name, p]));
  for (const c of layout.cells) {
    const size = mm(c.size);
    const x = ox + mm(c.cx) - size / 2;
    const y = oy + mm(c.cy) - size / 2;
    if (!sq) parts.push(`<circle class="ring" cx="${f(x + size / 2)}" cy="${f(y + size / 2)}" r="${f(size / 2)}"/>`);
    const g = size * 0.94;
    parts.push(`<use class="pl" href="#gp-${symOf(byName.get(c.plant))}" x="${f(x + (size - g) / 2)}" y="${f(y + (size - g) / 2)}" width="${f(g)}" height="${f(g)}"/>`);
  }

  // dimension lines
  const dimY = oy - (sq ? 8.6 : 4.6);
  const dimX = ox - 8.8;
  const lenLabel = layout.round ? `Ø ${num(bed.diameter)} ${unit}` : `${num(bed.length)} ${unit}`;
  parts.push(
    `<g class="dim"><path d="M${f(ox)} ${f(dimY)}H${f(ox + bw)}M${f(ox)} ${f(dimY - 1.1)}V${f(dimY + 1.1)}M${f(ox + bw)} ${f(dimY - 1.1)}V${f(dimY + 1.1)}"/><text x="${f(ox + bw / 2)}" y="${f(dimY - 1.4)}">${esc(lenLabel)}</text></g>`,
  );
  if (!layout.round) {
    parts.push(
      `<g class="dim"><path d="M${f(dimX)} ${f(oy)}V${f(oy + bh)}M${f(dimX - 1.1)} ${f(oy)}H${f(dimX + 1.1)}M${f(dimX - 1.1)} ${f(oy + bh)}H${f(dimX + 1.1)}"/><text transform="translate(${f(dimX - 1.5)} ${f(oy + bh / 2)}) rotate(-90)">${esc(num(bed.width))} ${esc(unit)}</text></g>`,
    );
  }

  // scale bar: an exact length on the ground, drawn at an exact length on the page
  const unitCm = unit === 'ft' ? 30.48 : 100;
  const limit = (layout.lenCm / unitCm) * 0.5;
  const nice = NICE[unit].filter((n) => n <= limit).pop() || NICE[unit][0];
  const barCm = nice * unitCm;
  const bar = mm(barCm);
  const by = oy + bh + 7;
  parts.push(
    `<g class="scalebar" data-bar-cm="${f(barCm)}" data-bar-mm="${f(bar)}" data-ratio="${ratio}"><rect class="bar-a" x="${f(ox)}" y="${f(by)}" width="${f(bar / 2)}" height="1.6"/><rect class="bar-b" x="${f(ox + bar / 2)}" y="${f(by)}" width="${f(bar / 2)}" height="1.6"/>` +
      `<text class="bar-t" x="${f(ox)}" y="${f(by + 5)}">0</text><text class="bar-t" x="${f(ox + bar)}" y="${f(by + 5)}">${esc(num(nice))} ${esc(unit)}</text>` +
      `<text class="scale-t" x="${f(ox + bar + 9)}" y="${f(by + 1.6)}">Scale 1:${ratio}</text></g>`,
  );

  const label = `Plan of ${bed.name}, ${sizeText(bed, unit)}, scale 1:${ratio}`;
  return {
    ratio,
    svg: `<svg class="plan-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(box.w)} ${f(box.h)}" width="${f(box.w)}mm" height="${f(box.h)}mm" role="img" aria-label="${esc(label)}" data-ratio="${ratio}" data-bed-mm="${f(bw)}">${parts.join('')}</svg>`,
  };
}

// ---------- sheets ----------

const NORTH = '<svg class="north" viewBox="0 0 20 28" aria-hidden="true"><path d="M10 1L17 21L10 16.5L3 21Z"/><text x="10" y="28">N</text></svg>';

function sheet({ theme, paper, head, body, i, n, doc }) {
  return `<section class="sheet theme-${theme.id}" style="--w:${paper.w}mm;--h:${paper.h}mm" lang="${esc(doc.lang || 'en')}">
<header class="s-head">${head}</header>
<div class="s-body">${body}</div>
<footer class="s-foot"><span dir="auto">${esc(doc.title)}</span><span>Sheet ${i} of ${n}</span></footer>
</section>`;
}

const titleBlock = (doc, title) => `<div><p class="s-kicker" dir="auto">${esc(doc.subtitle || doc.title)}</p><h1 class="s-title" dir="auto">${esc(title)}</h1></div>`;

function planSheet(ctx, bed, k) {
  const { doc, paper } = ctx;
  const { unit, grid } = pageParts(doc);
  const layout = ctx.layouts[k];
  const { svg, ratio } = planSvg(bed, layout, doc, paper);
  const counts = countPlants(layout);
  const byName = new Map(doc.plants.map((p) => [p.name, p]));
  const sq = grid === 'square-foot';
  const items = bed.plants
    .map((place) => {
      const plant = byName.get(place.plant);
      const n = counts.get(place.plant) || 0;
      const lead = sq ? `${place.squares} ${unit === 'ft' ? 'sq ft' : 'squares'}` : `${place.rows} ${place.rows === 1 ? 'row' : 'rows'}`;
      return `<li>${symbolSvg(plant)}<span class="lg-name" dir="auto">${esc(plant.name)}</span><span class="lg-n" dir="ltr">${lead} · ${n} plants</span></li>`;
    })
    .join('');
  const gridText = sq ? `${unit === 'ft' ? '1 ft' : '30 cm'} squares (square-foot plan)` : 'Plants at their spacing';
  const meta = `<div class="s-meta"><div><b>Bed:</b><span dir="auto">${esc(bed.name)}</span></div><div><b>Size:</b><span dir="ltr">${esc(sizeText(bed, unit))} (${esc(areaText(bed, unit))})</span></div><div><b>Grid:</b><span dir="ltr">${esc(gridText)}</span></div></div>`;
  const head = `${titleBlock(doc, bed.name)}${meta}${NORTH}`;
  const note = bed.note ? `<p class="lg-note" dir="auto">${esc(bed.note)}</p>` : '';
  const body = `<div class="plan-body"><div class="plan-fig">${svg}</div><aside class="legend"><h2>Plants</h2><ul>${items}</ul>${note}</aside></div>`;
  return { ratio, html: sheet({ ...ctx.sheetArgs, head, body, i: k + 1 }) };
}

function calendarSheet(ctx, i) {
  const { doc } = ctx;
  const { lang, hemisphere, unit } = pageParts(doc);
  const order = monthOrder(hemisphere);
  const head = `${titleBlock(doc, 'Sowing calendar')}<div class="s-meta"><div><b>Hemisphere:</b><span>${hemisphere === 'south' ? 'Southern, the year starts in July' : 'Northern, the year starts in January'}</span></div></div>`;
  const rows = doc.plants
    .map((plant) => {
      const lanes = { s: parseMonths(plant.sow) || [], p: parseMonths(plant.plantOut) || [], h: parseMonths(plant.harvest) || [] };
      const cells = order
        .map((m, idx) => {
          const stripes = ['s', 'p', 'h']
            .map((k) => {
              const set = lanes[k];
              if (!set.includes(m)) return `<i class="${k}"></i>`;
              const prev = idx > 0 && set.includes(order[idx - 1]);
              const next = idx < 11 && set.includes(order[idx + 1]);
              return `<i class="${k} on${prev ? '' : ' b'}${next ? '' : ' e'}"></i>`;
            })
            .join('');
          return `<td>${stripes}</td>`;
        })
        .join('');
      return `<tr><th scope="row" dir="auto">${symbolSvg(plant)}${esc(plant.name)}</th>${cells}</tr>`;
    })
    .join('');
  const heads = order.map((m) => `<th scope="col">${esc(monthName(lang, m))}</th>`).join('');
  const n = doc.plants.length;
  const lane = n <= 8 ? 2.6 : n <= 14 ? 1.7 : 1.1;
  const pad = n <= 8 ? 2.2 : n <= 14 ? 1.2 : 0.5;
  const body = `<table class="cal" style="--lane:${lane}mm;--pad:${pad}mm"><thead><tr><th scope="col">Plant</th>${heads}</tr></thead><tbody>${rows}</tbody></table>
<div class="keys"><span><i class="s"></i>Sow</span><span><i class="p"></i>Plant out</span><span><i class="h"></i>Harvest</span></div>
<p class="cal-note">The months come from your plant list. Check them against your own climate.</p>`;
  return sheet({ ...ctx.sheetArgs, head, body, i });
}

function seedSheet(ctx, i) {
  const { doc } = ctx;
  const { unit, lang } = pageParts(doc);
  const totals = new Map();
  for (const l of ctx.layouts) for (const [name, n] of countPlants(l)) totals.set(name, (totals.get(name) || 0) + n);
  const rows = doc.plants
    .map((p) => {
      const n = totals.get(p.name) || 0;
      const cell = (months) => `<td dir="auto">${esc(formatMonths(parseMonths(months), lang) || '–')}</td>`;
      return `<tr><td dir="auto">${symbolSvg(p)}${esc(p.name)}</td><td class="n">${n || '–'}</td><td dir="ltr">${esc(spacingText(p, unit))}</td>${cell(p.sow)}${cell(p.plantOut)}${cell(p.harvest)}</tr>`;
    })
    .join('');
  const all = [...totals.values()].reduce((a, b) => a + b, 0);
  const head = `${titleBlock(doc, 'Seed list')}<div class="s-meta"><div><b>Plants in all beds:</b><span>${all}</span></div></div>`;
  const body = `<table class="seeds"><thead><tr><th>Plant</th><th>Plants</th><th>Spacing</th><th>Sow</th><th>Plant out</th><th>Harvest</th></tr></thead><tbody>${rows}</tbody></table>`;
  return sheet({ ...ctx.sheetArgs, head, body, i });
}

function labelSheet(ctx, i) {
  const { doc } = ctx;
  const { unit, lang } = pageParts(doc);
  const cards = doc.plants
    .map((p) => {
      const sow = formatMonths(parseMonths(p.sow), lang);
      const harvest = formatMonths(parseMonths(p.harvest), lang);
      return `<div class="label">${symbolSvg(p)}<b dir="auto">${esc(p.name)}</b><span dir="auto">${esc(spacingText(p, unit))} apart${sow ? `<br>Sow ${esc(sow)}` : ''}${harvest ? `<br>Harvest ${esc(harvest)}` : ''}${p.note ? `<br><em dir="auto">${esc(p.note)}</em>` : ''}</span></div>`;
    })
    .join('');
  const head = `${titleBlock(doc, 'Plant labels')}<div class="s-meta"><div><b>Cut along the dashed lines.</b></div></div>`;
  return sheet({ ...ctx.sheetArgs, head, body: `<div class="labels">${cards}</div>`, i });
}

function context(doc, theme, paper) {
  const { unit, grid } = pageParts(doc);
  const layouts = doc.beds.map((b) => layoutBed(b, doc.plants, { unit, grid }));
  const n = doc.beds.length + 3;
  return { doc, theme, paper, layouts, sheetArgs: { theme, paper, doc, n } };
}

/** All the sheets of a plan: one per bed, then the calendar, the seed list and the labels. */
function sheets(doc, theme, paper) {
  const ctx = context(doc, theme, paper);
  const out = doc.beds.map((b, k) => planSheet(ctx, b, k).html);
  const m = doc.beds.length;
  out.push(calendarSheet(ctx, m + 1), seedSheet(ctx, m + 2), labelSheet(ctx, m + 3));
  return out;
}

function page({ doc, themes, paper, body, webfonts }) {
  const lang = doc.lang || 'en';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
:root{--page-w:${paper.w}mm;--page-h:${paper.h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${symbolDefs()}
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Render the whole plan, ready to print. Options override the document's theme and paper. */
export function renderPlan(doc, { theme, paper, webfonts = true } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  return page({ doc, themes: [t], paper: p, body: sheets(doc, t, p).join('\n'), webfonts });
}

/** The first bed's plan in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS, paper, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const body = list
    .map((t) => `<figure class="preview"><div class="zoom">${sheets(doc, t, p)[0]}</div><figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  return page({ doc, themes: list, paper: p, body, webfonts });
}
