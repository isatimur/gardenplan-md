// Chalk: a potting-shed blackboard. Slate green, chalk white, pastel crops, a wooden frame, hand lettering.

export default {
  id: 'chalk',
  label: 'Chalkboard',
  mood: 'Slate board in a wooden frame, hand-lettered chalk headings and pastel crops.',
  fonts: ['Caveat+Brush', 'Nunito:wght@400;600;700'],
  css: `
.theme-chalk{--paper:#22312b;--ink:#f3efe4;--muted:#b6c2b4;--title:#fff7da;--panel:rgba(255,255,255,.05);--line:rgba(243,239,228,.4);--soil:#2c3d35;--bed-line:#f3efe4;--grid:rgba(243,239,228,.4);--ring:rgba(243,239,228,.28);
  --bar-s:#f4e285;--bar-p:#8fd3a1;--bar-h:#f29aa5;--display:"Caveat Brush","Comic Sans MS",cursive;--body:"Nunito","Trebuchet MS","Noto Naskh Arabic","Noto Sans JP",sans-serif;--display-weight:400;--radius:2mm;
  --g0:#eaf7cf;--g1:#c3e6a4;--g2:#8fcf8c;--g3:#18241f;--red:#f58b8b;--orange:#ffb870;--yellow:#ffe38a;--purple:#cdb3f0;--onion:#ffe0a0;--soilDark:#6b8a78;
  background-image:radial-gradient(ellipse at 30% 20%,rgba(255,255,255,.07),transparent 60%),radial-gradient(ellipse at 80% 90%,rgba(255,255,255,.05),transparent 55%);
  box-shadow:inset 0 0 0 4.2mm #8a5d36,inset 0 0 0 4.8mm #5e3d22,0 18px 44px rgba(0,0,0,.25)}
.theme-chalk .s-head{margin-bottom:3mm;border-bottom:.6mm dashed var(--line)}
.theme-chalk .s-title{font-size:3.4em;line-height:.9;letter-spacing:.01em}
.theme-chalk .s-kicker{font-size:.85em}
.theme-chalk .s-meta{font-size:.8em;border:.4mm dashed var(--line);border-radius:2mm;padding:2mm 3mm}
.theme-chalk .legend{border-style:dashed;border-width:.4mm}
.theme-chalk .legend h2{font-size:1.7em;border-bottom-style:dashed}
.theme-chalk .cal td i{height:1.5mm}
.theme-chalk .cal thead th{font-weight:700}
.theme-chalk .label{border-color:var(--ink);border-width:.4mm;border-style:dashed;border-radius:2mm;margin:.6mm}
.theme-chalk .label b{font-size:1.5em}
.theme-chalk .seeds thead th{border-bottom:.4mm dashed var(--ink)}
.theme-chalk .seeds td,.theme-chalk .seeds th{border-bottom-style:dashed}
`,
};
