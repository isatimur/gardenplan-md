// Plant symbols: authored SVG, 100 x 100 viewBox, drawn from above or in profile.
// Colours come from CSS variables so each theme tints them: --g0..--g3 (greens, light to dark),
// --red, --orange, --yellow, --purple. The fallbacks give a natural garden palette.

const G0 = 'var(--g0,#d6e9a6)';
const G1 = 'var(--g1,#a9cf72)';
const G2 = 'var(--g2,#6fa043)';
const G3 = 'var(--g3,#3b6a2a)';
const RED = 'var(--red,#d63b2c)';
const ORANGE = 'var(--orange,#f08a24)';
const YELLOW = 'var(--yellow,#f6c32b)';
const PURPLE = 'var(--purple,#9a6bc4)';

const turns = (n, offset, make) => Array.from({ length: n }, (_, i) => make(`rotate(${Math.round((offset + (i * 360) / n) * 10) / 10} 50 50)`)).join('');

const lettuce = `<g stroke="${G3}" stroke-width="1.5" stroke-linejoin="round">
<g fill="${G2}">${turns(8, 0, (t) => `<ellipse cx="50" cy="22" rx="16" ry="21" transform="${t}"/>`)}</g>
<g fill="${G1}">${turns(6, 20, (t) => `<ellipse cx="50" cy="34" rx="12" ry="16" transform="${t}"/>`)}</g>
<g fill="${G0}">${turns(4, 45, (t) => `<ellipse cx="50" cy="41" rx="7" ry="10" transform="${t}"/>`)}</g>
</g>`;

const leafPath = 'M50 52C33 44 31 14 50 8C69 14 67 44 50 52Z';
const herb = `<g stroke="${G3}" stroke-width="1.5" stroke-linejoin="round">
<g fill="${G1}">${turns(4, 45, (t) => `<path d="${leafPath}" transform="${t} translate(50 50) scale(.66) translate(-50 -50)"/>`)}</g>
<g fill="${G2}">${turns(4, 0, (t) => `<path d="${leafPath}" transform="${t}"/>`)}</g>
<g fill="none" stroke-width="1.1" opacity=".75">${turns(4, 0, (t) => `<path d="M50 50L50 16" transform="${t}"/>`)}</g>
</g>`;

const carrot = `<g stroke-linejoin="round" stroke-linecap="round">
<path d="M50 40C46 26 40 16 33 8M50 40C50 26 50 14 50 4M50 40C54 26 60 16 67 8" fill="none" stroke="${G2}" stroke-width="5"/>
<g fill="${G1}" stroke="${G3}" stroke-width="1.2"><ellipse cx="32" cy="9" rx="6" ry="4" transform="rotate(-35 32 9)"/><ellipse cx="50" cy="5" rx="4" ry="6"/><ellipse cx="68" cy="9" rx="6" ry="4" transform="rotate(35 68 9)"/></g>
<path d="M35 38C42 34 58 34 65 38C63 62 55 84 50 97C45 84 37 62 35 38Z" fill="${ORANGE}" stroke="#b9560f" stroke-width="1.6"/>
<path d="M40 50h9M52 62h9M43 73h7" fill="none" stroke="#b9560f" stroke-width="1.6"/>
</g>`;

const radish = `<g stroke-linejoin="round">
<g fill="${G2}" stroke="${G3}" stroke-width="1.4"><ellipse cx="36" cy="26" rx="10" ry="18" transform="rotate(-28 36 26)"/><ellipse cx="64" cy="26" rx="10" ry="18" transform="rotate(28 64 26)"/><ellipse cx="50" cy="20" rx="9" ry="17"/></g>
<path d="M44 86L50 99L56 86Z" fill="#f4efe6" stroke="#9c8d7a" stroke-width="1.2"/>
<circle cx="50" cy="62" r="27" fill="${RED}" stroke="#8f1f17" stroke-width="1.6"/>
<ellipse cx="41" cy="52" rx="7" ry="10" fill="#fff" opacity=".35" transform="rotate(25 41 52)"/>
</g>`;

const tomato = `<g stroke-linejoin="round">
<g fill="${G2}" stroke="${G3}" stroke-width="1.4">${turns(6, 10, (t) => `<ellipse cx="50" cy="22" rx="12" ry="22" transform="${t}"/>`)}</g>
<g fill="${RED}" stroke="#8f1f17" stroke-width="1.5"><circle cx="36" cy="60" r="17"/><circle cx="66" cy="52" r="15"/><circle cx="54" cy="76" r="13"/></g>
<g fill="#fff" opacity=".4"><ellipse cx="30" cy="54" rx="4" ry="6"/><ellipse cx="61" cy="47" rx="3.5" ry="5"/><ellipse cx="50" cy="71" rx="3" ry="4.5"/></g>
<g fill="${G3}"><path d="M36 46l-6 4 6-1 1 6 3-6 6 2-5-5z"/><path d="M66 38l-5 3 5-1 1 5 3-5 5 1-4-4z"/><path d="M54 65l-4 3 4-1 1 4 2-4 4 1-3-3z"/></g>
</g>`;

const marigold = `<g stroke-linejoin="round">
<g fill="${YELLOW}" stroke="#b98a10" stroke-width="1.2">${turns(12, 0, (t) => `<ellipse cx="50" cy="19" rx="9" ry="15" transform="${t}"/>`)}</g>
<g fill="${ORANGE}" stroke="#b9560f" stroke-width="1">${turns(12, 15, (t) => `<ellipse cx="50" cy="29" rx="7" ry="11" transform="${t}"/>`)}</g>
<circle cx="50" cy="50" r="9" fill="#9a4e0c"/><circle cx="50" cy="50" r="4" fill="${YELLOW}"/>
</g>`;

const chiveBlades = [
  [20, 18],
  [30, 10],
  [40, 6],
  [50, 4],
  [60, 7],
  [70, 12],
  [80, 20],
]
  .map(([x, y]) => `<path d="M50 94Q${(50 + x) / 2 + 2} 62 ${x} ${y + 16}" />`)
  .join('');
const chives = `<g stroke-linecap="round" stroke-linejoin="round">
<g fill="none" stroke="${G2}" stroke-width="3.4">${chiveBlades}</g>
<g fill="${PURPLE}" stroke="#6d4496" stroke-width="1.2"><circle cx="50" cy="22" r="9"/><circle cx="36" cy="28" r="6"/><circle cx="64" cy="28" r="6"/><circle cx="42" cy="12" r="5.5"/><circle cx="58" cy="12" r="5.5"/></g>
<g fill="#fff" opacity=".35"><circle cx="47" cy="19" r="3"/><circle cx="34" cy="26" r="2"/><circle cx="61" cy="26" r="2"/></g>
</g>`;

const bean = `<g stroke-linejoin="round" stroke-linecap="round">
<g fill="${G2}" stroke="${G3}" stroke-width="1.4"><path d="M30 34C14 30 12 12 28 8C36 18 36 26 30 34Z"/><path d="M72 76C88 74 92 90 78 94C70 86 68 82 72 76Z"/></g>
<path d="M18 74C28 44 58 24 84 24C80 42 62 68 30 84C24 84 18 80 18 74Z" fill="${G1}" stroke="${G3}" stroke-width="1.6"/>
<g fill="${G0}" stroke="${G3}" stroke-width="1"><circle cx="34" cy="68" r="5"/><circle cx="48" cy="56" r="5"/><circle cx="62" cy="44" r="5"/><circle cx="74" cy="34" r="4.5"/></g>
</g>`;

const onion = `<g stroke-linejoin="round" stroke-linecap="round">
<g fill="none" stroke="${G2}" stroke-width="5.5"><path d="M50 34L50 6"/><path d="M44 36L32 10"/><path d="M56 36L68 10"/></g>
<path d="M50 28C82 42 88 74 50 94C12 74 18 42 50 28Z" fill="var(--onion,#e6b659)" stroke="#a47a22" stroke-width="1.6"/>
<g fill="none" stroke="#a47a22" stroke-width="1.2" opacity=".8"><path d="M50 32C40 52 40 72 50 90"/><path d="M50 32C60 52 60 72 50 90"/><path d="M50 32C32 52 28 70 38 84"/></g>
</g>`;

const cabbage = `<g stroke="${G3}" stroke-width="1.5" stroke-linejoin="round">
<circle cx="50" cy="50" r="44" fill="${G2}"/>
<circle cx="50" cy="50" r="35" fill="${G1}"/>
<circle cx="50" cy="50" r="25" fill="${G0}"/>
<circle cx="50" cy="50" r="14" fill="${G1}" opacity=".8"/>
<g fill="none" stroke-width="1.1" opacity=".7">${turns(7, 0, (t) => `<path d="M50 50L50 10" transform="${t}"/>`)}</g>
</g>`;

const strawberry = `<g stroke-linejoin="round">
<path d="M50 94C18 72 14 44 28 36C40 29 60 29 72 36C86 44 82 72 50 94Z" fill="${RED}" stroke="#8f1f17" stroke-width="1.6"/>
<g fill="${YELLOW}"><ellipse cx="38" cy="48" rx="2" ry="3"/><ellipse cx="52" cy="46" rx="2" ry="3"/><ellipse cx="64" cy="50" rx="2" ry="3"/><ellipse cx="44" cy="62" rx="2" ry="3"/><ellipse cx="58" cy="62" rx="2" ry="3"/><ellipse cx="50" cy="76" rx="2" ry="3"/></g>
<path d="M50 38L34 24L44 34L40 14L50 28L60 14L56 34L66 24Z" fill="${G2}" stroke="${G3}" stroke-width="1.3"/>
</g>`;

const sprout = `<g stroke-linecap="round" stroke-linejoin="round">
<path d="M50 90Q49 66 50 46" fill="none" stroke="${G3}" stroke-width="3.4"/>
<g stroke="${G3}" stroke-width="1.4"><ellipse cx="33" cy="42" rx="19" ry="10" transform="rotate(-28 33 42)" fill="${G2}"/><ellipse cx="68" cy="36" rx="19" ry="10" transform="rotate(28 68 36)" fill="${G1}"/><ellipse cx="50" cy="26" rx="7" ry="11" fill="${G0}"/></g>
<ellipse cx="50" cy="91" rx="24" ry="6" fill="var(--soilDark,#8a6a43)"/>
</g>`;

export const SYMBOLS = { lettuce, herb, carrot, radish, tomato, marigold, chives, bean, onion, cabbage, strawberry, sprout };
export const SYMBOL_IDS = Object.keys(SYMBOLS);
export const DEFAULT_SYMBOL = 'sprout';

/** One hidden <svg> that holds every symbol; the sheets point at it with <use>. */
export function symbolDefs() {
  const items = SYMBOL_IDS.map((id) => `<symbol id="gp-${id}" viewBox="0 0 100 100">${SYMBOLS[id]}</symbol>`).join('');
  return `<svg class="gp-defs" xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" focusable="false"><defs>${items}</defs></svg>`;
}
