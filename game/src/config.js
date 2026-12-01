// Sunpatch Garden — every tunable in one place: the canvas, the calendar,
// the crops and what they pay, the weather, and the season goal.
// Nothing here is copied from another game; the numbers are tuned so a
// careful gardener clears the goal with a little room to spare.

export const VIEW = { width: 1280, height: 720 };

// The garden: four beds, six plots each.
export const BEDS = 4;
export const PLOTS_PER_BED = 6;
export const BED_COLS = 3;
export const BED_ROWS = 2;

// The calendar: four seasons of seven days, one 28-day year.
export const DAYS_PER_SEASON = 7;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_COLORS = ['#8fce6e', '#f2b544', '#e07b39', '#8fb8d8'];
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length; // 28
export const GOAL_COINS = 500;
export const START_COINS = 40;

// Soil: watered plots dry out; a crop only grows on damp soil.
export const WATER_ADD = 65;
export const MOISTURE_GROW_MIN = 30;
export const DRY_SUNNY = 38;
export const DRY_CLOUDY = 22;
export const RAIN_ADD = 55;

// Weather odds per new day (rain waters every plot for free).
export const WEATHER = [
  { id: 'sunny', label: 'Sunny', chance: 0.58 },
  { id: 'cloudy', label: 'Cloudy', chance: 0.27 },
  { id: 'rain', label: 'Rain', chance: 0.15 },
];

// Tools on the bottom bar, in order.
export const TOOLS = [
  { id: 'hoe', label: 'Hoe', key: '1', hint: 'Till soil' },
  { id: 'seed', label: 'Seeds', key: '2', hint: 'Plant seed' },
  { id: 'water', label: 'Water', key: '3', hint: 'Water plot' },
  { id: 'harvest', label: 'Harvest', key: '4', hint: 'Pick a crop' },
  { id: 'shovel', label: 'Shovel', key: '5', hint: 'Clear plot' },
];

// Crops: days to ripen, seed price, sale price, favourite season
// (a crop in its favourite season sells for 50% more), and the colour
// its fruit ripens to. Winter is too cold for anything to grow.
export const CROPS = [
  { id: 'radish', name: 'Radish', days: 2, cost: 3, price: 8, season: null, color: '#e14b6a', leaf: '#4d9e4d' },
  { id: 'carrot', name: 'Carrot', days: 3, cost: 5, price: 14, season: 'Spring', color: '#ef7d2e', leaf: '#5aa85a' },
  { id: 'lettuce', name: 'Lettuce', days: 2, cost: 4, price: 10, season: 'Spring', color: '#8fce6e', leaf: '#6db35a' },
  { id: 'tomato', name: 'Tomato', days: 4, cost: 8, price: 24, season: 'Summer', color: '#e23b2e', leaf: '#3f8f3f' },
  { id: 'sunflower', name: 'Sunflower', days: 3, cost: 6, price: 16, season: 'Summer', color: '#f2b544', leaf: '#4d9e4d' },
  { id: 'pumpkin', name: 'Pumpkin', days: 6, cost: 12, price: 40, season: 'Autumn', color: '#e07b39', leaf: '#3f7d3f' },
  { id: 'strawberry', name: 'Strawberry', days: 5, cost: 10, price: 30, season: 'Summer', color: '#d92638', leaf: '#4d9e4d' },
];

export const SEED_KEYS = ['q', 'w', 'e', 'r', 't', 'y', 'u'];

// Pests and weeds: how often they show up, and what they cost.
export const PEST_CHANCE_PER_DAY = 0.22;
export const WEED_CHANCE_PER_DAY = 0.18;
export const PEST_DAMAGE_DAYS = 2; // days a pest sits before it eats a growth stage

// The palette: one warm, soft garden of its own.
export const PALETTE = {
  skyTop: '#a8d8f0',
  skyBottom: '#e8f4d8',
  grass: '#7cb85c',
  grassDark: '#6aa84f',
  soil: '#7a5230',
  soilDark: '#5f3d22',
  soilWet: '#4e3018',
  path: '#d9c49a',
  wood: '#8a5a2b',
  panel: '#fff8e7',
  panelEdge: '#d8c49a',
  ink: '#3a2c1c',
  inkSoft: '#6b5636',
  accent: '#e07b39',
  gold: '#f2b544',
};
