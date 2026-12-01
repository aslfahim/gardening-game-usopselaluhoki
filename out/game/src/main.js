// main.js — Wildwood Allotment: input, game loop and screen wiring.
// Keyboard + mouse. Click a bed with the selected tool; keys 1-6 pick seeds.

import { newGame, plantSeed, waterPlot, clearPlot, harvestPlot, sellHarvest, refillCan, buySeed, endDay, nextSeason, startDay, seasonName } from './state.js';
import { draw, hitAreas, plotAt, W, H } from './render.js';
import { sfx, ensureAudio, toggleMute } from './audio.js';
import { applyShot } from './shots.js';
import { CROP_ORDER } from './crops.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seedParam = parseInt(params.get('seed') || '', 10);
let state = newGame(Number.isFinite(seedParam) ? seedParam : 20261201);
applyShot(state, params);

function announce() {
  if (statusEl) statusEl.textContent = state.message;
}

function inRect(x, y, r) { return r && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h; }

function canvasPos(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (evt.clientX - rect.left) * (W / rect.width),
    y: (evt.clientY - rect.top) * (H / rect.height),
  };
}

function tendBed(idx) {
  if (state.screen !== 'play') return;
  const plot = state.plots[idx];
  if (state.tool === 'can') {
    if (waterPlot(state, idx)) sfx.water();
    else sfx.error();
  } else if (state.tool === 'trowel') {
    const done = clearPlot(state, idx);
    if (done) sfx.weed();
    else if (plot.crop) { state.message = 'Nothing to clear here — that crop is growing fine.'; sfx.error(); }
    else sfx.error();
  } else {
    if (harvestPlot(state, idx)) { sfx.harvest(); sfx.coin(); }
    else sfx.error();
  }
  announce();
}

canvas.addEventListener('pointerdown', (evt) => {
  ensureAudio();
  const { x, y } = canvasPos(evt);
  const areas = hitAreas(state);
  if (state.screen === 'title') {
    state.screen = 'play';
    sfx.dayEnd();
    announce();
    return;
  }
  if (state.screen === 'pause') {
    if (inRect(x, y, { x: 490, y: 400, w: 300, h: 48 })) { state.screen = 'play'; sfx.click(); }
    else if (inRect(x, y, { x: 490, y: 462, w: 300, h: 48 })) { restart(); }
    return;
  }
  if (state.screen === 'dayend' || state.screen === 'seasonend') {
    if (inRect(x, y, areas.overlay.primary)) {
      if (state.screen === 'seasonend') { nextSeason(state); sfx.seasonEnd(); }
      else { startDay(state); sfx.dayEnd(); }
    } else if (inRect(x, y, areas.overlay.secondary)) restart();
    return;
  }
  // Tools.
  for (const id of ['can', 'trowel', 'hand']) {
    if (inRect(x, y, areas.tools[id])) { state.tool = id; state.message = `Tool: ${id === 'can' ? 'Watering Can' : id === 'trowel' ? 'Trowel' : 'Harvest Hand'}. Click a bed.`; sfx.click(); announce(); return; }
  }
  // Seed rows + buy buttons.
  for (const id of CROP_ORDER) {
    if (inRect(x, y, areas.seedBuy[id])) { if (buySeed(state, id)) sfx.coin(); else sfx.error(); announce(); return; }
    if (inRect(x, y, areas.seeds[id])) { state.selectedSeed = id; state.tool = 'can'; state.message = `Selected ${id} seeds — click an empty bed to plant.`; sfx.click(); announce(); return; }
  }
  // Pond refills the can; hive just reports.
  if (inRect(x, y, areas.buttons.pond)) { if (refillCan(state)) sfx.water(); else sfx.error(); announce(); return; }
  if (inRect(x, y, areas.buttons.hive)) { state.message = `${state.bees} bees work your garden. Sunflowers grow the hive!`; sfx.bee(); announce(); return; }
  // Bottom bar.
  if (inRect(x, y, areas.buttons.endDay)) { finishDay(); return; }
  if (inRect(x, y, areas.buttons.sell)) { if (sellHarvest(state)) sfx.coin(); else sfx.error(); announce(); return; }
  if (inRect(x, y, areas.buttons.pause)) { state.screen = 'pause'; sfx.click(); return; }
  if (inRect(x, y, areas.buttons.mute)) { const m = toggleMute(); state.message = m ? 'Sound muted.' : 'Sound on.'; announce(); return; }
  // Beds.
  const hit = plotAt(x, y);
  if (hit) {
    const plot = state.plots[hit.index];
    if (state.tool === 'can' && !plot.crop && !plot.weed && !plot.wilted) {
      // Empty bed with the can in hand: plant the selected seed, never water dirt.
      if (plantSeed(state, hit.index)) sfx.plant();
      else sfx.error();
      announce();
      return;
    }
    tendBed(hit.index);
  }
});

function finishDay() {
  if (state.screen !== 'play') return;
  endDay(state);
  if (state.screen === 'seasonend') sfx.seasonEnd();
  else sfx.dayEnd();
  announce();
}

function restart() {
  const seed = state.seed;
  state = newGame(seed);
  applyShot(state, params);
  if (params.get('shot')) { /* staged shots stay staged */ }
  else state.screen = 'title';
  sfx.click();
  announce();
}

window.addEventListener('keydown', (evt) => {
  ensureAudio();
  const k = evt.key.toLowerCase();
  if (k === 'p' || k === 'escape') {
    if (state.screen === 'play') { state.screen = 'pause'; sfx.click(); }
    else if (state.screen === 'pause') { state.screen = 'play'; sfx.click(); }
    return;
  }
  if (k === 'u') { const m = toggleMute(); state.message = m ? 'Sound muted.' : 'Sound on.'; announce(); return; }
  if (state.screen === 'title' && (k === 'enter' || k === ' ')) { state.screen = 'play'; sfx.dayEnd(); return; }
  if ((state.screen === 'dayend' || state.screen === 'seasonend')) {
    if (k === 'n' || k === 'enter' || k === ' ') {
      if (state.screen === 'seasonend') { nextSeason(state); sfx.seasonEnd(); }
      else { startDay(state); sfx.dayEnd(); }
    } else if (k === 'r') restart();
    return;
  }
  if (state.screen === 'pause' && k === 'r') { restart(); return; }
  if (state.screen !== 'play') return;
  const seedIndex = ['1', '2', '3', '4', '5', '6'].indexOf(k);
  if (seedIndex >= 0) {
    state.selectedSeed = CROP_ORDER[seedIndex];
    state.tool = 'can';
    state.message = `Selected ${CROP_ORDER[seedIndex]} seeds — click an empty bed to plant.`;
    sfx.click(); announce(); return;
  }
  if (k === 'c') { state.tool = 'can'; state.message = 'Watering Can in hand.'; sfx.click(); }
  else if (k === 't') { state.tool = 'trowel'; state.message = 'Trowel in hand — pull weeds, brush aphids.'; sfx.click(); }
  else if (k === 'h') { state.tool = 'hand'; state.message = 'Harvest Hand ready — pick ripe crops.'; sfx.click(); }
  else if (k === 'f') { if (refillCan(state)) sfx.water(); else sfx.error(); }
  else if (k === 'm') { if (sellHarvest(state)) sfx.coin(); else sfx.error(); }
  else if (k === 'n') finishDay();
  announce();
});

function frame(time) {
  draw(ctx, state, time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce();
