// Keyboard and mouse: the gardener follows the pointer, clicks act on the plot
// under it, number keys pick a seed, W picks the watering can, N ends the day,
// Space confirms, P pauses, M mutes.

import { GARDEN, PANEL, TOPBAR } from './config.js';
import { plotAt } from './world.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;
export const ACTION_END_DAY = 8;

export function createInput(canvas, world) {
  const state = world.state;
  let actions = 0;
  let click = null;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  function onMove(event) {
    const p = toLogical(event);
    state.target.x = Math.max(GARDEN.x - 40, Math.min(1260, p.x));
    state.target.y = Math.max(TOPBAR.h + 30, Math.min(700, p.y));
    state.gardener.x = state.target.x;
    state.gardener.y = state.target.y;
  }

  function onDown(event) {
    const p = toLogical(event);
    state.target.x = Math.max(GARDEN.x - 40, Math.min(1260, p.x));
    state.target.y = Math.max(TOPBAR.h + 30, Math.min(700, p.y));
    state.gardener.x = state.target.x;
    state.gardener.y = state.target.y;
    click = p;
  }

  function onKey(event) {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === ' ' || key === 'enter') { actions |= ACTION_CONFIRM; event.preventDefault(); }
    else if (key === 'p' || key === 'escape') actions |= ACTION_PAUSE;
    else if (key === 'm') actions |= ACTION_MUTE;
    else if (key === 'n') actions |= ACTION_END_DAY;
    else if (key === 'w' || key === '5') state.tool = 'water';
    else if (key === '1') state.tool = 'radish';
    else if (key === '2') state.tool = 'tomato';
    else if (key === '3') state.tool = 'sunflower';
    else if (key === '4') state.tool = 'pumpkin';
  }

  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('keydown', onKey);

  return {
    /** Actions pressed since the last call, as a bitmask. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The plot clicked since the last call, or -1; also reports panel clicks. */
    takeClick() {
      const taken = click;
      click = null;
      if (!taken) return null;
      return { x: taken.x, y: taken.y, plot: plotAt(taken.x, taken.y) };
    },
    panelHit(x, y) {
      return x >= PANEL.x && x < PANEL.x + PANEL.w && y >= PANEL.y && y < PANEL.y + PANEL.h;
    },
  };
}
