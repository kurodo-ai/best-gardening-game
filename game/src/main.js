// Sunpatch Garden — the game loop. A canvas game with no build step:
// the page loads this module, it owns the world, the input and the
// renderer, and it plays the title screen, the garden, and the ending.

import { VIEW } from './config.js';
import { createWorld, resetWorld, endDay, EVENT_GOAL, EVENT_SEASON_OVER } from './world.js';
import { createInput, handleClick, handleKey, tickNotes, note } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { playDay, playWin } from './audio.js';
import { plotAtPoint } from './layout.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}

function toCanvasCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? '7') || 7;

const world = createWorld(seed);
const input = createInput();
let screen = 'title';
let time = 0;
let lastFrame = performance.now();

// A pretty garden behind the title: a few beds already growing.
function dressTitleGarden() {
  resetWorld(world, seed);
  const plan = ['radish', 'carrot', null, 'lettuce', 'tomato', null, 'sunflower', null, 'radish', 'carrot', null, null, null, 'lettuce', null, null, 'tomato', null, null, null, null, null, null, null];
  for (let i = 0; i < plan.length; i += 1) {
    const plot = world.plots[i];
    if (!plan[i]) continue;
    plot.tilled = true;
    plot.moisture = 70;
    plot.crop = plan[i];
    plot.growth = [0.4, 1.2, 0.6, 1.8, 0.9, 1.1][i % 6];
  }
}

function announce(message) {
  if (status) status.textContent = message;
}

function startGame() {
  resetWorld(world, seed);
  screen = 'play';
  announce('Day 1 of Spring. Till a bed, plant a seed, and water it.');
}

function restartGame() {
  resetWorld(world, seed);
  screen = 'play';
  announce('A new season begins. Day 1 of Spring.');
}

function onEndDay() {
  const events = endDay(world);
  playDay();
  if (events & EVENT_SEASON_OVER) {
    screen = 'over';
    if (events & EVENT_GOAL) playWin();
    announce(`The season has ended. You earned ${world.earned} coins.`);
    return;
  }
  if (events & EVENT_GOAL) {
    playWin();
    note(input, 640, 120, 'Season goal reached!', '#b06a00');
  }
  announce(`Day ${world.day}. ${world.weather.label}.`);
}

const hooks = { onStart: startGame, onRestart: restartGame, onEndDay };

if (shotName) {
  // A staged screenshot: the world is played forward, then frozen on
  // the play screen with the watering can in hand.
  const staged = stageShot(shotName, world, seed);
  screen = staged.screen;
  input.tool = staged.tool;
  input.seedIndex = staged.seedIndex;
} else {
  dressTitleGarden();
}

canvas.addEventListener('click', (event) => {
  const { x, y } = toCanvasCoords(event);
  handleClick(input, world, screen, x, y, hooks);
});

canvas.addEventListener('mousemove', (event) => {
  const { x, y } = toCanvasCoords(event);
  input.mouse.x = x;
  input.mouse.y = y;
  input.mouse.inside = true;
  input.hoverPlot = screen === 'play' ? plotAtPoint(world, x, y) : null;
});

canvas.addEventListener('mouseleave', () => {
  input.mouse.inside = false;
  input.hoverPlot = null;
});

window.addEventListener('keydown', (event) => {
  if ([' ', 'ArrowUp', 'ArrowDown'].includes(event.key)) event.preventDefault();
  handleKey(input, world, screen, event.key, hooks);
});

window.addEventListener('resize', fitCanvas);
fitCanvas();

function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  time += dt;
  tickNotes(input, dt);
  render(ctx, world, input, screen, time);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
