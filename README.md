# gardenplan-md

[![CI](https://github.com/isatimur/gardenplan-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/gardenplan-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/gardenplan-md)](https://github.com/isatimur/gardenplan-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-2a5527)](https://isatimur.github.io/gardenplan-md/)

Give your agent your beds and plants, get a planting plan and sowing calendar.

![The example plan in the herbarium theme: an 8 by 4 ft bed on a one-foot grid, planted with seven crops](site/shots/herbarium.jpg)

gardenplan-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/gardenplan-md/

## What it does

- Turns your beds and plants into a small JSON file, and the JSON into one print-ready HTML file.
- Draws each bed to scale with plant symbols, in rows or on a square-foot grid. Plants never overlap, and the scale bar is exact.
- Adds a month-by-month sowing calendar, a seed list and plant labels to cut out.
- Uses only the months and spacings you give it. It knows no climate and invents no dates.
- Ships five themes, each with its own type and layout.
- Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/gardenplan-md
/plugin install gardenplan-md@gardenplan-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/gardenplan-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/gardenplan-md render garden.json --out garden.html
```

## Ask your agent

> Plan my 4 by 8 ft front bed on a square-foot grid. Lettuce, basil, carrots, radishes, tomatoes, marigolds and chives.

The skill will:

1. Ask for the details it does not have yet: bed sizes, plants, spacing and months.
2. Write a small JSON file next to your notes.
3. Validate it and fix every problem. A bed that is too small says how much room its rows need.
4. Show your plan in every theme, so you can pick one.
5. Render the file and open it for you to print.

The skill never invents months or spacings. Where it fills a gap, it says so.

## What you get

One landscape page per bed, then three more:

| | |
| --- | --- |
| ![Sowing calendar](site/shots/calendar.jpg) **Sowing calendar**: sow, plant out and harvest, month by month | ![Plant labels](site/shots/labels.jpg) **Plant labels**: cut along the dashed lines |

## Themes

| | |
| --- | --- |
| ![Herbarium theme](site/shots/herbarium.jpg) **herbarium**: cream paper, forest-green serif | ![Blueprint theme](site/shots/blueprint.jpg) **blueprint**: cyanotype blue, drafting grid |
| ![Almanac theme](site/shots/almanac.jpg) **almanac**: ivory, oxblood rules | ![Seed packet theme](site/shots/seedpacket.jpg) **seedpacket**: teal frame, mustard bars |
| ![Chalkboard theme](site/shots/chalk.jpg) **chalk**: slate board, wooden frame | |

More in [skills/gardenplan-md/references/themes.md](skills/gardenplan-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/gardenplan-md.mjs <command>`. From anywhere, run `npx github:isatimur/gardenplan-md <command>`.

```text
gardenplan-md validate <garden.json>
gardenplan-md render   <garden.json> [--theme herbarium|blueprint|almanac|seedpacket|chalk] [--paper a4|letter] [--out garden.html]
gardenplan-md preview  <garden.json> [--themes a,b] [--out previews.html]
gardenplan-md pdf      <garden.html> [--out garden.pdf]    # only when Playwright is installed
gardenplan-md themes
```

A small garden:

```json
{
  "title": "Front bed",
  "subtitle": "Sample data: check the months for your climate",
  "unit": "ft",
  "grid": "square-foot",
  "plants": [
    { "name": "Lettuce", "spacing": 6, "symbol": "lettuce", "sow": "3-4", "plantOut": "4-5", "harvest": "5-6" }
  ],
  "beds": [
    { "name": "Front Bed", "length": 8, "width": 4, "plants": [{ "plant": "Lettuce", "squares": 32 }] }
  ]
}
```

The input format is in [skills/gardenplan-md/references/schema.md](skills/gardenplan-md/references/schema.md) and [schema/gardenplan-md.schema.json](schema/gardenplan-md.schema.json). The five examples in [examples/](examples/) are fictional, and their months are sample data.

## Develop

Run `npm install` once. It fetches [skill-kit](https://github.com/isatimur/skill-kit), which runs the checks below.

```bash
npm test             # engine, layout, XSS, CLI and repo tests (node --test)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints on the expected pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
