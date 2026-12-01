// The staged scenes behind ?shot=cover|day|rain|harvest. Each one plays
// the real rules forward from a fresh world for a fixed number of days,
// planting and watering by a simple plan, so the frame is what a real
// game looks like at that point — and the same seed always grows the
// same frame. Every scene leaves the watering can in hand, beds at
// several stages of growth, and the seed and harvest inventories full.

import { CROPS } from './config.js';
import { createWorld, endDay, useHoe, useSeed, useWater, isRipe, useHarvest } from './world.js';

function tillAll(world) {
  for (const plot of world.plots) useHoe(world, plot);
}

function plantPattern(world, plan) {
  // plan: one crop id per plot, in plot order; null leaves the plot bare.
  for (let i = 0; i < plan.length && i < world.plots.length; i += 1) {
    const cropId = plan[i];
    if (!cropId) continue;
    world.seeds[cropId] += 1;
    useSeed(world, world.plots[i], cropId);
  }
}

function waterAll(world) {
  for (const plot of world.plots) {
    if (plot.tilled) useWater(world, plot);
  }
}

function harvestRipe(world) {
  for (const plot of world.plots) {
    if (isRipe(plot)) useHarvest(world, plot);
  }
}

function advanceDays(world, days, eachMorning) {
  for (let d = 0; d < days; d += 1) {
    if (eachMorning) eachMorning();
    endDay(world);
  }
}

const MIXED = [
  'radish', 'carrot', 'tomato', 'lettuce',
  'sunflower', 'pumpkin', 'strawberry', 'radish',
  'carrot', 'tomato', 'lettuce', 'sunflower',
  'pumpkin', 'strawberry', 'radish', 'carrot',
  'tomato', 'lettuce', 'sunflower', 'pumpkin',
  'strawberry', 'radish', 'carrot', 'tomato',
];

/**
 * Stage `world` into the named scene and return the screen to draw.
 * Any other name is the cover scene.
 */
export function stageShot(name, world, seed) {
  const fresh = createWorld(seed);
  for (const key of Object.keys(fresh)) world[key] = fresh[key];

  if (name === 'day') {
    // Spring, day 7: a lush garden mid-season, old tomatoes and pumpkins
    // ripening beside freshly planted beds, the basket holding a first harvest.
    tillAll(world);
    plantPattern(world, MIXED);
    waterAll(world);
    advanceDays(world, 3, () => waterAll(world));
    harvestRipe(world);
    plantPattern(world, ['tomato', 'sunflower', 'pumpkin', 'strawberry', 'carrot', 'lettuce', 'tomato', 'sunflower', 'pumpkin', 'strawberry', 'carrot', 'lettuce', 'tomato', 'sunflower', 'pumpkin', 'strawberry', 'carrot', 'lettuce', 'tomato', 'sunflower', 'pumpkin', 'strawberry', 'carrot', 'lettuce']);
    advanceDays(world, 3, () => waterAll(world));
    world.weather = { id: 'sunny', label: 'Sunny', chance: 0.58 };
    return { screen: 'play', tool: 'water', seedIndex: 3 };
  }

  if (name === 'rain') {
    // Autumn, day 15: rain over the beds, pumpkins fat and nearly ripe,
    // wet soil everywhere, a full basket from the summer.
    tillAll(world);
    plantPattern(world, MIXED);
    waterAll(world);
    advanceDays(world, 10, () => waterAll(world));
    harvestRipe(world);
    plantPattern(world, ['pumpkin', 'pumpkin', 'tomato', 'strawberry', 'carrot', 'lettuce', 'pumpkin', 'pumpkin', 'tomato', 'strawberry', 'carrot', 'lettuce', 'pumpkin', 'pumpkin', 'tomato', 'strawberry', 'carrot', 'lettuce', 'pumpkin', 'pumpkin', 'tomato', 'strawberry', 'carrot', 'lettuce']);
    advanceDays(world, 4, () => waterAll(world));
    world.weather = { id: 'rain', label: 'Rain', chance: 0.15 };
    return { screen: 'play', tool: 'water', seedIndex: 5 };
  }

  if (name === 'harvest') {
    // Late season, day 24: beds full of ripe crops glowing gold, the
    // basket heavy, the goal nearly reached.
    tillAll(world);
    plantPattern(world, MIXED);
    waterAll(world);
    advanceDays(world, 4, () => waterAll(world));
    harvestRipe(world);
    plantPattern(world, MIXED);
    advanceDays(world, 6, () => waterAll(world));
    harvestRipe(world);
    plantPattern(world, ['radish', 'radish', 'lettuce', 'lettuce', 'carrot', 'carrot', 'sunflower', 'sunflower', 'tomato', 'tomato', 'strawberry', 'strawberry', 'pumpkin', 'pumpkin', 'radish', 'carrot', 'lettuce', 'sunflower', 'tomato', 'strawberry', 'pumpkin', 'radish', 'carrot', 'lettuce']);
    advanceDays(world, 5, () => waterAll(world));
    world.weather = { id: 'sunny', label: 'Sunny', chance: 0.58 };
    return { screen: 'play', tool: 'harvest', seedIndex: 0 };
  }

  // Cover: spring, day 4 — the first beds at every stage of growth,
  // the gardener holding the watering can, seeds and harvest on show.
  tillAll(world);
  plantPattern(world, MIXED);
  waterAll(world);
  advanceDays(world, 2, () => waterAll(world));
  plantPattern(world, [null, null, null, null, null, null, 'radish', 'radish', 'lettuce', null, null, null, null, null, null, null, null, null, null, null, null, null, null, null]);
  waterAll(world);
  advanceDays(world, 1, () => waterAll(world));
  world.weather = { id: 'sunny', label: 'Sunny', chance: 0.58 };
  return { screen: 'play', tool: 'water', seedIndex: 0 };
}

export { CROPS };
