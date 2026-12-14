// Paper sizes in millimetres, landscape. Every sheet of a plan is one page.

export const PAPERS = {
  a4: { w: 297, h: 210, label: 'A4' },
  letter: { w: 279.4, h: 215.9, label: 'US Letter' },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'a4';
