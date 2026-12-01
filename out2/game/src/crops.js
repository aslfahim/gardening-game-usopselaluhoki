// crops.js — the six crops of Wildwood Allotment: price, payoff, schedule and look.
// A crop's growth is measured in points; it needs days*2 points to be ready.
// Watered soil gives 2 points a day, dry soil 1, a bee visit +1 more.

export const CROPS = {
  carrot: {
    id: 'carrot', name: 'Carrot', key: '1', cost: 3, sell: 8, days: 2,
    season: 'Spring', leaf: '#3f9e4d', fruit: '#e67e22',
    blurb: 'Quick and steady. Loves a Spring bed.',
  },
  lettuce: {
    id: 'lettuce', name: 'Lettuce', key: '2', cost: 2, sell: 6, days: 2,
    season: 'Spring', leaf: '#7ed957', fruit: '#a8e063',
    blurb: 'Cheap, fast, fills a bare bed.',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', key: '3', cost: 5, sell: 14, days: 3,
    season: 'Summer', leaf: '#2f7d32', fruit: '#e53935',
    blurb: 'Summer favourite. Three days to red.',
  },
  sunflower: {
    id: 'sunflower', name: 'Sunflower', key: '4', cost: 4, sell: 10, days: 3,
    season: 'Summer', leaf: '#558b2f', fruit: '#fdd835',
    blurb: 'Calls the bees. Every bloom feeds the hive.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', key: '5', cost: 6, sell: 20, days: 4,
    season: 'Autumn', leaf: '#33691e', fruit: '#ef6c00',
    blurb: 'Slow, heavy, worth the wait.',
  },
  berry: {
    id: 'berry', name: 'Wildberry', key: '6', cost: 8, sell: 26, days: 5,
    season: 'Autumn', leaf: '#4a6741', fruit: '#8e24aa',
    blurb: 'The allotment prize. Five days of patience.',
  },
};

export const CROP_ORDER = ['carrot', 'lettuce', 'tomato', 'sunflower', 'pumpkin', 'berry'];

// Growth stage of a plot from its points: 0 seed, 1 sprout, 2 growing, 3 mature, 4 ready.
export function growthStage(crop, points) {
  const need = crop.days * 2;
  if (points >= need) return 4;
  if (points >= need * 0.75) return 3;
  if (points >= need * 0.45) return 2;
  if (points > 0) return 1;
  return 0;
}

export function stageName(stage) {
  return ['Seed', 'Sprout', 'Growing', 'Mature', 'Ready'][stage];
}

// Points a plot gains overnight. Weather, bees and pests all weigh in here.
export function overnightPoints(plot, weather, beeBoost, season) {
  if (!plot.crop) return 0;
  const crop = CROPS[plot.crop];
  let pts = plot.water > 0 ? 2 : 1;
  if (weather === 'rain') pts += 1;
  if (weather === 'sunny') pts += 0;
  if (crop.season === season) pts += 1;
  if (season === 'Winter' && crop.id !== 'berry') pts -= 1;
  if (beeBoost) pts += 1;
  if (plot.weed) pts -= 1;
  if (plot.pest) pts = 0;
  return Math.max(0, pts);
}
