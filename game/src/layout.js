// Where everything sits on the 1280×720 canvas, in one place so the
// renderer and the mouse input agree about every button and plot.

import { VIEW, BEDS, BED_COLS, BED_ROWS, PLOTS_PER_BED, CROPS } from './config.js';

export const TOP_BAR = { x: 0, y: 0, w: VIEW.width, h: 54 };
export const CALENDAR = { x: 16, y: 60, w: VIEW.width - 32, h: 26 };
export const SIDEBAR = { x: 0, y: 92, w: 196, h: 548 };
export const GARDEN = { x: 212, y: 96, w: 1052, h: 544 };
export const TOOLBAR = { x: 0, y: 648, w: VIEW.width, h: 72 };

const BED_GAP_X = 20;
const BED_GAP_Y = 18;
const BED_PAD = 14;
const PLOT_GAP = 8;

export function bedRect(bed) {
  const bw = (GARDEN.w - BED_GAP_X) / 2;
  const bh = (GARDEN.h - BED_GAP_Y) / 2;
  const col = bed % 2;
  const row = Math.floor(bed / 2);
  return {
    x: GARDEN.x + col * (bw + BED_GAP_X),
    y: GARDEN.y + row * (bh + BED_GAP_Y),
    w: bw,
    h: bh,
  };
}

export function plotRect(bed, index) {
  const bedBox = bedRect(bed);
  const col = index % BED_COLS;
  const row = Math.floor(index / BED_COLS);
  const innerW = bedBox.w - BED_PAD * 2;
  const innerH = bedBox.h - BED_PAD * 2;
  const pw = (innerW - PLOT_GAP * (BED_COLS - 1)) / BED_COLS;
  const ph = (innerH - PLOT_GAP * (BED_ROWS - 1)) / BED_ROWS;
  return {
    x: bedBox.x + BED_PAD + col * (pw + PLOT_GAP),
    y: bedBox.y + BED_PAD + row * (ph + PLOT_GAP),
    w: pw,
    h: ph,
  };
}

/** The gardener stands on the path where the four beds meet. */
export function gardenerSpot() {
  return { x: GARDEN.x + GARDEN.w / 2, y: GARDEN.y + GARDEN.h / 2 + 6 };
}

export function toolRect(index) {
  const w = 118;
  const h = 52;
  return { x: 212 + index * (w + 10), y: TOOLBAR.y + 10, w, h };
}

export function seedRowRect(index) {
  return { x: SIDEBAR.x + 10, y: 150 + index * 34, w: SIDEBAR.w - 20, h: 30 };
}

export function harvestRowRect(index) {
  return { x: SIDEBAR.x + 10, y: 452 + index * 26, w: SIDEBAR.w - 20, h: 22 };
}

export function endDayRect() {
  return { x: VIEW.width - 176, y: TOOLBAR.y + 10, w: 160, h: 52 };
}

export function muteRect() {
  return { x: VIEW.width - 196, y: TOP_BAR.y + 12, w: 30, h: 30 };
}

export function startButtonRect() {
  return { x: VIEW.width / 2 - 110, y: 520, w: 220, h: 56 };
}

export function restartButtonRect() {
  return { x: VIEW.width / 2 - 110, y: 556, w: 220, h: 56 };
}

export function plotAtPoint(world, x, y) {
  for (let bed = 0; bed < BEDS; bed += 1) {
    for (let i = 0; i < PLOTS_PER_BED; i += 1) {
      const r = plotRect(bed, i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        return world.plots[bed * PLOTS_PER_BED + i];
      }
    }
  }
  return null;
}

export function seedRowAtPoint(x, y) {
  for (let i = 0; i < CROPS.length; i += 1) {
    const r = seedRowRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

export function toolAtPoint(x, y) {
  for (let i = 0; i < 5; i += 1) {
    const r = toolRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

export function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}
