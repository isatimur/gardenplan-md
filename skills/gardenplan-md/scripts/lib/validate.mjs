// Validate a garden document. Zero dependencies: this mirrors schema/gardenplan-md.schema.json,
// and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { SYMBOL_IDS } from './symbols.mjs';
import { charCount } from './text.mjs';
import { layoutBed, parseMonths } from './plan.mjs';

export const LIMITS = { title: 80, subtitle: 120, plantName: 30, bedName: 40, note: 80, plants: 24, beds: 8, placements: 12 };
export const REQUIRED = ['title', 'plants', 'beds'];
export const UNITS = ['m', 'ft'];
export const GRIDS = ['none', 'square-foot'];
export const HEMISPHERES = ['north', 'south'];
export const SHAPES = ['rect', 'round'];
const FIELDS = ['$schema', 'title', 'subtitle', 'hemisphere', 'unit', 'grid', 'plants', 'beds', 'theme', 'paper', 'lang'];
const PLANT_FIELDS = ['name', 'spacing', 'symbol', 'sow', 'plantOut', 'harvest', 'note'];
const BED_FIELDS = ['name', 'shape', 'width', 'length', 'diameter', 'plants', 'note'];
const PLACE_FIELDS = ['plant', 'rows', 'squares'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v);
const positive = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0;

function textField(errors, where, obj, key, max, required = false) {
  const v = obj[key];
  if (v === undefined) {
    if (required) errors.push(`${where}: "${key}" is required`);
    return;
  }
  if (typeof v !== 'string' || (required && v.trim() === '')) errors.push(`${where}: "${key}" must be ${required ? 'non-empty ' : ''}text`);
  else if (charCount(v) > max) errors.push(`${where}: "${key}" has ${charCount(v)} characters; the limit is ${max}`);
}

function unknownKeys(errors, where, obj, allowed) {
  for (const key of Object.keys(obj)) if (!allowed.includes(key)) errors.push(`${where}: unknown field "${key}" (allowed: ${allowed.join(', ')})`);
}

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!isObject(doc)) return { errors: ['the file must hold one JSON object'], warnings };
  unknownKeys(errors, 'the document', doc, FIELDS);
  textField(errors, 'the document', doc, 'title', LIMITS.title, true);
  textField(errors, 'the document', doc, 'subtitle', LIMITS.subtitle);
  for (const key of ['$schema', 'theme', 'paper', 'lang', 'unit', 'grid', 'hemisphere']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') errors.push(`"${key}" must be text`);
  }
  const enums = [
    ['theme', THEME_IDS],
    ['paper', PAPER_IDS],
    ['unit', UNITS],
    ['grid', GRIDS],
    ['hemisphere', HEMISPHERES],
  ];
  for (const [key, list] of enums) {
    if (typeof doc[key] === 'string' && !list.includes(doc[key])) errors.push(`"${key}" is "${doc[key]}"; use one of: ${list.join(', ')}`);
  }
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);

  // plants
  const plants = [];
  if (!Array.isArray(doc.plants) || doc.plants.length === 0) errors.push('"plants" is required: a list of at least one plant');
  else {
    if (doc.plants.length > LIMITS.plants) errors.push(`"plants" has ${doc.plants.length} entries; the limit is ${LIMITS.plants}`);
    const seen = new Set();
    doc.plants.forEach((p, i) => {
      const where = `plants[${i}]`;
      if (!isObject(p)) return void errors.push(`${where} must be an object`);
      unknownKeys(errors, where, p, PLANT_FIELDS);
      textField(errors, where, p, 'name', LIMITS.plantName, true);
      textField(errors, where, p, 'note', LIMITS.note);
      if (typeof p.name === 'string') {
        const key = p.name.trim().toLowerCase();
        if (seen.has(key)) errors.push(`${where}: the name "${p.name}" is used twice; give each plant its own name`);
        seen.add(key);
      }
      if (!positive(p.spacing)) errors.push(`${where}: "spacing" is required: a number above 0 (cm when unit is "m", inches when unit is "ft")`);
      if (p.symbol !== undefined && !SYMBOL_IDS.includes(p.symbol)) errors.push(`${where}: "symbol" is "${p.symbol}"; use one of: ${SYMBOL_IDS.join(', ')}`);
      for (const key of ['sow', 'plantOut', 'harvest']) {
        if (p[key] !== undefined && !parseMonths(p[key])) errors.push(`${where}: "${key}" must be months 1 to 12 as a list like [3,4,5] or a range like "3-5"`);
      }
      plants.push(p);
    });
  }

  // beds
  if (!Array.isArray(doc.beds) || doc.beds.length === 0) errors.push('"beds" is required: a list of at least one bed');
  else {
    if (doc.beds.length > LIMITS.beds) errors.push(`"beds" has ${doc.beds.length} entries; the limit is ${LIMITS.beds}`);
    doc.beds.forEach((bed, i) => {
      const where = `beds[${i}]`;
      if (!isObject(bed)) return void errors.push(`${where} must be an object`);
      unknownKeys(errors, where, bed, BED_FIELDS);
      textField(errors, where, bed, 'name', LIMITS.bedName, true);
      textField(errors, where, bed, 'note', LIMITS.note);
      if (bed.shape !== undefined && !SHAPES.includes(bed.shape)) errors.push(`${where}: "shape" is "${bed.shape}"; use one of: ${SHAPES.join(', ')}`);
      const round = bed.shape === 'round';
      const sizes = round ? ['diameter'] : ['length', 'width'];
      for (const key of sizes) {
        if (!positive(bed[key])) errors.push(`${where}: "${key}" is required: a number above 0 in ${doc.unit || 'm'}`);
        else if (bed[key] > (doc.unit === 'ft' ? 330 : 100)) errors.push(`${where}: "${key}" is ${bed[key]}; that is too large for one plan sheet`);
      }
      for (const key of round ? ['length', 'width'] : ['diameter']) {
        if (bed[key] !== undefined) errors.push(`${where}: "${key}" does not apply to a ${round ? 'round' : 'rectangular'} bed`);
      }
      const square = doc.grid === 'square-foot';
      if (!Array.isArray(bed.plants) || bed.plants.length === 0) return void errors.push(`${where}: "plants" is required: a list of what grows in this bed`);
      if (bed.plants.length > LIMITS.placements) errors.push(`${where}: "plants" has ${bed.plants.length} entries; the limit is ${LIMITS.placements}`);
      bed.plants.forEach((place, j) => {
        const at = `${where}.plants[${j}]`;
        if (!isObject(place)) return void errors.push(`${at} must be an object`);
        unknownKeys(errors, at, place, PLACE_FIELDS);
        if (typeof place.plant !== 'string' || !plants.some((p) => p.name === place.plant)) {
          errors.push(`${at}: "plant" is ${JSON.stringify(place.plant)}; use a name from "plants"`);
        }
        const key = square ? 'squares' : 'rows';
        const other = square ? 'rows' : 'squares';
        if (!Number.isInteger(place[key]) || place[key] < 1) errors.push(`${at}: "${key}" is required: a whole number, 1 or more${square ? '' : ' (rows of plants at their spacing)'}`);
        if (place[other] !== undefined) errors.push(`${at}: "${other}" does not apply when grid is "${doc.grid || 'none'}"; use "${key}"`);
      });
    });
  }

  // geometry: only when the pieces above are sound
  if (!errors.length) {
    const opts = { unit: doc.unit || 'm', grid: doc.grid || 'none' };
    for (const bed of doc.beds) errors.push(...layoutBed(bed, plants, opts).errors);
    const used = new Set(doc.beds.flatMap((b) => b.plants.map((p) => p.plant)));
    for (const p of plants) if (!used.has(p.name)) warnings.push(`"${p.name}" is not placed in any bed; it appears in the calendar and seed list only`);
  }
  return { errors, warnings };
}
