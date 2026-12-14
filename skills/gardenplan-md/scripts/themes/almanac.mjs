// Almanac: an old farmer's almanac page. Ivory stock, oxblood and black, ruled boxes, a high-contrast serif.

export default {
  id: 'almanac',
  label: 'Almanac',
  mood: 'Ivory stock, oxblood rules and a high-contrast serif. The farmer\'s almanac.',
  fonts: ['Playfair+Display:ital,wght@0,500;0,800;1,500', 'Libre+Baskerville:ital,wght@0,400;0,700;1,400'],
  css: `
.theme-almanac{--paper:#fbf8f0;--ink:#1c1a17;--muted:#6a5f55;--title:#7a1c1c;--panel:#fffdf7;--line:#1c1a17;--soil:#f1e9d4;--bed-line:#1c1a17;--grid:#8c7f6a;--ring:rgba(28,26,23,.3);
  --bar-s:#1c1a17;--bar-p:#7a1c1c;--bar-h:#c9a24a;--display:"Playfair Display","Didot",Georgia,"Noto Naskh Arabic",serif;--body:"Libre Baskerville",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;--display-weight:800;--radius:0;
  --g0:#d7dcb4;--g1:#aab47c;--g2:#7c8a4f;--g3:#2e3820;--red:#7a1c1c;--orange:#b8651f;--yellow:#d9aa3a;--purple:#6f4a86;--onion:#d8b060;
  box-shadow:inset 0 0 0 2.6mm var(--paper),inset 0 0 0 3.1mm var(--ink),inset 0 0 0 4mm var(--paper),inset 0 0 0 4.3mm var(--ink),0 18px 44px rgba(0,0,0,.18)}
.theme-almanac .s-head{border-bottom:.9mm double var(--ink);margin-bottom:3mm}
.theme-almanac .s-title{text-transform:uppercase;letter-spacing:.04em;font-size:2.3em;color:var(--title)}
.theme-almanac .s-kicker{font-style:italic;font-size:.82em}
.theme-almanac .s-meta{font-size:.74em}
.theme-almanac .legend{border:.5mm solid var(--ink);border-radius:0;outline:.2mm solid var(--ink);outline-offset:.8mm}
.theme-almanac .legend h2{text-transform:uppercase;letter-spacing:.14em;font-size:.9em;text-align:center;border-bottom:.5mm double var(--ink)}
.theme-almanac .cal td i.on.b,.theme-almanac .cal td i.on.e{border-radius:0}
.theme-almanac .cal thead th{text-transform:uppercase;letter-spacing:.08em;font-size:.7em}
.theme-almanac .label{border-style:solid;border-width:.35mm;border-color:var(--ink);background:#fffdf7}
.theme-almanac .label b{font-style:italic;font-weight:500}
.theme-almanac .seeds thead th{border-bottom:.5mm double var(--ink);color:var(--title)}
`,
};
