// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import herbarium from './herbarium.mjs';
import blueprint from './blueprint.mjs';
import almanac from './almanac.mjs';
import seedpacket from './seedpacket.mjs';
import chalk from './chalk.mjs';

export const THEMES = Object.fromEntries([herbarium, blueprint, almanac, seedpacket, chalk].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'herbarium';
