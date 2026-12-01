// Everything the eye sees: the sky and garden, the beds with crops at
// every stage of growth, the gardener with the tool in hand, the season
// calendar, the seed and harvest inventories, and the title and ending
// screens. All art is drawn in code — no image files.

import { VIEW, CROPS, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS, GOAL_COINS, TOOLS, PALETTE } from './config.js';
import { seasonOf, dayInSeason, stageOf, isRipe, salePrice, gardenSummary } from './world.js';
import { TOP_BAR, CALENDAR, SIDEBAR, GARDEN, TOOLBAR, bedRect, plotRect, gardenerSpot, toolRect, seedRowRect, harvestRowRect, endDayRect, muteRect, startButtonRect, restartButtonRect } from './layout.js';
import { isMuted } from './audio.js';

const TAU = Math.PI * 2;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = '600', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.2, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function droplet(ctx, x, y, s, color = '#4aa3df') {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x + s * 0.9, y + s * 0.2, x, y + s);
  ctx.quadraticCurveTo(x - s * 0.9, y + s * 0.2, x, y - s);
  ctx.fill();
}

function sparkle(ctx, x, y, s, time) {
  const tw = 0.5 + 0.5 * Math.sin(time * 3 + x);
  ctx.save();
  ctx.globalAlpha = 0.5 + 0.5 * tw;
  ctx.strokeStyle = '#fff6b0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - s, y);
  ctx.lineTo(x + s, y);
  ctx.moveTo(x, y - s);
  ctx.lineTo(x, y + s);
  ctx.stroke();
  ctx.restore();
}

/** One plant, drawn for its crop and growth stage, swaying gently. */
export function drawPlant(ctx, crop, stage, x, y, w, h, time, ripe) {
  const cx = x + w / 2;
  const base = y + h - 8;
  const sway = Math.sin(time * 1.4 + x * 0.05) * 2;
  ctx.save();
  ctx.translate(sway, 0);
  if (stage === 0) {
    // Freshly sown: three little soil mounds with a seed each.
    ctx.fillStyle = '#5f3d22';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.ellipse(cx + i * w * 0.22, base - 4, 9, 5, 0, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#e8d9a8';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.arc(cx + i * w * 0.22, base - 8, 2.5, 0, TAU);
      ctx.fill();
    }
  } else if (stage === 1) {
    // Sprout: two small leaves.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, base);
    ctx.lineTo(cx, base - 16);
    ctx.stroke();
    leaf(ctx, cx, base - 14, 16, -0.7, crop.leaf);
    leaf(ctx, cx, base - 14, 16, 0.7, crop.leaf);
  } else if (stage === 2) {
    // Young plant: a stem with four leaves.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, base);
    ctx.lineTo(cx, base - 30);
    ctx.stroke();
    leaf(ctx, cx, base - 12, 20, -0.8, crop.leaf);
    leaf(ctx, cx, base - 12, 20, 0.8, crop.leaf);
    leaf(ctx, cx, base - 26, 18, -0.6, crop.leaf);
    leaf(ctx, cx, base - 26, 18, 0.6, crop.leaf);
  } else if (stage === 3) {
    // Almost there: full leaves and the first buds.
    drawBush(ctx, crop, cx, base, 1, time);
    ctx.fillStyle = crop.color;
    ctx.globalAlpha = 0.85;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.arc(cx + i * 16, base - 34 - Math.abs(i) * 4, 4.5, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else {
    // Ripe: the crop itself, big and unmistakable.
    drawRipeCrop(ctx, crop, cx, base, w, time);
  }
  ctx.restore();
  if (ripe) {
    sparkle(ctx, x + w - 14, y + 14, 6, time);
    sparkle(ctx, x + 16, y + 22, 4, time + 2);
  }
}

function drawBush(ctx, crop, cx, base, scale, time) {
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4 * scale;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.lineTo(cx, base - 34 * scale);
  ctx.stroke();
  const spread = 20 * scale;
  leaf(ctx, cx, base - 14 * scale, 26 * scale, -0.9, crop.leaf);
  leaf(ctx, cx, base - 14 * scale, 26 * scale, 0.9, crop.leaf);
  leaf(ctx, cx, base - 26 * scale, 24 * scale, -0.5, crop.leaf);
  leaf(ctx, cx, base - 26 * scale, 24 * scale, 0.5, crop.leaf);
  leaf(ctx, cx, base - 32 * scale, 20 * scale, -1.3, crop.leaf);
  leaf(ctx, cx, base - 32 * scale, 20 * scale, 1.3, crop.leaf);
}

function drawRipeCrop(ctx, crop, cx, base, w, time) {
  if (crop.id === 'radish') {
    drawBush(ctx, crop, cx, base, 0.8, time);
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(cx - 12, base - 10, 10, 0, TAU);
    ctx.arc(cx + 12, base - 10, 10, 0, TAU);
    ctx.arc(cx, base - 14, 11, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(cx - 15, base - 13, 3, 0, TAU);
    ctx.arc(cx - 3, base - 17, 3, 0, TAU);
    ctx.fill();
  } else if (crop.id === 'carrot') {
    drawBush(ctx, crop, cx, base, 0.9, time);
    ctx.fillStyle = crop.color;
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx - 7, base - 8);
      ctx.lineTo(cx + dx + 7, base - 8);
      ctx.lineTo(cx + dx, base + 4);
      ctx.closePath();
      ctx.fill();
    }
  } else if (crop.id === 'lettuce') {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(cx, base - 16, 24, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#a5d97a';
    ctx.beginPath();
    ctx.arc(cx - 6, base - 20, 14, 0, TAU);
    ctx.arc(cx + 8, base - 18, 12, 0, TAU);
    ctx.fill();
  } else if (crop.id === 'tomato') {
    drawBush(ctx, crop, cx, base, 1.05, time);
    ctx.fillStyle = crop.color;
    for (const [dx, dy, r] of [[-16, -26, 9], [14, -30, 9], [0, -18, 10], [-4, -36, 8]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, base + dy, r, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#ff8a7a';
    ctx.beginPath();
    ctx.arc(cx - 19, base - 29, 3, 0, TAU);
    ctx.arc(cx - 3, base - 21, 3, 0, TAU);
    ctx.fill();
  } else if (crop.id === 'sunflower') {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, base);
    ctx.lineTo(cx, base - 58);
    ctx.stroke();
    leaf(ctx, cx, base - 24, 24, -0.8, crop.leaf);
    leaf(ctx, cx, base - 24, 24, 0.8, crop.leaf);
    const fx = cx;
    const fy = base - 66;
    ctx.fillStyle = crop.color;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * TAU;
      ctx.beginPath();
      ctx.ellipse(fx + Math.cos(a) * 16, fy + Math.sin(a) * 16, 9, 5, a, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#6b4a1f';
    ctx.beginPath();
    ctx.arc(fx, fy, 11, 0, TAU);
    ctx.fill();
  } else if (crop.id === 'pumpkin') {
    drawBush(ctx, crop, cx, base, 0.9, time);
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.ellipse(cx, base - 12, 26, 17, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#c85f1e';
    ctx.lineWidth = 2;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx, base - 12, 7, 15, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, base - 28);
    ctx.quadraticCurveTo(cx + 6, base - 36, cx + 12, base - 32);
    ctx.stroke();
  } else if (crop.id === 'strawberry') {
    drawBush(ctx, crop, cx, base, 0.9, time);
    ctx.fillStyle = crop.color;
    for (const [dx, dy] of [[-16, -14], [12, -18], [0, -10], [-6, -26], [16, -8]]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, base + dy + 7);
      ctx.quadraticCurveTo(cx + dx - 7, base + dy - 2, cx + dx, base + dy - 8);
      ctx.quadraticCurveTo(cx + dx + 7, base + dy - 2, cx + dx, base + dy + 7);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(cx - 14, base - 14, 1.5, 0, TAU);
    ctx.arc(cx + 14, base - 18, 1.5, 0, TAU);
    ctx.fill();
  }
}

function drawWeed(ctx, x, y, w, h, time) {
  const cx = x + w / 2;
  const base = y + h - 8;
  ctx.strokeStyle = '#3f7d3f';
  ctx.lineWidth = 2.5;
  for (let i = -2; i <= 2; i += 1) {
    const sway = Math.sin(time * 2 + i) * 3;
    ctx.beginPath();
    ctx.moveTo(cx + i * 10, base);
    ctx.quadraticCurveTo(cx + i * 10 + sway, base - 14, cx + i * 12 + sway, base - 24);
    ctx.stroke();
  }
}

function drawPest(ctx, x, y, time) {
  const hop = Math.abs(Math.sin(time * 4 + x)) * 4;
  ctx.fillStyle = '#2e2a26';
  ctx.beginPath();
  ctx.arc(x, y - hop, 5, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#2e2a26';
  ctx.lineWidth = 1.5;
  for (const dx of [-4, 4]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y - hop - 2);
    ctx.lineTo(x + dx * 2, y - hop - 7);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x - 2, y - hop - 2, 1.4, 0, TAU);
  ctx.arc(x + 2, y - hop - 2, 1.4, 0, TAU);
  ctx.fill();
}

/** A tiny icon for a tool, drawn at (x, y) inside a box of `size`. */
export function drawToolIcon(ctx, tool, x, y, size, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, size / 14);
  ctx.lineCap = 'round';
  const s = size;
  if (tool === 'hoe') {
    ctx.beginPath();
    ctx.moveTo(x + s * 0.2, y + s * 0.85);
    ctx.lineTo(x + s * 0.65, y + s * 0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + s * 0.65, y + s * 0.3);
    ctx.lineTo(x + s * 0.9, y + s * 0.45);
    ctx.lineTo(x + s * 0.8, y + s * 0.6);
    ctx.lineTo(x + s * 0.55, y + s * 0.45);
    ctx.closePath();
    ctx.fill();
  } else if (tool === 'seed') {
    ctx.beginPath();
    ctx.moveTo(x + s * 0.5, y + s * 0.85);
    ctx.lineTo(x + s * 0.5, y + s * 0.45);
    ctx.stroke();
    leaf(ctx, x + s * 0.5, y + s * 0.5, s * 0.4, -0.8, color);
    leaf(ctx, x + s * 0.5, y + s * 0.5, s * 0.4, 0.8, color);
  } else if (tool === 'water') {
    ctx.beginPath();
    ctx.moveTo(x + s * 0.15, y + s * 0.3);
    ctx.lineTo(x + s * 0.45, y + s * 0.3);
    ctx.lineTo(x + s * 0.45, y + s * 0.75);
    ctx.lineTo(x + s * 0.15, y + s * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + s * 0.45, y + s * 0.35);
    ctx.lineTo(x + s * 0.8, y + s * 0.55);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + s * 0.82, y + s * 0.58, s * 0.07, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + s * 0.2, y + s * 0.3);
    ctx.quadraticCurveTo(x + s * 0.3, y + s * 0.1, x + s * 0.45, y + s * 0.22);
    ctx.stroke();
  } else if (tool === 'harvest') {
    ctx.beginPath();
    ctx.arc(x + s * 0.5, y + s * 0.42, s * 0.22, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + s * 0.5, y + s * 0.62);
    ctx.lineTo(x + s * 0.5, y + s * 0.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + s * 0.32, y + s * 0.68);
    ctx.lineTo(x + s * 0.68, y + s * 0.68);
    ctx.stroke();
  } else if (tool === 'shovel') {
    ctx.beginPath();
    ctx.moveTo(x + s * 0.35, y + s * 0.15);
    ctx.lineTo(x + s * 0.6, y + s * 0.55);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + s * 0.6, y + s * 0.55);
    ctx.lineTo(x + s * 0.78, y + s * 0.7);
    ctx.lineTo(x + s * 0.72, y + s * 0.88);
    ctx.lineTo(x + s * 0.52, y + s * 0.82);
    ctx.lineTo(x + s * 0.45, y + s * 0.65);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** The gardener, standing on the path between the beds, holding the tool in hand. */
function drawGardener(ctx, tool, x, y, time) {
  const bob = Math.sin(time * 1.8) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  // Legs and boots.
  ctx.fillStyle = '#5b4636';
  ctx.fillRect(-11, -26, 9, 22);
  ctx.fillRect(2, -26, 9, 22);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(-13, -6, 12, 5);
  ctx.fillRect(1, -6, 12, 5);
  // Apron body.
  ctx.fillStyle = '#7a9e4d';
  roundRect(ctx, -15, -58, 30, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#e8d9a8';
  roundRect(ctx, -11, -52, 22, 26, 6);
  ctx.fill();
  // Arms reaching toward the tool.
  ctx.strokeStyle = '#f2c89b';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, -50);
  ctx.lineTo(10, -38);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, -50);
  ctx.lineTo(22, -36);
  ctx.stroke();
  // Head and straw hat.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(0, -68, 12, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.ellipse(0, -76, 20, 6, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -78, 10, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath();
  ctx.arc(-4, -69, 1.6, 0, TAU);
  ctx.arc(4, -69, 1.6, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -65, 4, 0.2, Math.PI - 0.2);
  ctx.stroke();
  // The tool in hand: a watering can, tilted and dripping when watering.
  if (tool === 'water') {
    ctx.save();
    ctx.translate(24, -34);
    ctx.rotate(-0.25);
    ctx.fillStyle = '#4a90c2';
    roundRect(ctx, -8, -10, 26, 20, 4);
    ctx.fill();
    ctx.strokeStyle = '#4a90c2';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(18, -4);
    ctx.lineTo(32, 2);
    ctx.stroke();
    ctx.fillStyle = '#3a7ab0';
    ctx.beginPath();
    ctx.arc(33, 3, 4, 0, TAU);
    ctx.fill();
    ctx.restore();
    const dropPhase = (time * 2) % 1;
    droplet(ctx, 62, -28 + dropPhase * 26, 4);
    droplet(ctx, 56, -34 + ((time * 2 + 0.5) % 1) * 26, 3);
  } else if (tool === 'hoe' || tool === 'shovel') {
    ctx.save();
    ctx.translate(26, -40);
    ctx.rotate(0.5);
    drawToolIcon(ctx, tool, -14, -14, 28, '#8a5a2b');
    ctx.restore();
  } else if (tool === 'seed') {
    ctx.fillStyle = '#e8d9a8';
    ctx.beginPath();
    ctx.arc(24, -34, 4, 0, TAU);
    ctx.arc(30, -30, 4, 0, TAU);
    ctx.arc(20, -28, 4, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawSky(ctx, world, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  if (world.weather.id === 'rain') {
    grad.addColorStop(0, '#7d99b5');
    grad.addColorStop(1, '#c3d4c9');
  } else if (seasonOf(world.day) === 'Winter') {
    grad.addColorStop(0, '#b8d4ea');
    grad.addColorStop(1, '#eef3f6');
  } else {
    grad.addColorStop(0, PALETTE.skyTop);
    grad.addColorStop(1, PALETTE.skyBottom);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Sun or a grey sky.
  if (world.weather.id !== 'rain') {
    const sx = 1180;
    const sy = 60;
    ctx.fillStyle = 'rgba(255, 236, 150, 0.9)';
    ctx.beginPath();
    ctx.arc(sx, sy, 26, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 236, 150, 0.7)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * TAU + time * 0.05;
      ctx.beginPath();
      ctx.moveTo(sx + Math.cos(a) * 34, sy + Math.sin(a) * 34);
      ctx.lineTo(sx + Math.cos(a) * 44, sy + Math.sin(a) * 44);
      ctx.stroke();
    }
  }
  // The sun peeks out below the top bar; clouds would cross the season
  // calendar, so the sky stays clear and calm instead.
}

function drawRain(ctx, time) {
  ctx.strokeStyle = 'rgba(120, 160, 200, 0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 60; i += 1) {
    const x = (i * 53 + time * 320) % 1320 - 20;
    const y = (i * 97 + time * 520) % 760 - 20;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 16);
    ctx.stroke();
  }
}

function drawTopBar(ctx, world) {
  ctx.fillStyle = 'rgba(255, 248, 231, 0.96)';
  ctx.fillRect(TOP_BAR.x, TOP_BAR.y, TOP_BAR.w, TOP_BAR.h);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, TOP_BAR.h - 2, VIEW.width, 2);
  text(ctx, 'Sunpatch Garden', 18, 36, 24, PALETTE.ink, '800');
  // Coins and the season goal.
  const goalX = 300;
  text(ctx, `Coins ${world.coins}`, goalX, 35, 20, PALETTE.ink, '700');
  const barX = goalX + 130;
  const barW = 220;
  const progress = Math.min(1, world.earned / GOAL_COINS);
  ctx.fillStyle = '#e8dcc0';
  roundRect(ctx, barX, 20, barW, 16, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  if (progress > 0) {
    roundRect(ctx, barX, 20, barW * progress, 16, 8);
    ctx.fill();
  }
  text(ctx, `Goal ${world.earned}/${GOAL_COINS}`, barX + barW + 10, 35, 15, PALETTE.inkSoft, '600');
  // Day, season and weather, right-aligned before the mute button.
  const dayLabel = `Day ${world.day} of ${TOTAL_DAYS} · ${seasonOf(world.day)} ${dayInSeason(world.day)}/${DAYS_PER_SEASON} · ${world.weather.label}`;
  text(ctx, dayLabel, VIEW.width - 216, 35, 17, PALETTE.ink, '700', 'right');
  // Mute button.
  const mute = muteRect();
  ctx.fillStyle = '#e8dcc0';
  roundRect(ctx, mute.x, mute.y, mute.w, mute.h, 8);
  ctx.fill();
  text(ctx, isMuted() ? 'X' : '♪', mute.x + 15, mute.y + 21, 16, PALETTE.ink, '700', 'center');
}

function drawCalendar(ctx, world) {
  const cellW = CALENDAR.w / TOTAL_DAYS;
  const seasonTints = ['rgba(143, 206, 110, 0.55)', 'rgba(242, 181, 68, 0.55)', 'rgba(224, 123, 57, 0.55)', 'rgba(143, 184, 216, 0.55)'];
  for (let day = 1; day <= TOTAL_DAYS; day += 1) {
    const x = CALENDAR.x + (day - 1) * cellW;
    const seasonIndex = Math.floor((day - 1) / DAYS_PER_SEASON);
    ctx.fillStyle = seasonTints[seasonIndex];
    if (day < world.day) ctx.globalAlpha = 0.45;
    roundRect(ctx, x + 1, CALENDAR.y, cellW - 2, CALENDAR.h, 5);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (day === world.day) {
      ctx.fillStyle = '#fff8e7';
      roundRect(ctx, x + 1, CALENDAR.y, cellW - 2, CALENDAR.h, 5);
      ctx.fill();
    }
    ctx.fillStyle = '#3a2c1c';
    if (day !== world.day && (day === 1 || (day - 1) % DAYS_PER_SEASON === 0)) {
      text(ctx, SEASONS[seasonIndex].slice(0, 2), x + cellW / 2, CALENDAR.y + CALENDAR.h - 6, 10, '#6b5636', '700', 'center');
    }
    if (day === world.day) {
      ctx.strokeStyle = PALETTE.accent;
      ctx.lineWidth = 2.5;
      roundRect(ctx, x + 1, CALENDAR.y, cellW - 2, CALENDAR.h, 5);
      ctx.stroke();
      text(ctx, String(day), x + cellW / 2, CALENDAR.y + 13, 11, PALETTE.accent, '800', 'center');
    }
  }
}

function drawSidebar(ctx, world, input) {
  ctx.fillStyle = 'rgba(255, 248, 231, 0.96)';
  roundRect(ctx, SIDEBAR.x + 6, SIDEBAR.y, SIDEBAR.w - 12, SIDEBAR.h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  roundRect(ctx, SIDEBAR.x + 6, SIDEBAR.y, SIDEBAR.w - 12, SIDEBAR.h, 14);
  ctx.stroke();

  text(ctx, 'Seed pouch', SIDEBAR.x + 18, SIDEBAR.y + 26, 16, PALETTE.ink, '800');
  text(ctx, 'click to plant', SIDEBAR.x + 18, SIDEBAR.y + 42, 11, PALETTE.inkSoft, '600');
  for (let i = 0; i < CROPS.length; i += 1) {
    const crop = CROPS[i];
    const row = seedRowRect(i);
    const selected = input.tool === 'seed' && input.seedIndex === i;
    if (selected) {
      ctx.fillStyle = '#f7e3b0';
      roundRect(ctx, row.x, row.y, row.w, row.h, 8);
      ctx.fill();
    }
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(row.x + 12, row.y + 15, 7, 0, TAU);
    ctx.fill();
    text(ctx, crop.name, row.x + 26, row.y + 19, 13, PALETTE.ink, selected ? '800' : '600');
    const owned = world.seeds[crop.id];
    text(ctx, `×${owned}`, row.x + row.w - 48, row.y + 19, 13, owned > 0 ? PALETTE.ink : '#b06a5a', '700', 'right');
    // Buy button.
    ctx.fillStyle = owned > 0 && world.coins >= crop.cost ? '#e8dcc0' : '#f0e8d4';
    roundRect(ctx, row.x + row.w - 42, row.y + 4, 40, 22, 6);
    ctx.fill();
    text(ctx, `+${crop.cost}c`, row.x + row.w - 22, row.y + 19, 11, world.coins >= crop.cost ? PALETTE.ink : '#a08a6a', '700', 'center');
  }
  const basketY = SIDEBAR.y + 336;
  text(ctx, 'Harvest basket', SIDEBAR.x + 18, basketY + 24, 16, PALETTE.ink, '800');
  let any = false;
  for (let i = 0; i < CROPS.length; i += 1) {
    const crop = CROPS[i];
    const count = world.harvest[crop.id];
    if (count === 0) continue;
    any = true;
    const row = harvestRowRect(i);
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(row.x + 10, row.y + 10, 6, 0, TAU);
    ctx.fill();
    text(ctx, `${crop.name} ×${count}`, row.x + 22, row.y + 15, 12, PALETTE.ink, '600');
    text(ctx, `+${salePrice(world, crop) * count}c`, row.x + row.w - 4, row.y + 15, 12, PALETTE.inkSoft, '600', 'right');
  }
  if (!any) {
    text(ctx, 'Nothing picked yet —', SIDEBAR.x + 18, basketY + 52, 12, PALETTE.inkSoft, '600');
    text(ctx, 'ripe crops glow gold.', SIDEBAR.x + 18, basketY + 68, 12, PALETTE.inkSoft, '600');
  }
  const summary = gardenSummary(world);
  const tipY = SIDEBAR.y + SIDEBAR.h - 58;
  ctx.fillStyle = '#f7e3b0';
  roundRect(ctx, SIDEBAR.x + 14, tipY, SIDEBAR.w - 28, 46, 8);
  ctx.fill();
  text(ctx, `Growing ${summary.growing} · Ripe ${summary.ripe}`, SIDEBAR.x + 24, tipY + 19, 12, PALETTE.ink, '700');
  text(ctx, summary.thirsty > 0 ? `${summary.thirsty} thirsty — water them!` : 'Soil is happy', SIDEBAR.x + 24, tipY + 36, 12, PALETTE.inkSoft, '600');
}

function drawGarden(ctx, world, input, time) {
  // Lawn.
  ctx.fillStyle = PALETTE.grass;
  roundRect(ctx, GARDEN.x - 8, GARDEN.y - 8, GARDEN.w + 16, GARDEN.h + 16, 18);
  ctx.fill();
  ctx.fillStyle = PALETTE.grassDark;
  for (let i = 0; i < 24; i += 1) {
    const gx = GARDEN.x + ((i * 137) % (GARDEN.w - 20));
    const gy = GARDEN.y + ((i * 89) % (GARDEN.h - 20));
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + 3, gy - 6);
    ctx.lineTo(gx + 6, gy);
    ctx.fill();
  }
  for (let bed = 0; bed < 4; bed += 1) {
    const bedBox = bedRect(bed);
    ctx.fillStyle = PALETTE.wood;
    roundRect(ctx, bedBox.x - 6, bedBox.y - 6, bedBox.w + 12, bedBox.h + 12, 12);
    ctx.fill();
    ctx.fillStyle = '#6e451f';
    roundRect(ctx, bedBox.x - 6, bedBox.y - 6, bedBox.w + 12, 10, 6);
    ctx.fill();
    for (let i = 0; i < 6; i += 1) {
      const plot = world.plots[bed * 6 + i];
      const r = plotRect(bed, i);
      const wet = plot.moisture >= 30;
      ctx.fillStyle = !plot.tilled ? PALETTE.grassDark : wet ? PALETTE.soilWet : PALETTE.soil;
      roundRect(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      if (plot.tilled) {
        ctx.strokeStyle = 'rgba(0,0,0,0.18)';
        ctx.lineWidth = 2;
        for (let row = 1; row <= 2; row += 1) {
          const fy = r.y + (r.h / 3) * row;
          ctx.beginPath();
          ctx.moveTo(r.x + 8, fy);
          ctx.lineTo(r.x + r.w - 8, fy);
          ctx.stroke();
        }
        if (wet) {
          droplet(ctx, r.x + r.w - 16, r.y + r.h - 14, 5, 'rgba(90, 170, 220, 0.9)');
        } else if (plot.crop) {
          droplet(ctx, r.x + r.w - 16, r.y + r.h - 14, 5, 'rgba(255, 220, 120, 0.95)');
        }
      }
      if (plot.weed) drawWeed(ctx, r.x, r.y, r.w, r.h, time);
      if (plot.crop) {
        const crop = CROPS.find((c) => c.id === plot.crop);
        drawPlant(ctx, crop, stageOf(plot), r.x + 6, r.y + 6, r.w - 12, r.h - 12, time, isRipe(plot));
      }
      if (plot.pest) drawPest(ctx, r.x + r.w / 2, r.y + 26, time);
      if (input.hoverPlot === plot) {
        ctx.strokeStyle = '#fff8e7';
        ctx.lineWidth = 3;
        roundRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 10);
        ctx.stroke();
      }
    }
  }
  const spot = gardenerSpot();
  drawGardener(ctx, input.tool, spot.x, spot.y, time);
}

function drawToolbar(ctx, world, input) {
  ctx.fillStyle = 'rgba(255, 248, 231, 0.96)';
  ctx.fillRect(TOOLBAR.x, TOOLBAR.y, TOOLBAR.w, TOOLBAR.h);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, TOOLBAR.y, VIEW.width, 2);
  for (let i = 0; i < TOOLS.length; i += 1) {
    const tool = TOOLS[i];
    const r = toolRect(i);
    const selected = input.tool === tool.id;
    ctx.fillStyle = selected ? '#f7e3b0' : '#efe6cf';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = PALETTE.accent;
      ctx.lineWidth = 2.5;
      roundRect(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.stroke();
    }
    drawToolIcon(ctx, tool.id, r.x + 10, r.y + 8, 26, PALETTE.ink);
    text(ctx, tool.label, r.x + 44, r.y + 26, 15, PALETTE.ink, selected ? '800' : '600');
    text(ctx, `[${tool.key}] ${tool.hint}`, r.x + 44, r.y + 42, 10, PALETTE.inkSoft, '600');
  }
  // What is in hand right now.
  const heldX = 212 + 5 * 128 + 10;
  text(ctx, input.tool === 'seed' ? `Planting: ${CROPS[input.seedIndex].name}` : `Tool: ${TOOLS.find((t) => t.id === input.tool).label}`, heldX, TOOLBAR.y + 32, 14, PALETTE.ink, '700');
  text(ctx, input.tool === 'seed' ? `${CROPS[input.seedIndex].days} days · sells ${salePrice(world, CROPS[input.seedIndex])}c` : 'Click a bed to use it', heldX, TOOLBAR.y + 50, 12, PALETTE.inkSoft, '600');
  // End Day button.
  const end = endDayRect();
  ctx.fillStyle = '#5b8c3e';
  roundRect(ctx, end.x, end.y, end.w, end.h, 12);
  ctx.fill();
  text(ctx, 'End Day  →', end.x + end.w / 2, end.y + 24, 18, '#fff', '800', 'center');
  text(ctx, '[Space] sleep & grow', end.x + end.w / 2, end.y + 42, 11, '#e8f4d8', '600', 'center');
}

function drawNotes(ctx, input) {
  for (const n of input.notes) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, n.life);
    const rise = (1.6 - n.life) * 22;
    ctx.font = '700 15px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255, 248, 231, 0.95)';
    ctx.strokeText(n.text, n.x, n.y - rise);
    ctx.fillStyle = n.color;
    ctx.fillText(n.text, n.x, n.y - rise);
    ctx.restore();
  }
}

/** The tool following the mouse, so the watering can is visibly in hand. */
function drawCursor(ctx, input) {
  if (!input.mouse.inside) return;
  const { x, y } = input.mouse;
  ctx.save();
  ctx.globalAlpha = 0.95;
  ctx.translate(x + 14, y + 10);
  if (input.tool === 'water') {
    ctx.rotate(-0.3);
    ctx.fillStyle = '#4a90c2';
    roundRect(ctx, -10, -8, 30, 22, 4);
    ctx.fill();
    ctx.strokeStyle = '#4a90c2';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(36, 8);
    ctx.stroke();
    ctx.fillStyle = '#3a7ab0';
    ctx.beginPath();
    ctx.arc(37, 9, 4.5, 0, TAU);
    ctx.fill();
    droplet(ctx, 40, 20, 4);
    droplet(ctx, 34, 26, 3);
  } else {
    drawToolIcon(ctx, input.tool, -12, -12, 26, '#3a2c1c');
  }
  ctx.restore();
}

function drawTitle(ctx, world, time) {
  ctx.fillStyle = 'rgba(58, 44, 28, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = 'rgba(255, 248, 231, 0.97)';
  roundRect(ctx, 240, 110, 800, 470, 20);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, 240, 110, 800, 470, 20);
  ctx.stroke();
  text(ctx, 'Sunpatch Garden', 640, 190, 52, PALETTE.ink, '800', 'center');
  text(ctx, 'A slow, sunny garden you grow one day at a time.', 640, 228, 18, PALETTE.inkSoft, '600', 'center');
  const lines = [
    'Till the beds, plant seeds, and keep the soil wet — crops grow overnight.',
    'Each crop ripens on its own schedule. Plant what the season loves:',
    'it sells for half as much again. Rain waters everything for free.',
    'Pests nibble leaves and weeds creep in — shoo them with the shovel.',
    `Earn ${GOAL_COINS} coins in ${TOTAL_DAYS} days to reach the season goal.`,
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 286 + i * 30, 16, PALETTE.ink, '600', 'center'));
  text(ctx, 'Mouse: use the tool in hand   ·   1–5 tools   ·   Q–U seeds   ·   Space: end the day', 640, 470, 14, PALETTE.inkSoft, '600', 'center');
  const start = startButtonRect();
  ctx.fillStyle = '#5b8c3e';
  roundRect(ctx, start.x, start.y, start.w, start.h, 14);
  ctx.fill();
  text(ctx, 'Start gardening', start.x + start.w / 2, start.y + 36, 20, '#fff', '800', 'center');
}

function drawOver(ctx, world) {
  ctx.fillStyle = 'rgba(58, 44, 28, 0.5)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = 'rgba(255, 248, 231, 0.97)';
  roundRect(ctx, 320, 120, 640, 480, 20);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, 320, 120, 640, 480, 20);
  ctx.stroke();
  const won = world.earned >= GOAL_COINS;
  text(ctx, won ? 'A season well grown!' : 'The season has ended', 640, 190, 36, PALETTE.ink, '800', 'center');
  text(ctx, won ? `You earned ${world.earned} coins — past the ${GOAL_COINS} goal.` : `You earned ${world.earned} of the ${GOAL_COINS}-coin goal.`, 640, 232, 17, PALETTE.inkSoft, '600', 'center');
  const rows = [
    ['Days gardened', String(TOTAL_DAYS)],
    ['Seeds planted', String(world.planted)],
    ['Crops harvested', String(world.harvested)],
    ['Times watered', String(world.watered)],
    ['Coins earned', `${world.earned}`],
  ];
  rows.forEach(([label, value], i) => {
    const y = 290 + i * 34;
    text(ctx, label, 420, y, 17, PALETTE.ink, '600');
    text(ctx, value, 860, y, 17, PALETTE.ink, '800', 'right');
  });
  let best = null;
  let bestCount = 0;
  for (const crop of CROPS) {
    if (world.harvest[crop.id] > bestCount) {
      bestCount = world.harvest[crop.id];
      best = crop;
    }
  }
  text(ctx, best ? `Your best crop: ${best.name} ×${bestCount}` : 'Plant a seed next time — the beds are waiting.', 640, 480, 16, PALETTE.ink, '600', 'center');
  const restart = restartButtonRect();
  ctx.fillStyle = '#5b8c3e';
  roundRect(ctx, restart.x, restart.y, restart.w, restart.h, 14);
  ctx.fill();
  text(ctx, 'Garden again  [R]', restart.x + restart.w / 2, restart.y + 36, 19, '#fff', '800', 'center');
}

/** Paint the whole frame for the current screen. */
export function render(ctx, world, input, screen, time) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawSky(ctx, world, time);
  drawTopBar(ctx, world);
  drawCalendar(ctx, world);
  drawSidebar(ctx, world, input);
  drawGarden(ctx, world, input, time);
  drawToolbar(ctx, world, input);
  if (world.weather.id === 'rain' && screen === 'play') drawRain(ctx, time);
  drawNotes(ctx, input);
  if (screen === 'play') drawCursor(ctx, input);
  if (screen === 'title') drawTitle(ctx, world, time);
  if (screen === 'over') drawOver(ctx, world);
}
