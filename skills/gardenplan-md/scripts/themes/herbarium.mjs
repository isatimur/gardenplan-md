// Herbarium: a botanist's plate. Warm paper, forest-green ink, an old-style text serif.
// The default theme. Calm, learned, made to be pinned above a potting bench.

export default {
  id: 'herbarium',
  label: 'Herbarium',
  mood: 'Cream paper, forest-green serif headings, soft green bars. A botanist\'s plate.',
  fonts: ['Newsreader:ital,opsz,wght@0,6..72,400..700;1,6..72,400..600'],
  css: `
.theme-herbarium{--paper:#f7f0de;--ink:#3b2d20;--muted:#7b6a55;--title:#2a5527;--panel:#fbf6e8;--line:#d8cba7;--soil:#eadfc3;--bed-line:#6f5436;--grid:#b9a67c;--ring:rgba(120,96,58,.28);
  --bar-s:#cfdca9;--bar-p:#9cbf6c;--bar-h:#5a8a3b;--display:"Newsreader","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;--body:"Newsreader","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;--display-weight:600;--radius:1.4mm;
  background-image:radial-gradient(ellipse at 18% 8%,rgba(255,255,255,.55),transparent 55%),radial-gradient(ellipse at 90% 100%,rgba(190,160,100,.18),transparent 50%)}
.theme-herbarium .s-head{border-bottom:.3mm solid var(--line);margin-bottom:3mm}
.theme-herbarium .s-title{font-size:2.9em;letter-spacing:-.012em;line-height:.98}
.theme-herbarium .s-kicker{font-style:italic;font-size:.95em;letter-spacing:.01em}
.theme-herbarium .s-meta{border-inline-start:.3mm solid var(--line);padding-inline-start:4mm;font-style:italic}
.theme-herbarium .s-meta b{font-style:normal}
.theme-herbarium .legend{box-shadow:0 .4mm 0 rgba(120,96,58,.12)}
.theme-herbarium .legend h2{color:var(--title);font-size:1.3em}
.theme-herbarium .cal thead th{font-style:italic}
.theme-herbarium .label{background:#fbf6e8}
.theme-herbarium .seeds thead th{color:var(--title)}
`,
};
