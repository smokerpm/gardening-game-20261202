// The screenshot scenes behind ?shot=start|plant|harvest|end. Each one plays the
// real rules forward from a fresh garden for a fixed number of days, steered by a
// simple autopilot (harvest what's ripe, clear weeds and aphids, water everything,
// plant in-season seeds in empty plots), so the frame is what a real game looks
// like and the same seed always gives the same frame.

import { CROPS, CROP_ORDER } from './config.js';
import { EVENT_OVER, plotStage } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** One full day of sensible gardening: harvest, clear, water, plant, water again.
 * With harvest off, ripe crops are left standing for the camera. */
function playDay(world, harvest = true) {
  const s = world.state;
  if (harvest) {
    for (let i = 0; i < s.plots.length; i += 1) {
      const p = s.plots[i];
      if (p.crop && plotStage(p) === 3) world.clickPlot(i);
    }
  }
  for (let i = 0; i < s.plots.length; i += 1) {
    const p = s.plots[i];
    if (p.weed || p.aphid) world.clickPlot(i);
  }
  for (let i = 0; i < s.plots.length; i += 1) {
    const p = s.plots[i];
    if (p.crop && plotStage(p) < 3 && p.moisture < 2) {
      s.tool = 'water';
      world.clickPlot(i);
    }
  }
  const season = world.seasonOf(s.day);
  for (let i = 0; i < s.plots.length; i += 1) {
    const p = s.plots[i];
    if (p.crop || p.weed) continue;
    let key = CROP_ORDER.find((k) => CROPS[k].season === season && s.seeds[k] > 0);
    if (!key) key = CROP_ORDER.find((k) => s.seeds[k] > 0);
    if (!key) {
      const buy = CROP_ORDER.find((k) => CROPS[k].season === season && s.coins >= CROPS[k].seedCost);
      if (buy) {
        world.buySeed(buy);
        key = buy;
      }
    }
    if (key) {
      s.tool = key;
      world.clickPlot(i);
    }
  }
  for (let i = 0; i < s.plots.length; i += 1) {
    const p = s.plots[i];
    if (p.crop && plotStage(p) < 3 && p.moisture < 2) {
      s.tool = 'water';
      world.clickPlot(i);
    }
  }
  return world.endDay();
}

/** Park the gardener by a plot, watering can in hand, for a lively frame. */
function poseGardener(world, plotIndex) {
  const s = world.state;
  s.tool = 'water';
  const bed = Math.floor(plotIndex / 4);
  const col = plotIndex % 4;
  s.gardener.x = 248 + col * 256 + 200;
  s.gardener.y = 96 + bed * 180 + 170;
  s.target.x = s.gardener.x;
  s.target.y = s.gardener.y;
}

/**
 * Set `world` to the named scene (start, plant, harvest or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  if (name !== 'plant' && name !== 'harvest' && name !== 'end') {
    world.reset();
    return { screen: SCREEN_TITLE, best: 0 };
  }
  world.startGame();
  const days = name === 'plant' ? 5 : name === 'harvest' ? 13 : 40;
  for (let d = 0; d < days; d += 1) {
    // On the last day, leave ripe crops standing for the camera.
    if (playDay(world, d < days - 1) & EVENT_OVER) break;
  }
  // Let particles, floaters and the day message age out, so the frame is clean.
  for (let i = 0; i < 210; i += 1) world.step(1 / 60);
  if (world.state.over) {
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  // Mid-day, partway through the day timer, with the can in hand.
  world.state.dayTime = 11;
  poseGardener(world, name === 'plant' ? 5 : 6);
  return { screen: SCREEN_PLAY, best: world.state.score };
}
