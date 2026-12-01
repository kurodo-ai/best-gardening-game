// The garden itself: beds and plots, the season calendar, the weather,
// the seed and harvest inventories, and what happens when a day ends.
// No drawing here — render.js reads this state and paints it.

import {
  BEDS, PLOTS_PER_BED, DAYS_PER_SEASON, SEASONS, TOTAL_DAYS, GOAL_COINS,
  START_COINS, WATER_ADD, MOISTURE_GROW_MIN, DRY_SUNNY, DRY_CLOUDY,
  RAIN_ADD, WEATHER, CROPS, PEST_CHANCE_PER_DAY, WEED_CHANCE_PER_DAY,
  PEST_DAMAGE_DAYS,
} from './config.js';
import { mulberry32, weightedPick, randInt, shuffled } from './random.js';

export const STAGE_COUNT = 5; // 0 seed mound … 4 ripe
export const EVENT_DAY_OVER = 1;
export const EVENT_GOAL = 2;
export const EVENT_SEASON_OVER = 4;
export const EVENT_PEST = 8;

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function createWorld(seed) {
  const rand = mulberry32(seed);
  const plots = [];
  for (let bed = 0; bed < BEDS; bed += 1) {
    for (let i = 0; i < PLOTS_PER_BED; i += 1) {
      plots.push({
        bed, index: i, tilled: false, crop: null,
        growth: 0, moisture: 0, weed: false, pest: false, pestDays: 0,
      });
    }
  }
  const seeds = {};
  for (const crop of CROPS) seeds[crop.id] = 0;
  seeds.radish = 4;
  seeds.carrot = 2;
  seeds.lettuce = 2;
  const harvest = {};
  for (const crop of CROPS) harvest[crop.id] = 0;
  return {
    rand, seed, plots, seeds, harvest,
    coins: START_COINS, earned: 0, harvested: 0, planted: 0, watered: 0,
    day: 1, weather: weightedPick(rand, WEATHER),
    goalReached: false, over: false, log: [],
  };
}

export function resetWorld(world, seed) {
  const fresh = createWorld(seed);
  for (const key of Object.keys(fresh)) world[key] = fresh[key];
}

function plotAt(world, bed, index) {
  return world.plots[bed * PLOTS_PER_BED + index];
}

/** Growth stage 0–4 of a planted plot, from its growth in days. */
export function stageOf(plot) {
  if (!plot.crop) return -1;
  const crop = cropById(plot.crop);
  const fraction = Math.min(1, plot.growth / crop.days);
  return Math.min(STAGE_COUNT - 1, Math.floor(fraction * STAGE_COUNT));
}

export function isRipe(plot) {
  return plot.crop !== null && stageOf(plot) === STAGE_COUNT - 1;
}

export function salePrice(world, crop) {
  const bonus = crop.season === seasonOf(world.day) ? 1.5 : 1;
  return Math.round(crop.price * bonus);
}

/** Use the hoe on a plot: till untilled soil. Returns a short note or ''. */
export function useHoe(world, plot) {
  if (plot.tilled) return '';
  plot.tilled = true;
  plot.moisture = 20;
  return 'Tilled';
}

/** Plant the selected seed in a tilled, empty plot. */
export function useSeed(world, plot, cropId) {
  if (!plot.tilled) return 'Till the soil first';
  if (plot.crop) return 'Something grows here already';
  if (plot.weed) return 'Clear the weed first';
  if (world.seeds[cropId] <= 0) return 'No seeds — buy more below';
  const crop = cropById(cropId);
  if (seasonOf(world.day) === 'Winter') return 'Too cold — nothing grows in Winter';
  if (world.coins < 0) return '';
  world.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  world.planted += 1;
  return `Planted ${crop.name}`;
}

/** Water a plot: wet soil, and a crop drinks at once. */
export function useWater(world, plot) {
  if (!plot.tilled) return 'Till the soil first';
  plot.moisture = Math.min(100, plot.moisture + WATER_ADD);
  world.watered += 1;
  return 'Watered';
}

/** Harvest a ripe crop: it sells at once and lands in the basket. */
export function useHarvest(world, plot) {
  if (!plot.crop) return 'Nothing to pick here';
  if (!isRipe(plot)) return 'Not ripe yet — give it sun and water';
  const crop = cropById(plot.crop);
  const price = salePrice(world, crop);
  world.coins += price;
  world.earned += price;
  world.harvest[crop.id] += 1;
  world.harvested += 1;
  plot.crop = null;
  plot.growth = 0;
  const reached = !world.goalReached && world.earned >= GOAL_COINS;
  if (reached) world.goalReached = true;
  return `Picked ${crop.name} · +${price} coins${reached ? ' · Goal reached!' : ''}`;
}

/** Clear a weed or shoo a pest off a plot. */
export function useShovel(world, plot) {
  if (plot.pest) {
    plot.pest = false;
    plot.pestDays = 0;
    return 'Pest shooed away';
  }
  if (plot.weed) {
    plot.weed = false;
    return 'Weed pulled';
  }
  if (plot.crop) return 'A crop grows here — leave it be';
  if (plot.tilled) {
    plot.tilled = false;
    plot.moisture = 0;
    return 'Soil smoothed back';
  }
  return '';
}

/** Buy one packet of a seed. Returns a note. */
export function buySeed(world, cropId) {
  const crop = cropById(cropId);
  if (world.coins < crop.cost) return 'Not enough coins yet';
  world.coins -= crop.cost;
  world.seeds[cropId] += 1;
  return `Bought ${crop.name} seeds`;
}

/** Roll tomorrow's weather, grow what is watered, and bring in pests and weeds. */
export function endDay(world) {
  let events = EVENT_DAY_OVER;
  const raining = world.weather.id === 'rain';
  for (const plot of world.plots) {
    if (!plot.tilled) continue;
    // Soil dries by the weather, or soaks in the rain.
    if (raining) plot.moisture = Math.min(100, plot.moisture + RAIN_ADD);
    else plot.moisture = Math.max(0, plot.moisture - (world.weather.id === 'sunny' ? DRY_SUNNY : DRY_CLOUDY));
    // A crop grows on damp soil, and barely at all on dry soil.
    if (plot.crop) {
      if (seasonOf(world.day) !== 'Winter') {
        plot.growth += plot.moisture >= MOISTURE_GROW_MIN ? 1 : 0.25;
      }
      if (plot.pest) {
        plot.pestDays += 1;
        if (plot.pestDays >= PEST_DAMAGE_DAYS) {
          plot.growth = Math.max(0, plot.growth - 1);
          plot.pest = false;
          plot.pestDays = 0;
          world.log.push('A pest nibbled a crop back a stage');
        }
      }
    }
    // Weeds creep onto empty tilled plots.
    if (plot.tilled && !plot.crop && !plot.weed && world.rand() < WEED_CHANCE_PER_DAY) {
      plot.weed = true;
    }
  }
  // Pests settle on a random growing crop.
  if (world.rand() < PEST_CHANCE_PER_DAY) {
    const growing = shuffled(world.rand, world.plots.filter((p) => p.crop && !isRipe(p) && !p.pest));
    if (growing.length > 0) {
      growing[0].pest = true;
      growing[0].pestDays = 0;
      events |= EVENT_PEST;
      world.log.push('Pests! Something is nibbling the leaves');
    }
  }
  world.day += 1;
  if (world.day > TOTAL_DAYS) {
    world.over = true;
    events |= EVENT_SEASON_OVER;
    if (world.earned >= GOAL_COINS) events |= EVENT_GOAL;
    return events;
  }
  world.weather = weightedPick(world.rand, WEATHER);
  world.log.push(`Day ${world.day} — ${seasonOf(world.day)} · ${world.weather.label}`);
  return events;
}

/** Counts for the HUD: tilled, growing, ripe, thirsty plots. */
export function gardenSummary(world) {
  let tilled = 0;
  let growing = 0;
  let ripe = 0;
  let thirsty = 0;
  for (const plot of world.plots) {
    if (!plot.tilled) continue;
    tilled += 1;
    if (plot.crop) {
      if (isRipe(plot)) ripe += 1;
      else growing += 1;
      if (plot.moisture < MOISTURE_GROW_MIN) thirsty += 1;
    }
  }
  return { tilled, growing, ripe, thirsty };
}
