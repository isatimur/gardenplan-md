// Garden maths: months, units and bed layout. No drawing here.
// The engine uses only the months and spacings the user gives. It invents none.

export const CM_PER_FT = 30.48;
export const CM_PER_IN = 2.54;
const EPS = 1e-6;

export const toCm = (v, unit) => (unit === 'ft' ? v * CM_PER_FT : v * 100);
export const spacingToCm = (v, unit) => (unit === 'ft' ? v * CM_PER_IN : v);
/** One square of a square-foot grid, in cm: 1 ft, or 30 cm when the beds are in metres. */
export const squareCm = (unit) => (unit === 'ft' ? CM_PER_FT : 30);

// ---------- months ----------

/** Months as a sorted list of 1..12, from [3,4,5] or "3-5" (a range may wrap: "11-2"). Null when invalid. */
export function parseMonths(v) {
  if (Array.isArray(v)) {
    if (!v.length || v.length > 12 || !v.every((m) => Number.isInteger(m) && m >= 1 && m <= 12)) return null;
    return [...new Set(v)].sort((a, b) => a - b);
  }
  if (typeof v === 'string') {
    const m = /^\s*(\d{1,2})\s*-\s*(\d{1,2})\s*$/.exec(v);
    if (!m) return null;
    const a = Number(m[1]);
    const b = Number(m[2]);
    if (a < 1 || a > 12 || b < 1 || b > 12) return null;
    const out = [];
    for (let i = a; ; i = (i % 12) + 1) {
      out.push(i);
      if (i === b) break;
    }
    return out.sort((x, y) => x - y);
  }
  return null;
}

/** Month order of the calendar. Southern years start in July so a growing season stays in one piece. */
export const monthOrder = (hemisphere) => (hemisphere === 'south' ? [7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);

/** Short month name in the document language; falls back to English. */
export function monthName(lang, m) {
  for (const l of [lang, 'en']) {
    try {
      return new Intl.DateTimeFormat(l, { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, m - 1, 1)));
    } catch {
      /* try the next language */
    }
  }
  return String(m);
}

/** "Mar–May, Sep": the months as runs, joined across the year end. */
export function formatMonths(months, lang) {
  if (!months || !months.length) return '';
  const set = new Set(months);
  if (set.size === 12) return monthName(lang, 1) + '–' + monthName(lang, 12);
  const start = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].find((m) => !set.has(m));
  const order = Array.from({ length: 12 }, (_, i) => ((start + i) % 12) + 1);
  const runs = [];
  let run = null;
  for (const m of order) {
    if (set.has(m)) {
      if (run) run[1] = m;
      else runs.push((run = [m, m]));
    } else run = null;
  }
  return runs.map(([a, b]) => (a === b ? monthName(lang, a) : `${monthName(lang, a)}–${monthName(lang, b)}`)).join(', ');
}

// ---------- layout ----------

/** Plants per side inside one square: 1, 2, 3 or 4. 30 cm gives 1, 15 cm gives 2 (4 plants), 10 cm gives 3 (9). */
export const perSide = (spacingCm, sqCm) => Math.max(1, Math.min(4, Math.floor(sqCm / spacingCm + EPS)));

/**
 * Place the plants of one bed. Returns { cells, errors, lenCm, widCm, cols, rows, sqCm }.
 * x runs along the length, y across the width; every number is in cm from the bed's top-left corner.
 * A cell is { plant, cx, cy, size, row?, col? }: a plant centred at (cx, cy) that owns a size x size square.
 * Cells never overlap, so plants never do.
 */
export function layoutBed(bed, plants, { unit, grid }) {
  const errors = [];
  const cells = [];
  const round = bed.shape === 'round';
  const lenCm = toCm(round ? bed.diameter : bed.length, unit);
  const widCm = toCm(round ? bed.diameter : bed.width, unit);
  const sqCm = squareCm(unit);
  const find = (name) => plants.find((p) => p.name === name);
  const out = { cells, errors, lenCm, widCm, round, cols: 0, rows: 0, sqCm };

  if (grid === 'square-foot') {
    if (round) {
      errors.push(`bed "${bed.name}" is round; the square-foot grid needs rectangular beds`);
      return out;
    }
    const cols = Math.floor(lenCm / sqCm + EPS);
    const rows = Math.floor(widCm / sqCm + EPS);
    out.cols = cols;
    out.rows = rows;
    let next = 0;
    for (const place of bed.plants || []) {
      const plant = find(place.plant);
      if (!plant) continue;
      const k = perSide(spacingToCm(plant.spacing, unit), sqCm);
      const size = sqCm / k;
      for (let s = 0; s < place.squares; s++, next++) {
        if (next >= cols * rows) {
          errors.push(`bed "${bed.name}" has ${cols * rows} squares; the plants need more (${place.plant} runs past the end)`);
          return out;
        }
        const col = next % cols;
        const row = Math.floor(next / cols);
        for (let j = 0; j < k; j++) {
          for (let i = 0; i < k; i++) {
            cells.push({ plant: plant.name, cx: col * sqCm + (i + 0.5) * size, cy: row * sqCm + (j + 0.5) * size, size, row, col });
          }
        }
      }
    }
    return out;
  }

  // The rows are centred across the bed, so a round bed gives each row its widest chord.
  let total = 0;
  for (const place of bed.plants || []) {
    const plant = find(place.plant);
    if (plant) total += place.rows * spacingToCm(plant.spacing, unit);
  }
  if (total > widCm + EPS) {
    const need = (unit === 'ft' ? total / CM_PER_FT : total / 100).toFixed(2).replace(/\.?0+$/, '');
    errors.push(`bed "${bed.name}" is ${round ? bed.diameter : bed.width} ${unit} across; its rows need ${need} ${unit}`);
    return out;
  }
  let y = (widCm - total) / 2;
  for (const place of bed.plants || []) {
    const plant = find(place.plant);
    if (!plant) continue;
    const sp = spacingToCm(plant.spacing, unit);
    for (let r = 0; r < place.rows; r++) {
      const top = y;
      y += sp;
      let usable = lenCm;
      let x0;
      if (round) {
        const R = lenCm / 2;
        const far = Math.max(Math.abs(top - R), Math.abs(y - R));
        usable = R * R - far * far > 0 ? 2 * Math.sqrt(R * R - far * far) : 0;
      }
      const n = Math.floor(usable / sp + EPS);
      if (n < 1) {
        errors.push(`bed "${bed.name}": no room for a row of ${place.plant} at that point of the round bed`);
        return out;
      }
      x0 = round ? lenCm / 2 - (n * sp) / 2 : (lenCm - n * sp) / 2;
      for (let i = 0; i < n; i++) cells.push({ plant: plant.name, cx: x0 + (i + 0.5) * sp, cy: top + sp / 2, size: sp });
    }
  }
  return out;
}

/** How many of each plant a layout holds. */
export function countPlants(layout) {
  const counts = new Map();
  for (const c of layout.cells) counts.set(c.plant, (counts.get(c.plant) || 0) + 1);
  return counts;
}
