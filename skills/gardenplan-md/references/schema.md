# Garden JSON

One garden is one JSON object. The JSON Schema is in [../schema.json](../schema.json). Any unknown field is an error.

## The garden

| Field | Required | Type | What it holds |
| --- | --- | --- | --- |
| `title` | yes | text, 80 characters | The garden's name, such as a plot or a yard. |
| `plants` | yes | list, 1 to 24 | Every plant. See below. |
| `beds` | yes | list, 1 to 8 | Every bed. See below. |
| `subtitle` | no | text, 120 characters | A line above each sheet title. Say here when the months are sample data. |
| `hemisphere` | no | `north` or `south` | Default `north`. South starts the calendar in July. |
| `unit` | no | `m` or `ft` | Default `m`. Bed sizes use it. |
| `grid` | no | `none` or `square-foot` | Default `none`: rows at plant spacing. `square-foot`: a grid of 1 ft squares (30 cm when `unit` is `m`). |
| `theme` | no | one of the five themes | Default `herbarium`. See [themes.md](themes.md). |
| `paper` | no | `a4` or `letter` | Default `a4`. Landscape. |
| `lang` | no | language tag | Default `en`. It names the calendar months. `ar`, `he`, `fa` and `ur` set the page right to left. |

## A plant

| Field | Required | What it holds |
| --- | --- | --- |
| `name` | yes | Unique in the file, 30 characters. Beds refer to the plant by this name. |
| `spacing` | yes | The space each plant owns, centre to centre. In cm when `unit` is `m`; in inches when `unit` is `ft`. |
| `symbol` | no | `lettuce`, `herb`, `carrot`, `radish`, `tomato`, `marigold`, `chives`, `bean`, `onion`, `cabbage`, `strawberry` or `sprout` (default). |
| `sow`, `plantOut`, `harvest` | no | Months 1 to 12, as a list `[3,4,5]` or a range `"3-5"`. A range may wrap: `"11-2"`. |
| `note` | no | 80 characters. Shows on the plant's label. |

## A bed

| Field | Required | What it holds |
| --- | --- | --- |
| `name` | yes | 40 characters. |
| `shape` | no | `rect` (default) or `round`. |
| `length`, `width` | rect | Size in `unit`. The length runs along the page. |
| `diameter` | round | Size in `unit`. Round beds need `grid: none`. |
| `plants` | yes | 1 to 12 placements, in order. |
| `note` | no | 80 characters. Shows under the bed's plant list. |

A placement is `{ "plant": "Lettuce", "rows": 2 }`, or `{ "plant": "Lettuce", "squares": 4 }` when `grid` is `square-foot`.

## How plants are placed

- **Rows.** A row runs along the bed's length, one plant per `spacing`. Rows stack across the width, one `spacing` apart, in the order you list them, centred in the bed. The sum of all rows must fit the width.
- **Square-foot.** Squares fill left to right, top to bottom. A square holds 1, 4, 9 or 16 plants, from its size divided by `spacing`: a 15 cm spacing gives 4, a 10 cm spacing gives 9, a 7.5 cm spacing gives 16.
- Each plant owns a square of its spacing, so plants never overlap.
- The plan picks the largest scale (1:5, 1:10, 1:20 and so on) that fits the page. The scale bar and the "Scale 1:n" line are exact.

## Example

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
