// Mouse and keyboard: which tool is in hand, which seed is chosen,
// and what a click on a plot, a seed row or a button does.

import { TOOLS, CROPS, SEED_KEYS } from './config.js';
import { useHoe, useSeed, useWater, useHarvest, useShovel, buySeed } from './world.js';
import { plotAtPoint, seedRowAtPoint, toolAtPoint, inside, endDayRect, muteRect, plotRect, startButtonRect, restartButtonRect } from './layout.js';
import { playPlant, playWater, playHarvest, playTill, playPop, playCoin, toggleMute, isMuted } from './audio.js';

export function createInput() {
  return {
    tool: 'water',
    seedIndex: 0,
    mouse: { x: -100, y: -100, inside: false },
    hoverPlot: null,
    // Short-lived floating notes ("Planted Tomato", "+24 coins") the renderer draws.
    notes: [],
  };
}

export function note(input, x, y, text, color = '#3a2c1c') {
  input.notes.push({ x, y, text, color, life: 1.6 });
}

export function tickNotes(input, dt) {
  for (const n of input.notes) n.life -= dt;
  input.notes = input.notes.filter((n) => n.life > 0);
}

function applyTool(input, world, plot) {
  const rect = plotRect(plot.bed, plot.index);
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  let message = '';
  if (input.tool === 'hoe') {
    message = useHoe(world, plot);
    if (message) playTill();
  } else if (input.tool === 'seed') {
    const crop = CROPS[input.seedIndex];
    message = useSeed(world, plot, crop.id);
    if (message.startsWith('Planted')) playPlant();
  } else if (input.tool === 'water') {
    message = useWater(world, plot);
    if (message) playWater();
  } else if (input.tool === 'harvest') {
    message = useHarvest(world, plot);
    if (message.startsWith('Picked')) {
      playHarvest();
      playCoin();
    }
  } else if (input.tool === 'shovel') {
    message = useShovel(world, plot);
    if (message) playPop();
  }
  if (message) note(input, cx, rect.y - 6, message);
  return message;
}

/**
 * Handle a click at canvas coordinates (x, y). `hooks` carries the
 * callbacks the game wires in: onEndDay, onStart, onRestart.
 * Returns true when the click did something.
 */
export function handleClick(input, world, screen, x, y, hooks) {
  if (screen === 'title') {
    if (hooks.onStart && inside(startButtonRect(), x, y)) {
      hooks.onStart();
      return true;
    }
    return false;
  }
  if (screen === 'over') {
    if (hooks.onRestart && inside(restartButtonRect(), x, y)) {
      hooks.onRestart();
      return true;
    }
    return false;
  }
  if (screen !== 'play') return false;

  // Mute toggle in the top bar.
  if (inside(muteRect(), x, y)) {
    toggleMute();
    return true;
  }
  // End Day button.
  if (inside(endDayRect(), x, y)) {
    if (hooks.onEndDay) hooks.onEndDay();
    return true;
  }
  // Tool buttons.
  const toolIndex = toolAtPoint(x, y);
  if (toolIndex >= 0) {
    input.tool = TOOLS[toolIndex].id;
    playPop();
    return true;
  }
  // Seed rows: pick the seed; the little coin button buys one more.
  const seedIndex = seedRowAtPoint(x, y);
  if (seedIndex >= 0) {
    const row = { x: 10, y: 150 + seedIndex * 34, w: 176, h: 30 };
    const buyZone = x > row.x + row.w - 44;
    if (buyZone) {
      const message = buySeed(world, CROPS[seedIndex].id);
      note(input, row.x + row.w / 2, row.y - 4, message);
      if (message.startsWith('Bought')) playCoin();
    } else {
      input.seedIndex = seedIndex;
      input.tool = 'seed';
      playPop();
    }
    return true;
  }
  // A plot: use the tool in hand.
  const plot = plotAtPoint(world, x, y);
  if (plot) {
    applyTool(input, world, plot);
    return true;
  }
  return false;
}

/** Handle a key press. Returns true when the key did something. */
export function handleKey(input, world, screen, key, hooks) {
  const lower = key.toLowerCase();
  if (screen === 'title' && (key === 'Enter' || key === ' ')) {
    if (hooks.onStart) hooks.onStart();
    return true;
  }
  if (screen === 'over' && (key === 'r' || key === 'R' || key === 'Enter')) {
    if (hooks.onRestart) hooks.onRestart();
    return true;
  }
  if (screen !== 'play') return false;
  if (lower === 'm') {
    toggleMute();
    return true;
  }
  if (key === ' ' || lower === 'n') {
    if (hooks.onEndDay) hooks.onEndDay();
    return true;
  }
  const toolIndex = TOOLS.findIndex((t) => t.key === key);
  if (toolIndex >= 0) {
    input.tool = TOOLS[toolIndex].id;
    playPop();
    return true;
  }
  const seedIndex = SEED_KEYS.indexOf(lower);
  if (seedIndex >= 0 && seedIndex < CROPS.length) {
    input.seedIndex = seedIndex;
    input.tool = 'seed';
    playPop();
    return true;
  }
  return false;
}

export { isMuted };
