// Sunpatch's painter: one canvas, fixed 1280x720 logical area, scaled to the
// window. Sky, fence and grass behind three soil beds; each crop is drawn by
// type and growth stage so a sprout, a bush and a ripe plant read at a glance.

import { CROPS, CROP_ORDER, DAY_SECONDS, DAYS_PER_SEASON, FIELD, FONT, GARDEN, PALETTE, PANEL, SEASONS, TOPBAR, TOTAL_DAYS } from './config.js';
import { plotRect, plotStage } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function leaf(ctx, x, y, len, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, cropKey, stage, cx, baseY, scale) {
  const crop = CROPS[cropKey];
  const s = scale || 1;
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(s, s);
  if (stage === 0) {
    // Sprout: two small leaves out of the soil.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -12);
    ctx.stroke();
    leaf(ctx, 0, -12, 16, -0.7, crop.leaf);
    leaf(ctx, 0, -12, 16, Math.PI + 0.7, crop.leaf);
  } else if (stage === 1) {
    // Growing: a stem with leaves.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(4, -18, 0, -34);
    ctx.stroke();
    leaf(ctx, 0, -14, 20, -0.8, crop.leaf);
    leaf(ctx, 0, -20, 20, Math.PI + 0.8, crop.leaf);
    leaf(ctx, 0, -32, 16, -0.5, crop.leaf);
    leaf(ctx, 0, -32, 16, Math.PI + 0.5, crop.leaf);
  } else if (stage === 2) {
    // Budding: a fuller plant, first fruit showing.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(6, -26, 0, -48);
    ctx.stroke();
    leaf(ctx, -2, -18, 26, -0.9, crop.leaf);
    leaf(ctx, 2, -26, 26, Math.PI + 0.9, crop.leaf);
    leaf(ctx, 0, -40, 22, -0.4, crop.leaf);
    leaf(ctx, 0, -44, 22, Math.PI + 0.4, crop.leaf);
    ctx.fillStyle = crop.colour;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(-8, -38, 6, 0, Math.PI * 2);
    ctx.arc(10, -30, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else {
    // Ripe: the full plant with its fruit on show.
    if (cropKey === 'radish') {
      ctx.fillStyle = '#c0392b';
      ctx.beginPath();
      ctx.arc(0, -8, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e14b4b';
      ctx.beginPath();
      ctx.arc(-4, -12, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(-8, -40);
      ctx.moveTo(0, -22);
      ctx.lineTo(2, -42);
      ctx.moveTo(0, -22);
      ctx.lineTo(10, -38);
      ctx.stroke();
      leaf(ctx, -6, -34, 18, -0.9, crop.leaf);
      leaf(ctx, 6, -34, 18, Math.PI + 0.9, crop.leaf);
    } else if (cropKey === 'tomato') {
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-8, -30, 4, -56);
      ctx.stroke();
      leaf(ctx, -4, -22, 26, -1.0, crop.leaf);
      leaf(ctx, 2, -34, 26, Math.PI + 1.0, crop.leaf);
      leaf(ctx, 0, -50, 22, -0.5, crop.leaf);
      ctx.fillStyle = crop.colour;
      for (const [fx, fy] of [[-14, -30], [14, -38], [0, -52]]) {
        ctx.beginPath();
        ctx.arc(fx, fy, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff6b5e';
        ctx.beginPath();
        ctx.arc(fx - 3, fy - 3, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = crop.colour;
      }
    } else if (cropKey === 'sunflower') {
      ctx.strokeStyle = '#3c8a3f';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -72);
      ctx.stroke();
      leaf(ctx, 0, -30, 26, -0.8, crop.leaf);
      leaf(ctx, 0, -44, 26, Math.PI + 0.8, crop.leaf);
      // Golden petals around a brown heart.
      ctx.fillStyle = crop.colour;
      for (let i = 0; i < 12; i += 1) {
        const a = (i / 12) * Math.PI * 2;
        ctx.save();
        ctx.translate(Math.cos(a) * 20, -84 + Math.sin(a) * 20);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(8, 0, 11, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#6b4423';
      ctx.beginPath();
      ctx.arc(0, -84, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8a5a2b';
      for (const [dx, dy] of [[-5, -4], [5, -5], [0, 3], [-4, 4]]) {
        ctx.beginPath();
        ctx.arc(dx, -84 + dy, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Pumpkin: low sprawling leaves and one big orange pumpkin.
      leaf(ctx, -18, -8, 30, -0.6, crop.leaf);
      leaf(ctx, 18, -8, 30, Math.PI + 0.6, crop.leaf);
      leaf(ctx, 0, -16, 28, -1.2, crop.leaf);
      ctx.fillStyle = crop.colour;
      ctx.beginPath();
      ctx.ellipse(0, -8, 24, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c85a10';
      ctx.lineWidth = 2;
      for (const dx of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.ellipse(dx, -8, 5, 18, 0, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
      }
      ctx.strokeStyle = '#2e6b2f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.quadraticCurveTo(6, -32, 12, -30);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** What the left panel does at (x, y): buy+equip a seed, pick the can, end the day, or null. */
export function panelAction(x, y) {
  if (x < 12 || x >= PANEL.w - 12) return null;
  for (let i = 0; i < 4; i += 1) {
    const ry = 102 + i * 70;
    if (y >= ry && y < ry + 62) return { type: 'seed', key: CROP_ORDER[i] };
  }
  const wy = 102 + 4 * 70 + 8;
  if (y >= wy && y < wy + 52) return { type: 'water' };
  const by = wy + 66 + 108;
  if (y >= by && y < by + 46) return { type: 'endday' };
  return null;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const W = FIELD.width;
  const H = FIELD.height;

  function fit() {
    const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
    const w = Math.floor(W * scale);
    const h = Math.floor(H * scale);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function drawBackground(season) {
    const sky = [PALETTE.skySpring, PALETTE.skySummer, PALETTE.skyAutumn][season];
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, sky[0]);
    grad.addColorStop(1, sky[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    // Sun.
    ctx.fillStyle = season === 2 ? '#f2a541' : '#ffd94d';
    ctx.beginPath();
    ctx.arc(1150, 66, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 217, 77, 0.35)';
    ctx.beginPath();
    ctx.arc(1150, 66, 48, 0, Math.PI * 2);
    ctx.fill();
    // Clouds.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (const [cx, cy, s] of [[220, 46, 1], [520, 30, 0.7], [820, 52, 0.85]]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, 46 * s, 14 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 30 * s, cy + 4, 34 * s, 12 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Fence along the back.
    ctx.fillStyle = PALETTE.fence;
    ctx.fillRect(0, 84, W, 8);
    for (let x = 20; x < W; x += 64) {
      ctx.fillRect(x, 60, 10, 32);
    }
    // Grass.
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, 92, W, H - 92);
    ctx.fillStyle = PALETTE.grassDark;
    for (let x = 0; x < W; x += 46) {
      ctx.beginPath();
      ctx.moveTo(x, 120 + ((x * 7) % 13));
      ctx.lineTo(x + 8, 104 + ((x * 7) % 13));
      ctx.lineTo(x + 16, 120 + ((x * 7) % 13));
      ctx.fill();
    }
  }

  function drawTopBar(state, best) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, 0, W, TOPBAR.h);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, TOPBAR.h - 3, W, 3);
    // Coins (score) on the left.
    ctx.fillStyle = '#f7c948';
    ctx.beginPath();
    ctx.arc(36, 32, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c98a12';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#c98a12';
    ctx.font = 'bold 15px ' + FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('C', 36, 33);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 26px ' + FONT;
    ctx.textAlign = 'left';
    ctx.fillText(String(state.coins), 58, 26);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '13px ' + FONT;
    ctx.fillText(`earned ${state.score}  ·  best ${best}`, 58, 48);
    // Season calendar in the middle: 30 day cells in three season groups.
    const season = Math.min(2, Math.floor((state.day - 1) / DAYS_PER_SEASON));
    const cellW = 19;
    const cellH = 24;
    const totalW = TOTAL_DAYS * (cellW + 2) - 2;
    const startX = (W - totalW) / 2 + 40;
    const y = 26;
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 15px ' + FONT;
    ctx.textAlign = 'left';
    ctx.fillText(`DAY ${Math.min(state.day, TOTAL_DAYS)}/${TOTAL_DAYS}`, startX - 108, 20);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '13px ' + FONT;
    ctx.fillText(SEASONS[season], startX - 108, 42);
    for (let d = 1; d <= TOTAL_DAYS; d += 1) {
      const x = startX + (d - 1) * (cellW + 2);
      const s = Math.floor((d - 1) / DAYS_PER_SEASON);
      const isToday = d === state.day && !state.over;
      const isPast = d < state.day;
      ctx.fillStyle = isToday ? '#f7c948' : isPast ? '#9db380' : '#ffffff';
      ctx.strokeStyle = PALETTE.panelEdge;
      ctx.lineWidth = 1;
      roundRect(ctx, x, y, cellW, cellH, 4);
      ctx.fill();
      ctx.stroke();
      if (s !== Math.floor((d - 2) / DAYS_PER_SEASON) && d > 1) {
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x - 1, y - 4);
        ctx.lineTo(x - 1, y + cellH + 4);
        ctx.stroke();
      }
      if (isPast) {
        ctx.strokeStyle = '#4a6b2f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 5, y + 12);
        ctx.lineTo(x + 9, y + 17);
        ctx.lineTo(x + 15, y + 7);
        ctx.stroke();
      } else {
        ctx.fillStyle = PALETTE.muted;
        ctx.font = '10px ' + FONT;
        ctx.textAlign = 'center';
        ctx.fillText(String(d), x + cellW / 2, y + cellH / 2 + 1);
      }
    }
    // Energy on the right.
    const ex = W - 190;
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 15px ' + FONT;
    ctx.textAlign = 'left';
    ctx.fillText(`ENERGY ${state.energy}/${20}`, ex, 22);
    ctx.fillStyle = '#e8e0c8';
    roundRect(ctx, ex, 32, 150, 12, 6);
    ctx.fill();
    ctx.fillStyle = state.energy > 5 ? '#3fa7d6' : '#c0392b';
    roundRect(ctx, ex, 32, Math.max(0, (150 * state.energy) / 20), 12, 6);
    ctx.fill();
    // Day progress: thin bar under the top bar across the garden.
    const progress = state.over ? 1 : state.dayTime / DAY_SECONDS;
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(GARDEN.x, TOPBAR.h + 2, 1280 - GARDEN.x - 16, 6);
    ctx.fillStyle = '#ffd94d';
    ctx.fillRect(GARDEN.x, TOPBAR.h + 2, (1280 - GARDEN.x - 16) * progress, 6);
  }

  function drawSeedRow(state, cropKey, index, y) {
    const crop = CROPS[cropKey];
    const selected = state.tool === cropKey;
    const x = 12;
    const w = PANEL.w - 24;
    const h = 62;
    ctx.fillStyle = selected ? '#fff3c4' : '#ffffff';
    ctx.strokeStyle = selected ? PALETTE.gold : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 1;
    roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.stroke();
    drawPlant(ctx, cropKey, 2, x + 30, y + 52, 0.55);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 15px ' + FONT;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${crop.name}  [${index + 1}]`, x + 56, y + 16);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '12px ' + FONT;
    ctx.fillText(`${crop.growDays} days · ${SEASONS[crop.season]}`, x + 56, y + 34);
    ctx.fillStyle = '#c98a12';
    ctx.font = 'bold 14px ' + FONT;
    ctx.fillText(`🪙${crop.seedCost}  ·  click to buy`, x + 56, y + 50);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 18px ' + FONT;
    ctx.textAlign = 'right';
    ctx.fillText(`×${state.seeds[cropKey]}`, x + w - 12, y + 32);
    ctx.textAlign = 'left';
  }

  function drawPanel(state, muted) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(PANEL.w - 2, PANEL.y, 2, PANEL.h);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 16px ' + FONT;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('🌱 SEEDS — click to buy', 12, 88);
    CROP_ORDER.forEach((key, i) => drawSeedRow(state, key, i, 102 + i * 70));
    // Watering can row.
    const wy = 102 + 4 * 70 + 8;
    const selected = state.tool === 'water';
    ctx.fillStyle = selected ? '#d6ecf7' : '#ffffff';
    ctx.strokeStyle = selected ? '#3fa7d6' : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 1;
    roundRect(ctx, 12, wy, PANEL.w - 24, 52, 10);
    ctx.fill();
    ctx.stroke();
    drawCan(ctx, 42, wy + 34, 0.9, 0);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 15px ' + FONT;
    ctx.fillText('Watering can', 68, wy + 20);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '12px ' + FONT;
    ctx.fillText('[W] water a planted plot', 68, wy + 38);
    // Harvest basket.
    const hy = wy + 66;
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 16px ' + FONT;
    ctx.fillText('🧺 HARVEST', 12, hy + 10);
    CROP_ORDER.forEach((key, i) => {
      const x = 16 + (i % 2) * 106;
      const y = hy + 26 + Math.floor(i / 2) * 34;
      ctx.fillStyle = CROPS[key].colour;
      ctx.beginPath();
      ctx.arc(x + 10, y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.text;
      ctx.font = '14px ' + FONT;
      ctx.fillText(`${CROPS[key].name} ×${state.harvest[key]}`, x + 24, y);
    });
    // End day button.
    const by = hy + 108;
    ctx.fillStyle = '#3c6b2f';
    roundRect(ctx, 12, by, PANEL.w - 24, 46, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 17px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('🌙 END DAY  [N]', PANEL.w / 2, by + 24);
    ctx.textAlign = 'left';
    // Help + mute.
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '12px ' + FONT;
    ctx.fillText('Click a plot to plant, water', 12, by + 66);
    ctx.fillText('or harvest. Click weeds and', 12, by + 82);
    ctx.fillText('aphids to clear them.', 12, by + 98);
    ctx.fillText(muted ? '🔇 muted  [M]' : '🔊 sound on  [M]', 12, by + 122);
    ctx.fillText('P pause · Space start', 12, by + 138);
  }

  function drawCan(ctx2, x, y, scale, tilt) {
    ctx2.save();
    ctx2.translate(x, y);
    ctx2.rotate(tilt);
    ctx2.scale(scale, scale);
    ctx2.fillStyle = '#3fa7d6';
    roundRect(ctx2, -16, -12, 30, 22, 5);
    ctx2.fill();
    ctx2.fillStyle = '#2b7ea6';
    ctx2.fillRect(-16, -12, 30, 5);
    // Spout.
    ctx2.strokeStyle = '#2b7ea6';
    ctx2.lineWidth = 5;
    ctx2.beginPath();
    ctx2.moveTo(14, -4);
    ctx2.lineTo(30, -14);
    ctx2.stroke();
    ctx2.fillStyle = '#2b7ea6';
    ctx2.beginPath();
    ctx.arc(31, -15, 4, 0, Math.PI * 2);
    ctx2.fill();
    // Handle.
    ctx2.strokeStyle = '#2b7ea6';
    ctx2.lineWidth = 4;
    ctx2.beginPath();
    ctx2.arc(-18, -1, 9, Math.PI / 2, Math.PI * 1.5);
    ctx2.stroke();
    ctx2.restore();
  }

  function drawGarden(state) {
    const season = Math.min(2, Math.floor((state.day - 1) / DAYS_PER_SEASON));
    for (let i = 0; i < state.plots.length; i += 1) {
      const plot = state.plots[i];
      const r = plotRect(i);
      // Bed soil.
      ctx.fillStyle = plot.moisture > 0 ? PALETTE.soilWet : PALETTE.soilDry;
      roundRect(ctx, r.x, r.y, r.w, r.h, 14);
      ctx.fill();
      ctx.strokeStyle = PALETTE.soilEdge;
      ctx.lineWidth = 3;
      ctx.stroke();
      // Furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2;
      for (let f = 1; f < 4; f += 1) {
        ctx.beginPath();
        ctx.moveTo(r.x + 12, r.y + (r.h / 4) * f);
        ctx.lineTo(r.x + r.w - 12, r.y + (r.h / 4) * f);
        ctx.stroke();
      }
      const cx = r.x + r.w / 2;
      const baseY = r.y + r.h - 28;
      if (plot.weed) {
        ctx.strokeStyle = '#2e5b26';
        ctx.lineWidth = 4;
        for (const [dx, len, ang] of [[-24, 26, -0.5], [0, 34, 0], [24, 26, 0.5], [-12, 20, -0.9], [12, 20, 0.9]]) {
          ctx.beginPath();
          ctx.moveTo(cx + dx, baseY + 6);
          ctx.lineTo(cx + dx + Math.sin(ang) * len, baseY + 6 - len);
          ctx.stroke();
        }
        ctx.fillStyle = '#2e5b26';
        ctx.font = 'bold 13px ' + FONT;
        ctx.textAlign = 'center';
        ctx.fillText('WEED!', cx, r.y + 20);
      }
      if (plot.crop) {
        const stage = plotStage(plot);
        if (stage === 3) {
          // Ripe glow.
          ctx.fillStyle = 'rgba(247, 201, 72, 0.28)';
          ctx.beginPath();
          ctx.ellipse(cx, baseY - 30, 62, 52, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#c98a12';
          ctx.font = 'bold 13px ' + FONT;
          ctx.textAlign = 'center';
          ctx.fillText('✦ READY ✦', cx, r.y + 20);
        }
        drawPlant(ctx, plot.crop, stage, cx, baseY, 1);
        if (plot.aphid) {
          ctx.fillStyle = '#3a2a18';
          for (const [dx, dy] of [[-14, -52], [-6, -58], [4, -50], [12, -58], [0, -64]]) {
            ctx.beginPath();
            ctx.arc(cx + dx, baseY + dy, 3, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#c0392b';
          ctx.beginPath();
          ctx.arc(cx + 34, baseY - 78, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 13px ' + FONT;
          ctx.textAlign = 'center';
          ctx.fillText('!', cx + 34, baseY - 77);
        }
        if (plot.moisture > 0) {
          ctx.fillStyle = '#7ec8e8';
          for (const [dx, dy] of [[-52, 18], [52, 24], [-30, -6], [44, -2]]) {
            ctx.beginPath();
            ctx.arc(r.x + r.w / 2 + dx, r.y + r.h - 14 + dy * 0.2, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (!plot.weed) {
        // Empty plot: faint dotted outline inviting a seed.
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        roundRect(ctx, r.x + 14, r.y + 14, r.w - 28, r.h - 28, 10);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.font = '13px ' + FONT;
        ctx.textAlign = 'center';
        ctx.fillText('empty soil', cx, baseY - 6);
      }
    }
    void season;
  }

  function drawGardener(state) {
    const g = state.gardener;
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(g.x, g.y + 26, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Boots.
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(g.x - 14, g.y + 14, 11, 12);
    ctx.fillRect(g.x + 3, g.y + 14, 11, 12);
    // Overalls.
    ctx.fillStyle = '#3c6b2f';
    roundRect(ctx, g.x - 16, g.y - 12, 32, 28, 8);
    ctx.fill();
    // Shirt + arms.
    ctx.fillStyle = '#e2574c';
    ctx.fillRect(g.x - 20, g.y - 10, 8, 20);
    ctx.fillRect(g.x + 12, g.y - 10, 8, 20);
    // Head.
    ctx.fillStyle = '#f2c89b';
    ctx.beginPath();
    ctx.arc(g.x, g.y - 24, 13, 0, Math.PI * 2);
    ctx.fill();
    // Straw hat.
    ctx.fillStyle = '#e8c96a';
    ctx.beginPath();
    ctx.ellipse(g.x, g.y - 32, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(g.x, g.y - 34, 11, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#c98a12';
    ctx.fillRect(g.x - 11, g.y - 36, 22, 3);
    // Tool in hand: the watering can, or a seed packet.
    if (state.tool === 'water') {
      drawCan(ctx, g.x + 30, g.y - 2, 1, -0.15);
    } else {
      ctx.save();
      ctx.translate(g.x + 28, g.y - 6);
      ctx.rotate(0.2);
      ctx.fillStyle = '#b98a4a';
      roundRect(ctx, -9, -14, 18, 28, 3);
      ctx.fill();
      ctx.fillStyle = CROPS[state.tool].colour;
      ctx.beginPath();
      ctx.arc(0, -4, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Name tag of the tool in hand.
    ctx.fillStyle = 'rgba(44, 58, 30, 0.85)';
    const label = state.tool === 'water' ? 'watering can' : `${CROPS[state.tool].name} seeds`;
    ctx.font = '12px ' + FONT;
    const tw = ctx.measureText(label).width;
    roundRect(ctx, g.x - tw / 2 - 6, g.y + 32, tw + 12, 18, 9);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(label, g.x, g.y + 41);
    ctx.textAlign = 'left';
  }

  function drawParticles(state) {
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.colour;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const f of state.floaters) {
      ctx.globalAlpha = Math.min(1, f.life);
      ctx.fillStyle = f.colour;
      ctx.font = 'bold 17px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  function drawMessage(state) {
    if (state.messageTime <= 0 || !state.message) return;
    ctx.font = '15px ' + FONT;
    const w = ctx.measureText(state.message).width + 28;
    ctx.fillStyle = 'rgba(44, 58, 30, 0.9)';
    roundRect(ctx, (W - w) / 2, H - 52, w, 34, 17);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.message, W / 2, H - 34);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(20, 40, 16, 0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 300, 150, 680, 420, 24);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#3c6b2f';
    ctx.font = 'bold 74px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('🌻 SUNPATCH 🌻', 640, 250);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '24px ' + FONT;
    ctx.fillText('A tiny garden game', 640, 292);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '17px ' + FONT;
    ctx.fillText('Plant seeds · water them · harvest when ripe', 640, 326);
    ctx.fillText('30 days, 3 seasons — grow the richest garden!', 640, 352);
    ctx.fillStyle = '#3c6b2f';
    ctx.font = 'bold 24px ' + FONT;
    ctx.fillText('PRESS SPACE OR CLICK TO START', 640, 420);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '15px ' + FONT;
    ctx.fillText('Mouse to move · Click a plot to plant / water / harvest', 640, 462);
    ctx.fillText('1–4 seeds · W watering can · N end day · P pause · M mute', 640, 488);
    if (best > 0) {
      ctx.fillStyle = '#c98a12';
      ctx.font = 'bold 18px ' + FONT;
      ctx.fillText(`Best score: ${best}`, 640, 530);
    }
    ctx.textAlign = 'left';
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(20, 40, 16, 0.6)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 54px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('⏸ PAUSED', 640, 350);
    ctx.font = '20px ' + FONT;
    ctx.fillText('Press P or Space to keep gardening', 640, 392);
    ctx.textAlign = 'left';
  }

  function drawOver(state, best) {
    ctx.fillStyle = 'rgba(20, 40, 16, 0.6)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 340, 120, 600, 470, 24);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#3c6b2f';
    ctx.font = 'bold 52px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('🌻 SEASON OVER! 🌻', 640, 200);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 30px ' + FONT;
    ctx.fillText(`FINAL SCORE  ${state.score}`, 640, 262);
    ctx.font = '20px ' + FONT;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`Coins in pocket: ${state.coins}  ·  Days gardened: ${state.daysPlayed}`, 640, 296);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 18px ' + FONT;
    ctx.fillText('— HARVEST —', 640, 340);
    ctx.font = '18px ' + FONT;
    let y = 372;
    for (const key of CROP_ORDER) {
      const crop = CROPS[key];
      ctx.fillStyle = crop.colour;
      ctx.beginPath();
      ctx.arc(500, y - 6, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'left';
      ctx.fillText(`${crop.name} ×${state.harvest[key]}`, 520, y);
      ctx.textAlign = 'right';
      ctx.fillText(`${state.harvest[key] * crop.sell} coins`, 780, y);
      ctx.textAlign = 'center';
      y += 30;
    }
    if (state.score >= best && state.score > 0) {
      ctx.fillStyle = '#c98a12';
      ctx.font = 'bold 22px ' + FONT;
      ctx.fillText('★ NEW BEST! ★', 640, y + 8);
    } else {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = '18px ' + FONT;
      ctx.fillText(`Best score: ${best}`, 640, y + 8);
    }
    ctx.fillStyle = '#3c6b2f';
    ctx.font = 'bold 20px ' + FONT;
    ctx.fillText('PRESS SPACE TO PLAY AGAIN', 640, 552);
    ctx.textAlign = 'left';
  }

  function draw(state, screen, best, muted) {
    fit();
    const season = Math.min(2, Math.floor((state.day - 1) / DAYS_PER_SEASON));
    drawBackground(season);
    drawGarden(state);
    if (screen !== SCREEN_TITLE) drawGardener(state);
    drawTopBar(state, best);
    drawPanel(state, muted);
    drawParticles(state);
    drawMessage(state);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawOver(state, best);
  }

  return { draw, drawPlant };
}
