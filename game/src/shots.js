// shots.js — staged scenes for the entry's screenshots. Every shot is a real
// render of the game's own code, with the state pre-set so the cover shows the
// full game at a glance: beds at every growth stage, the can in hand, both
// inventories and the season calendar. ?shot=cover|title|harvest|rain&seed=N

import { newGame, plantSeed, waterPlot, harvestPlot } from './state.js';
import { CROP_ORDER } from './crops.js';

// Fill beds with a spread of crops at every stage, plus one weed and one pest.
export function stageGarden(state) {
  const plan = [
    // [plotIndex, crop, points, water]
    [0, 'carrot', 4, 3], [1, 'carrot', 2, 3], [2, 'lettuce', 4, 2], [3, 'lettuce', 1, 3],
    [4, 'tomato', 6, 3], [5, 'tomato', 3, 2], [6, 'sunflower', 6, 3], [7, 'sunflower', 0, 1],
    [8, 'pumpkin', 8, 3], [9, 'pumpkin', 4, 2], [10, 'berry', 10, 3], [11, 'berry', 5, 2],
    [12, 'carrot', 0, 1], [13, 'tomato', 5, 3], [14, 'lettuce', 3, 2], [15, 'sunflower', 4, 3],
    [16, 'pumpkin', 2, 1], [17, 'berry', 7, 3], [18, 'carrot', 3, 2], [19, 'tomato', 2, 1],
    [20, 'lettuce', 0, 3], [21, 'sunflower', 6, 2], [22, 'pumpkin', 6, 3], [23, 'berry', 2, 1],
    [24, 'carrot', 4, 3], [25, 'tomato', 6, 3], [26, 'lettuce', 2, 2], [27, 'sunflower', 3, 3],
    [28, 'pumpkin', 0, 1], [29, 'berry', 9, 3], [30, 'carrot', 1, 2], [31, 'tomato', 4, 3],
  ];
  for (const [idx, crop, points, water] of plan) {
    const p = state.plots[idx];
    p.crop = crop; p.points = points; p.water = water;
  }
  state.plots[20].weed = true;
  state.plots[20].crop = null;
  state.plots[13].pest = true;
  state.harvest = { carrot: 4, lettuce: 3, tomato: 2, sunflower: 1, pumpkin: 1, berry: 0 };
  state.seeds = { carrot: 6, lettuce: 5, tomato: 4, sunflower: 4, pumpkin: 3, berry: 2 };
  state.coins = 127;
  state.water = 9;
  state.tool = 'can';
  state.selectedSeed = 'tomato';
  state.message = 'Wildwood in full bloom — beds at every stage. Water, harvest, sell!';
}

export function applyShot(state, params) {
  const shot = params.get('shot') || 'play';
  const seed = parseInt(params.get('seed') || '20261201', 10) || 20261201;
  if (shot === 'title') {
    stageGarden(state);
    state.screen = 'title';
    return state;
  }
  if (shot === 'cover') {
    state.day = 4;
    stageGarden(state);
    state.screen = 'play';
    return state;
  }
  if (shot === 'harvest') {
    state.day = 6;
    stageGarden(state);
    state.screen = 'play';
    // Simulate a finished day so the summary shows real totals.
    state.lastDay = { harvested: 9, earned: 74, waterUsed: 8, weedsPulled: 3, beesHelped: 6, weather: 'sunny', season: 'Spring' };
    state.stats.harvested = 23;
    state.stats.earned = 186;
    state.stats.waterUsed = 31;
    state.stats.weedsPulled = 7;
    state.stats.beesHelped = 18;
    state.coins = 214;
    state.screen = 'dayend';
    return state;
  }
  if (shot === 'rain') {
    state.day = 3;
    // Force a rainy forecast for the shot.
    state.forecast = state.forecast.map(() => 'rain');
    stageGarden(state);
    state.screen = 'play';
    state.message = 'Rain front! Every bed waters itself tonight — save your can.';
    return state;
  }
  return state;
}
