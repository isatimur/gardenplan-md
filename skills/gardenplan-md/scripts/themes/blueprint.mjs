// Blueprint: a drafting sheet. White lines on cyanotype blue, condensed capitals, mono notes.

export default {
  id: 'blueprint',
  label: 'Blueprint',
  mood: 'Cyanotype blue with a drafting grid, condensed capitals and mono notes.',
  fonts: ['Barlow+Condensed:wght@500;600;700', 'IBM+Plex+Mono:wght@400;500;600'],
  css: `
.theme-blueprint{--paper:#17386a;--ink:#eaf3ff;--muted:#9fbde8;--title:#ffffff;--panel:rgba(255,255,255,.06);--line:rgba(190,215,255,.45);--soil:#1e4a88;--bed-line:#eaf3ff;--grid:rgba(190,215,255,.5);--ring:rgba(190,215,255,.3);
  --bar-s:#8fc3f5;--bar-p:#d6ebff;--bar-h:#ffd36b;--display:"Barlow Condensed","Arial Narrow",sans-serif;--body:"IBM Plex Mono","Courier New","Noto Naskh Arabic",ui-monospace,monospace;--display-weight:600;--radius:0;
  --g0:#f2faff;--g1:#cde6ff;--g2:#98c9f7;--g3:#0f2a55;--red:#ff9a86;--orange:#ffc56e;--yellow:#ffe88f;--purple:#cdbcff;--onion:#ffe3a6;--soilDark:#7fb0e8;
  background-image:linear-gradient(rgba(190,215,255,.13) .2mm,transparent .2mm),linear-gradient(90deg,rgba(190,215,255,.13) .2mm,transparent .2mm);background-size:10mm 10mm}
.theme-blueprint .s-head{border-bottom:.5mm solid var(--ink);margin-bottom:3mm}
.theme-blueprint .s-title{text-transform:uppercase;letter-spacing:.07em;font-size:2.7em}
.theme-blueprint .s-kicker{text-transform:uppercase;letter-spacing:.14em;font-size:.72em}
.theme-blueprint .s-meta{font-size:.74em;border:.3mm solid var(--line);padding:2mm 3mm}
.theme-blueprint .north{fill:var(--ink)}
.theme-blueprint .plan-svg .bed{stroke-width:.7}
.theme-blueprint .legend{background:rgba(23,56,106,.85)}
.theme-blueprint .legend h2{text-transform:uppercase;letter-spacing:.12em;font-size:.95em}
.theme-blueprint .lg-name{font-weight:500}
.theme-blueprint .label{background:rgba(255,255,255,.04)}
.theme-blueprint .label b{text-transform:uppercase;letter-spacing:.05em}
.theme-blueprint .seeds thead th{border-bottom-color:var(--ink)}
.theme-blueprint .cal td i.on.b,.theme-blueprint .cal td i.on.e{border-radius:0}
`,
};
