---
name: gardenplan-md
description: "Turn a list of garden beds and plants into a print-ready planting plan: a to-scale plan for each bed with plant symbols (rows or a square-foot grid), a month-by-month sowing calendar, a seed list and cut-out plant labels, as one HTML file the user prints or saves as PDF. Use when the user wants to plan a vegetable bed, allotment, raised bed or window box, a sowing calendar, a seed list, or plant labels."
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/gardenplan-md/
  repository: https://github.com/isatimur/gardenplan-md
---

# gardenplan-md

Turn the user's beds and plants into one planting plan. It holds a to-scale drawing of each bed, a sowing calendar, a seed list and plant labels to cut out. The output is one HTML file. The user opens it and prints it, or saves it as PDF.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/gardenplan-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/gardenplan-md.mjs" help`. Keep the quotes; the command works in bash and zsh. In a clone of the repository, `node cli/gardenplan-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/gardenplan-md.mjs`.

## Rules

- **The user's data only.** The engine draws the months and spacings you give it. It knows no climate and no crop rules. Every month and spacing comes from the user or from a seed packet they name. Ask for what is missing.
- **Say when it is sample data.** If you fill gaps with typical values, say so in `subtitle` ("Sample data: check the months for your climate") and tell the user.
- **New files beside theirs.** Write the JSON and HTML as new files next to the user's notes; their own files stay as they are.
- **The user's language.** Write names in it, and set `lang` so the calendar months follow. Arabic, Hebrew, Persian and Urdu read right to left.

## Workflow

### 1. Collect the details

Ask in one message for what you do not have yet:

- the beds: name, shape (rectangle or round) and size, in metres or feet
- the plants: name, spacing, and the sow, plant-out and harvest months they know
- what grows in each bed, and how many rows (or squares, for a square-foot plan)
- the hemisphere (default north) and the paper (default A4)

If the user says "no questions", take the defaults: north, metres, rows, theme `herbarium`, paper `a4`. Say which defaults you took.

Done when: you have at least one bed, one plant and a placement for it, or the user chose the defaults.

### 2. Write the JSON

Write `garden.json` next to the user's notes. Every field is in [references/schema.md](references/schema.md).

```json
{
  "title": "Front bed",
  "subtitle": "Sample data: check the months for your climate",
  "unit": "ft",
  "grid": "square-foot",
  "plants": [
    { "name": "Lettuce", "spacing": 6, "symbol": "lettuce", "sow": "3-4", "plantOut": "4-5", "harvest": "5-6" },
    { "name": "Carrot", "spacing": 3, "symbol": "carrot", "sow": "3-6", "harvest": "6-9" }
  ],
  "beds": [
    { "name": "Front Bed", "length": 8, "width": 4, "plants": [{ "plant": "Lettuce", "squares": 16 }, { "plant": "Carrot", "squares": 16 }] }
  ]
}
```

Plant spacing is in cm when `unit` is `m`, and in inches when `unit` is `ft`. Use `rows` in each placement for a plain plan, and `squares` when `grid` is `square-foot`.

Done when: `garden.json` holds every bed and plant the user named.

### 3. Validate

```bash
node "ENGINE" validate garden.json
```

Fix every error and run it again. The engine checks that the plants fit: a bed that is too small says how much room its rows need. Read the warnings too: a plant that no bed uses shows in the calendar and seed list only.

Done when: validate reports no errors, and you have noted each warning for the report.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise render every theme side by side and ask the user to pick one. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview garden.json --out garden-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

Done when: the user has picked a theme.

### 5. Render and open

```bash
node "ENGINE" render garden.json --theme herbarium --paper a4 --out garden.html
```

Open `garden.html`. It has one landscape page per bed, then the calendar, the seed list and the labels. To print: margins "None", "Background graphics" on, scale 100%. The scale bar and the "Scale 1:n" line are exact at 100%.

`node "ENGINE" pdf garden.html --out garden.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser instead.

Done when: `garden.html` exists and is open for the user.

## Report back

Tell the user the output path, the theme and the paper, the scale of each plan, and any warnings. Keep it short.

## Troubleshooting

- **A bed is too small.** The error says how much room the rows need. Use fewer rows, wider spacing or a bigger bed.
- **A row of plants looks wrong in a round bed.** Rows are centred and shorten toward the edge. Fewer plants fit than in a rectangle of the same width.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.

## Related skills

When the job grows past gardenplan-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/gardenplan-md.

- `seedpacket-md`, when the saved seeds need packets: `/plugin install seedpacket-md@artifacts`
- `calendar-md`, when the sowing dates need a calendar: `/plugin install calendar-md@artifacts`
- `fieldguide-md`, when the plants need a pocket guide: `/plugin install fieldguide-md@artifacts`
