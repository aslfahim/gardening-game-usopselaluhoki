// state.js — the allotment itself: plots, weather fronts, bees, seasons, coins.
// One garden is 8 beds by 4 rows. Soil moisture and growth carry between days;
// that carry-over is the heart of the game.

import { CROPS, CROP_ORDER, overnightPoints } from './crops.js';

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 10;
export const COLS = 8;
export const ROWS = 4;
export const CAN_CAPACITY = 12;
export const WEATHERS = ['sunny', 'rain', 'cloudy', 'storm'];

export const WEATHER_LABEL = {
  sunny: 'Sunny', rain: 'Rain', cloudy: 'Cloudy', storm: 'Storm front',
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function emptyPlot() {
  return { crop: null, points: 0, water: 0, weed: false, pest: false, wilted: false };
}

export function newGame(seed) {
  const rng = mulberry32(seed || 20261201);
  const plots = [];
  for (let i = 0; i < COLS * ROWS; i++) plots.push(emptyPlot());
  const state = {
    seed: seed || 20261201,
    screen: 'title', // title | play | pause | dayend | seasonend
    seasonIndex: 0,
    day: 1,
    coins: 40,
    water: CAN_CAPACITY,
    tool: 'can', // can | trowel | hand
    selectedSeed: 'carrot',
    seeds: { carrot: 5, lettuce: 4, tomato: 3, sunflower: 3, pumpkin: 2, berry: 1 },
    harvest: { carrot: 0, lettuce: 0, tomato: 0, sunflower: 0, pumpkin: 0, berry: 0 },
    plots,
    forecast: [],
    bees: 2,
    message: 'Welcome to Wildwood Allotment! Pick a seed, plant it, water it.',
    stats: { harvested: 0, earned: 0, waterUsed: 0, weedsPulled: 0, beesHelped: 0, planted: 0 },
    dayStats: { harvested: 0, earned: 0, waterUsed: 0, weedsPulled: 0, beesHelped: 0 },
    seasonStats: { harvested: 0, earned: 0, waterUsed: 0, weedsPulled: 0 },
    dayNumber: 1,
    stormHit: null,
    rng,
  };
  state.forecast = makeForecast(state);
  return state;
}

export function seasonName(state) { return SEASONS[state.seasonIndex]; }

export function todaysWeather(state) { return state.forecast[state.day - 1]; }

export function makeForecast(state) {
  const rng = mulberry32(state.seed + state.seasonIndex * 7919);
  const out = [];
  for (let d = 0; d < DAYS_PER_SEASON; d++) {
    const r = rng();
    out.push(r < 0.48 ? 'sunny' : r < 0.68 ? 'rain' : r < 0.88 ? 'cloudy' : 'storm');
  }
  return out;
}

// Bees grow with sunflowers in bloom; they visit crops and hurry them along.
export function recountBees(state) {
  const blooms = state.plots.filter((p) => p.crop === 'sunflower' && p.points >= 2).length;
  state.bees = Math.min(12, 2 + blooms * 2);
}

export function buySeed(state, id) {
  const crop = CROPS[id];
  if (state.coins < crop.cost) { state.message = `Not enough coins for ${crop.name} seeds (${crop.cost}c). Sell some harvest!`; return false; }
  state.coins -= crop.cost;
  state.seeds[id] += 1;
  state.message = `Bought 1 ${crop.name} seed for ${crop.cost} coins.`;
  return true;
}

export function plantSeed(state, idx) {
  const plot = state.plots[idx];
  if (!plot || plot.crop || plot.weed || plot.wilted) return false;
  const id = state.selectedSeed;
  if (state.seeds[id] <= 0) { state.message = `No ${CROPS[id].name} seeds left — click + to buy more.`; return false; }
  state.seeds[id] -= 1;
  plot.crop = id; plot.points = 0; plot.water = Math.max(plot.water, 1);
  state.stats.planted += 1;
  state.message = `Planted ${CROPS[id].name}. Water it and watch it grow.`;
  recountBees(state);
  return true;
}

export function waterPlot(state, idx) {
  const plot = state.plots[idx];
  if (!plot) return false;
  if (state.water <= 0) { state.message = 'Can is empty! Click the pond (or press F) to refill.'; return false; }
  if (plot.water >= 3) { state.message = 'That bed is soaked already.'; return false; }
  state.water -= 1;
  plot.water = 3;
  state.stats.waterUsed += 1;
  state.dayStats.waterUsed += 1;
  state.message = 'Splish! Bed watered — it will drink overnight.';
  return true;
}

export function clearPlot(state, idx) {
  const plot = state.plots[idx];
  if (!plot) return false;
  if (plot.weed) {
    plot.weed = false;
    state.stats.weedsPulled += 1; state.dayStats.weedsPulled += 1; state.seasonStats.weedsPulled += 1;
    state.message = 'Weed pulled. The bed breathes again.';
    return 'weed';
  }
  if (plot.pest) {
    plot.pest = false;
    state.message = 'Aphids brushed off. The crop can grow again.';
    return 'pest';
  }
  if (plot.wilted) {
    state.plots[idx] = emptyPlot();
    state.message = 'Cleared the storm-wilted plant.';
    return 'wilt';
  }
  return false;
}

export function harvestPlot(state, idx) {
  const plot = state.plots[idx];
  if (!plot || !plot.crop) return false;
  const crop = CROPS[plot.crop];
  if (plot.points < crop.days * 2) { state.message = `${crop.name} is not ready yet — wait for it to ripen.`; return false; }
  state.harvest[plot.crop] += 1;
  state.stats.harvested += 1; state.dayStats.harvested += 1; state.seasonStats.harvested += 1;
  state.message = `Harvested a ${crop.name}! Worth ${crop.sell} coins at the stall.`;
  state.plots[idx] = emptyPlot();
  recountBees(state);
  return true;
}

export function sellHarvest(state) {
  let total = 0; let count = 0;
  for (const id of CROP_ORDER) {
    const n = state.harvest[id];
    if (n > 0) { total += n * CROPS[id].sell; count += n; state.harvest[id] = 0; }
  }
  if (count === 0) { state.message = 'Harvest basket is empty — grow something first!'; return 0; }
  state.coins += total;
  state.stats.earned += total; state.dayStats.earned += total; state.seasonStats.earned += total;
  state.message = `Sold ${count} crops at the market stall for ${total} coins!`;
  return total;
}

export function refillCan(state) {
  if (state.water === CAN_CAPACITY) { state.message = 'Can is already full.'; return false; }
  state.water = CAN_CAPACITY;
  state.message = 'Can refilled at the pond. Fresh and cold.';
  return true;
}

// --- day and season turns -------------------------------------------------

export function endDay(state) {
  const weather = todaysWeather(state);
  const season = seasonName(state);
  const beeVisits = [];
  // Bees pick random growing crops to hurry along.
  const growing = state.plots.map((p, i) => (p.crop && !p.pest ? i : -1)).filter((i) => i >= 0);
  const visits = Math.min(state.bees, growing.length);
  for (let k = 0; k < visits; k++) {
    const pick = growing[Math.floor(state.rng() * growing.length)];
    if (pick !== undefined && !beeVisits.includes(pick)) beeVisits.push(pick);
  }
  state.plots.forEach((plot, i) => {
    if (!plot.crop) return;
    plot.points += overnightPoints(plot, weather, beeVisits.includes(i), season);
    if (weather === 'rain') plot.water = 3;
    else if (plot.water > 0) plot.water -= 1;
  });
  state.dayStats.beesHelped = beeVisits.length;
  state.stats.beesHelped += beeVisits.length;
  // Snapshot the day for the summary screen before the counters reset.
  state.lastDay = { ...state.dayStats, weather, season };
  state.stormHit = null;
  if (weather === 'storm') {
    const victims = state.plots.map((p, i) => (p.crop ? i : -1)).filter((i) => i >= 0);
    if (victims.length > 0 && state.rng() < 0.6) {
      const hit = victims[Math.floor(state.rng() * victims.length)];
      state.plots[hit].wilted = true;
      state.stormHit = CROPS[state.plots[hit].crop].name;
    }
  }
  // New weeds and aphids creep in overnight.
  state.plots.forEach((plot) => {
    if (!plot.crop && !plot.weed && state.rng() < 0.10) plot.weed = true;
    if (plot.crop && !plot.pest && !plot.wilted && state.rng() < 0.08) plot.pest = true;
  });
  recountBees(state);
  if (state.day >= DAYS_PER_SEASON) {
    state.screen = 'seasonend';
  } else {
    state.day += 1;
    state.dayNumber += 1;
    state.screen = 'dayend';
  }
  state.dayStats = { harvested: 0, earned: 0, waterUsed: 0, weedsPulled: 0, beesHelped: 0 };
}

export function nextSeason(state) {
  state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
  state.day = 1;
  state.forecast = makeForecast(state);
  state.seasonStats = { harvested: 0, earned: 0, waterUsed: 0, weedsPulled: 0 };
  state.screen = 'play';
  state.message = `${seasonName(state)} arrives at Wildwood! ${seasonName(state) === 'Winter' ? 'Growth is slow — Wildberries hold on.' : 'Fresh beds, fresh chances.'}`;
}

export function startDay(state) { state.screen = 'play'; }
