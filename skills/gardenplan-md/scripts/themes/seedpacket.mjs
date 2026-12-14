// Seed packet: flat retro colour. Teal frame, mustard bars, a chunky display serif.

export default {
  id: 'seedpacket',
  label: 'Seed packet',
  mood: 'Teal frame, mustard bars and a chunky display serif, like a mid-century seed packet.',
  fonts: ['DM+Serif+Display:ital@0;1', 'DM+Sans:wght@400;500;700'],
  css: `
.theme-seedpacket{--paper:#fff8e4;--ink:#17383a;--muted:#5d7371;--title:#0e5257;--panel:#fdecb0;--line:rgba(14,82,87,.35);--soil:#f2dca0;--bed-line:#0e5257;--grid:#c9a74f;--ring:rgba(14,82,87,.22);
  --bar-s:#f2b928;--bar-p:#e4572e;--bar-h:#0e5257;--display:"DM Serif Display","Rockwell",Georgia,"Noto Naskh Arabic",serif;--body:"DM Sans","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif;--display-weight:400;--radius:3mm;
  --g0:#c8e8b8;--g1:#8dcb7a;--g2:#3f9a5a;--g3:#0e3d3a;--red:#e4572e;--orange:#f08c2a;--yellow:#f6c12e;--purple:#8a5ab5;--onion:#f1b04a;
  box-shadow:inset 0 0 0 3.4mm #0e5257,inset 0 0 0 4.2mm #f2b928,0 18px 44px rgba(0,0,0,.18)}
.theme-seedpacket .s-head{margin-bottom:3mm}
.theme-seedpacket .s-title{font-size:3em;letter-spacing:-.005em;line-height:.95;position:relative;padding-bottom:2.2mm}
.theme-seedpacket .s-title::after{content:"";position:absolute;inset-inline-start:0;bottom:0;width:22mm;height:1.6mm;background:#f2b928;border-radius:1mm}
.theme-seedpacket .s-kicker{font-weight:700;font-size:.7em;letter-spacing:.16em;text-transform:uppercase;color:#e4572e}
.theme-seedpacket .s-meta{font-size:.78em;background:#fdecb0;border-radius:3mm;padding:2.4mm 3.4mm}
.theme-seedpacket .legend{border:.6mm solid #0e5257;box-shadow:1.2mm 1.2mm 0 #0e5257;margin-inline-end:1.4mm;margin-bottom:1.4mm}
.theme-seedpacket .legend h2{font-size:1.3em;color:var(--title)}
.theme-seedpacket .cal thead th{font-weight:700}
.theme-seedpacket .label{border-radius:2.5mm;border:.5mm solid #0e5257;background:#fdecb0;margin:.6mm}
.theme-seedpacket .label b{color:var(--title)}
.theme-seedpacket .seeds thead th{color:var(--title);border-bottom:.6mm solid #f2b928}
.theme-seedpacket .keys i{border-radius:2mm}
`,
};
