// Sunpatch's rules: twelve plots in three beds, four crops on different schedules,
// water that carries between days, weeds and aphids, and a 30-day season calendar.
// A day lasts DAY_SECONDS; at its end watered crops grow, moisture fades, and new
// weeds and aphids may arrive. Day 30 ends the game.

import { CROPS, CROP_ORDER, DAY_SECONDS, DAYS_PER_SEASON, ENERGY_PER_DAY, GARDEN, SEASONS, START_COINS, TOTAL_DAYS } from './config.js';

export const EVENT_NONE = 0;
export const EVENT_PLANT = 1;
export const EVENT_WATER = 2;
export const EVENT_HARVEST = 4;
export const EVENT_WEED = 8;
export const EVENT_APHID = 16;
export const EVENT_DAY = 32;
export const EVENT_OVER = 64;
export const EVENT_ERROR = 128;
export const EVENT_BUY = 256;

const PLOT_COUNT = GARDEN.beds * GARDEN.plotsPerBed;

/** Plot centre in logical pixels, for drawing and for the gardener to stand by. */
export function plotRect(index) {
  const bed = Math.floor(index / GARDEN.plotsPerBed);
  const col = index % GARDEN.plotsPerBed;
  return {
    x: GARDEN.x + col * (GARDEN.plotW + GARDEN.gapX),
    y: GARDEN.y + bed * (GARDEN.plotH + GARDEN.gapY),
    w: GARDEN.plotW,
    h: GARDEN.plotH,
  };
}

/** Which plot, if any, holds the point (x, y); -1 when the point is not on a plot. */
export function plotAt(x, y) {
  for (let i = 0; i < PLOT_COUNT; i += 1) {
    const r = plotRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

/** Growth stage 0..3 of a planted plot: sprout, growing, budding, ripe. */
export function plotStage(plot) {
  if (!plot.crop) return -1;
  const crop = CROPS[plot.crop];
  if (plot.progress >= crop.growDays) return 3;
  return Math.min(2, Math.floor((plot.progress / crop.growDays) * 3));
}

function emptyPlot() {
  return { crop: null, progress: 0, moisture: 0, weed: false, aphid: false };
}

export function createWorld(random) {
  const state = {
    day: 1,
    dayTime: 0,
    coins: START_COINS,
    score: 0,
    energy: ENERGY_PER_DAY,
    seeds: { radish: 5, tomato: 3, sunflower: 2, pumpkin: 1 },
    harvest: { radish: 0, tomato: 0, sunflower: 0, pumpkin: 0 },
    plots: [],
    tool: 'water',
    gardener: { x: 640, y: 560 },
    target: { x: 640, y: 560 },
    particles: [],
    floaters: [],
    message: '',
    messageTime: 0,
    over: false,
    started: false,
    daysPlayed: 0,
  };

  function seasonOf(day) {
    return Math.min(2, Math.floor((day - 1) / DAYS_PER_SEASON));
  }

  function addFloater(x, y, text, colour) {
    state.floaters.push({ x, y, text, colour: colour || '#2c3a1e', life: 1.4 });
  }

  function burst(x, y, colour, count, speed) {
    for (let i = 0; i < count; i += 1) {
      const angle = random() * Math.PI * 2;
      const v = (0.4 + random() * 0.6) * speed;
      state.particles.push({
        x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - speed * 0.4,
        life: 0.6 + random() * 0.5, maxLife: 1.1, colour, size: 3 + random() * 4,
      });
    }
  }

  function say(text) {
    state.message = text;
    state.messageTime = 3;
  }

  /** A demo garden for the title screen: every crop, at several stages, already growing. */
  function plantDemo() {
    const demo = [
      ['radish', 2], ['radish', 1], ['tomato', 2], ['sunflower', 3],
      ['tomato', 3], ['pumpkin', 2], ['radish', 2], ['sunflower', 4],
      ['pumpkin', 4], ['tomato', 1], ['sunflower', 2], ['pumpkin', 5],
    ];
    state.plots = demo.map(([crop, progress]) => ({
      ...emptyPlot(), crop, progress, moisture: progress % 2 === 0 ? 2 : 1,
    }));
  }

  function reset() {
    state.day = 1;
    state.dayTime = 0;
    state.coins = START_COINS;
    state.score = 0;
    state.energy = ENERGY_PER_DAY;
    state.seeds = { radish: 5, tomato: 3, sunflower: 2, pumpkin: 1 };
    state.harvest = { radish: 0, tomato: 0, sunflower: 0, pumpkin: 0 };
    state.tool = 'water';
    state.particles = [];
    state.floaters = [];
    state.message = '';
    state.messageTime = 0;
    state.over = false;
    state.started = false;
    state.daysPlayed = 0;
    plantDemo();
  }

  /** A fresh game: empty beds, starting seeds and coins. */
  function startGame() {
    reset();
    state.plots = Array.from({ length: PLOT_COUNT }, () => emptyPlot());
    state.started = true;
    say('Plant seeds, water them, harvest when ripe!');
  }

  function spendEnergy() {
    if (state.energy <= 0) {
      say('Out of energy — end the day to rest.');
      return false;
    }
    state.energy -= 1;
    return true;
  }

  function clickPlot(index) {
    if (state.over || !state.started) return EVENT_NONE;
    if (index < 0 || index >= PLOT_COUNT) return EVENT_NONE;
    const plot = state.plots[index];
    const r = plotRect(index);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    if (plot.aphid) {
      if (!spendEnergy()) return EVENT_ERROR;
      plot.aphid = false;
      burst(cx, cy, '#7a4a21', 10, 70);
      addFloater(cx, cy - 20, 'Aphids cleared!', '#7a4a21');
      return EVENT_APHID;
    }
    if (plot.weed) {
      if (!spendEnergy()) return EVENT_ERROR;
      plot.weed = false;
      burst(cx, cy, '#3c6b2f', 10, 70);
      addFloater(cx, cy - 20, 'Weed pulled!', '#3c6b2f');
      return EVENT_WEED;
    }
    if (plot.crop) {
      if (plotStage(plot) === 3) {
        if (!spendEnergy()) return EVENT_ERROR;
        const crop = CROPS[plot.crop];
        state.coins += crop.sell;
        state.score += crop.sell;
        state.harvest[plot.crop] += 1;
        burst(cx, cy - 10, '#f7c948', 16, 110);
        addFloater(cx, cy - 30, `+${crop.sell} ${crop.name}`, '#c98a12');
        state.plots[index] = emptyPlot();
        return EVENT_HARVEST;
      }
      if (state.tool === 'water') {
        if (plot.moisture >= 2) {
          say('This plot is already soaked.');
          return EVENT_ERROR;
        }
        if (!spendEnergy()) return EVENT_ERROR;
        plot.moisture = 2;
        for (let i = 0; i < 10; i += 1) {
          state.particles.push({
            x: cx + (random() - 0.5) * 90, y: cy - 70, vx: (random() - 0.5) * 20, vy: 130 + random() * 60,
            life: 0.5, maxLife: 0.5, colour: '#3fa7d6', size: 3 + random() * 3,
          });
        }
        return EVENT_WATER;
      }
      say('Not ripe yet — water it and wait for tomorrow.');
      return EVENT_ERROR;
    }
    // Empty plot: plant the selected seed.
    if (state.tool === 'water') {
      say('Pick a seed below, then click a plot to plant it.');
      return EVENT_ERROR;
    }
    const crop = CROPS[state.tool];
    if (!crop) return EVENT_NONE;
    if (state.seeds[state.tool] <= 0) {
      say(`No ${crop.name} seeds left — buy more in the shop.`);
      return EVENT_ERROR;
    }
    if (!spendEnergy()) return EVENT_ERROR;
    state.seeds[state.tool] -= 1;
    plot.crop = state.tool;
    plot.progress = 0;
    plot.moisture = 0;
    burst(cx, cy, '#8a5a34', 8, 60);
    addFloater(cx, cy - 20, `${crop.name} planted`, '#3c6b2f');
    return EVENT_PLANT;
  }

  function buySeed(cropKey) {
    if (state.over || !state.started) return EVENT_NONE;
    const crop = CROPS[cropKey];
    if (!crop) return EVENT_NONE;
    if (state.coins < crop.seedCost) {
      say(`Not enough coins for ${crop.name} seeds.`);
      return EVENT_ERROR;
    }
    state.coins -= crop.seedCost;
    state.seeds[cropKey] += 1;
    const rowY = 102 + CROP_ORDER.indexOf(cropKey) * 70 + 31;
    addFloater(116, rowY, `+1 ${crop.name} seed`, '#c98a12');
    return EVENT_BUY;
  }

  function endDay() {
    if (state.over || !state.started) return EVENT_NONE;
    const season = seasonOf(state.day);
    for (const plot of state.plots) {
      if (plot.crop) {
        if (plot.aphid) {
          // Aphids eat a day of growth, then move on.
          plot.progress = Math.max(0, plot.progress - 1);
          plot.aphid = false;
        } else if (plot.moisture > 0) {
          const crop = CROPS[plot.crop];
          // A crop out of its favourite season grows half as fast.
          plot.progress += crop.season === season ? 1 : 0.5;
        }
        plot.moisture = Math.max(0, plot.moisture - 1);
      }
    }
    // New weeds on empty plots, aphids on growing crops.
    for (const plot of state.plots) {
      if (!plot.crop && !plot.weed && random() < 0.12) plot.weed = true;
      else if (plot.crop && plotStage(plot) < 3 && !plot.aphid && random() < 0.10) plot.aphid = true;
    }
    state.daysPlayed += 1;
    state.day += 1;
    state.dayTime = 0;
    state.energy = ENERGY_PER_DAY;
    if (state.day > TOTAL_DAYS) {
      state.over = true;
      return EVENT_DAY | EVENT_OVER;
    }
    say(`Day ${state.day} — ${SEASONS[seasonOf(state.day)]}. Water what you planted!`);
    return EVENT_DAY;
  }

  function step(dt) {
    // Gardener follows the pointer, smoothed.
    const g = state.gardener;
    g.x += (state.target.x - g.x) * Math.min(1, dt * 10);
    g.y += (state.target.y - g.y) * Math.min(1, dt * 10);
    // Particles and floaters age out.
    for (let i = state.particles.length - 1; i >= 0; i -= 1) {
      const p = state.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 160 * dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.floaters.length - 1; i >= 0; i -= 1) {
      const f = state.floaters[i];
      f.life -= dt;
      f.y -= 26 * dt;
      if (f.life <= 0) state.floaters.splice(i, 1);
    }
    if (state.messageTime > 0) state.messageTime -= dt;
    if (!state.started || state.over) return EVENT_NONE;
    state.dayTime += dt;
    if (state.dayTime >= DAY_SECONDS) return endDay();
    return EVENT_NONE;
  }

  reset();

  return {
    state,
    reset,
    startGame,
    clickPlot,
    buySeed,
    endDay,
    step,
    seasonOf,
    plotStage,
  };
}
