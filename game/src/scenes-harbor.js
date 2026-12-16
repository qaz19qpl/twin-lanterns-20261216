// scenes-harbor.js — two watery scenes: Lighthouse Cove and Coral Reef.
// Each scene paints itself twice; `alt` holds the difference ids that are
// switched on in the right-hand panel.

import { W, H, rng, skyGradient, circle, ellipse, rect, roundRect, poly, line, glow, starField, cloud, bird, litWindow, waterSparkle } from './paint.js';

// ---------------------------------------------------------------- Lighthouse
function drawLighthouseCove(ctx, alt) {
  skyGradient(ctx, [[0, '#2b3a67'], [0.45, '#7a5c8e'], [0.72, '#e8907c'], [1, '#f7c08a']]);
  starField(ctx, 41, 90, 210);
  // Moon: full in the original, crescent in the altered panel.
  glow(ctx, 668, 88, 90, '#ffe9b8', 0.5);
  circle(ctx, 668, 88, 34, '#ffedb8');
  if (alt.has('moon')) circle(ctx, 686, 76, 30, '#3a4470');
  else { circle(ctx, 656, 78, 6, '#f2d894'); circle(ctx, 680, 100, 4.5, '#f2d894'); }
  cloud(ctx, 180, 92, 1.1, 'rgba(255,214,196,0.75)');
  cloud(ctx, 470, 64, 0.8, 'rgba(255,205,190,0.6)');
  cloud(ctx, 600, 168, 0.65, 'rgba(255,190,175,0.55)');
  // Gulls — one vanishes in the altered panel.
  bird(ctx, 330, 120, 1, '#2e3350');
  bird(ctx, 392, 96, 0.8, '#2e3350');
  if (!alt.has('gull')) bird(ctx, 452, 138, 0.9, '#2e3350');
  bird(ctx, 540, 104, 0.7, '#2e3350');

  // Distant headland and sea.
  poly(ctx, [[430, 372], [560, 318], [700, 344], [800, 330], [800, 392], [430, 392]], '#4a4a72');
  const sea = ctx.createLinearGradient(0, 368, 0, H);
  sea.addColorStop(0, '#e88a6d');
  sea.addColorStop(0.25, '#7d6a9e');
  sea.addColorStop(1, '#2e3d6e');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 368, W, H - 368);
  // Sun-path glitter under the horizon glow.
  waterSparkle(ctx, 7, 382, 580, '#ffd9a0', 80);
  waterSparkle(ctx, 8, 400, 590, '#a8c4ee', 46);

  // Rocky point the lighthouse stands on.
  poly(ctx, [[0, 600], [0, 452], [70, 420], [150, 404], [238, 428], [292, 486], [318, 600]], '#3d3a58');
  poly(ctx, [[0, 600], [0, 500], [90, 468], [190, 486], [250, 540], [268, 600]], '#322f4c');
  ellipse(ctx, 96, 452, 42, 12, '#4c4870');
  ellipse(ctx, 206, 470, 34, 10, '#4c4870');

  // Lighthouse tower with bands; the middle band changes colour.
  const tx = 138;
  poly(ctx, [[tx - 34, 428], [tx + 34, 428], [tx + 24, 208], [tx - 24, 208]], '#f4ead8');
  const band = (yTop, yBot, color) => {
    const t = (y) => 34 - (428 - y) * (10 / 220);
    poly(ctx, [[tx - t(yBot), yBot], [tx + t(yBot), yBot], [tx + t(yTop), yTop], [tx - t(yTop), yTop]], color);
  };
  band(398, 428, '#d64550');
  band(330, 366, alt.has('stripe') ? '#1f9e8f' : '#d64550');
  band(258, 292, '#d64550');
  rect(ctx, tx - 30, 196, 60, 14, '#33304e');           // gallery deck
  for (let i = -2; i <= 2; i++) line(ctx, tx + i * 13, 196, tx + i * 13, 182, '#33304e', 3);
  rect(ctx, tx - 17, 160, 34, 36, '#ffe9a8');           // lamp room
  glow(ctx, tx, 178, 64, '#ffd76e', 0.75);
  poly(ctx, [[tx - 24, 160], [tx + 24, 160], [tx, 128]], '#d64550');
  circle(ctx, tx, 124, 5, '#33304e');
  // Light beam sweeping out to sea.
  ctx.save();
  ctx.globalAlpha = 0.16;
  poly(ctx, [[tx + 16, 172], [640, 300], [640, 392], [tx + 16, 188]], '#ffe9a8');
  ctx.restore();
  // Tower door and two windows.
  roundRect(ctx, tx - 11, 384, 22, 44, 10, '#4a3560');
  litWindow(ctx, tx - 8, 300, 16, 20, '#ffd76e', '#33304e');
  litWindow(ctx, tx - 8, 232, 16, 20, '#ffd76e', '#33304e');

  // Keeper's cottage on the right shore; one window goes dark.
  poly(ctx, [[556, 600], [556, 470], [800, 446], [800, 600]], '#37345a');
  rect(ctx, 618, 396, 128, 84, '#f0e2cc');
  poly(ctx, [[606, 398], [758, 398], [716, 352], [648, 352]], '#b84a52');
  rect(ctx, 706, 360, 18, 34, '#8a8aa0');
  ellipse(ctx, 715, 348, 10, 7, 'rgba(240,240,248,0.8)');
  ellipse(ctx, 726, 332, 13, 9, 'rgba(240,240,248,0.6)');
  roundRect(ctx, 668, 428, 28, 52, 6, '#5a4066');
  litWindow(ctx, 632, 416, 26, 30, '#ffd76e', '#5a4066');
  litWindow(ctx, 708, 416, 26, 30, alt.has('window') ? '#3c3a5e' : '#ffd76e', '#5a4066');
  // Garden fence and bushes.
  for (let i = 0; i < 6; i++) rect(ctx, 590 + i * 34, 492, 6, 30, '#cbb894');
  line(ctx, 586, 502, 768, 502, '#cbb894', 5);
  circle(ctx, 606, 486, 20, '#3f7d5a');
  circle(ctx, 752, 482, 24, '#35704f');
  circle(ctx, 752, 482, 24, 'rgba(0,0,0,0)');
  for (const [fx, fy] of [[596, 478], [616, 490], [742, 472], [762, 488]]) circle(ctx, fx, fy, 4, '#ff8fab');

  // Sailboat mid-sea; its pennant changes colour.
  const bx = 428, by = 452;
  poly(ctx, [[bx - 44, by], [bx + 48, by], [bx + 32, by + 22], [bx - 30, by + 22]], '#7a4a36');
  rect(ctx, bx - 44, by - 6, 92, 8, '#96603f');
  line(ctx, bx, by - 4, bx, by - 96, '#4a3560', 4);
  poly(ctx, [[bx + 4, by - 92], [bx + 4, by - 12], [bx + 42, by - 12]], '#fdf6e3');
  poly(ctx, [[bx - 4, by - 84], [bx - 4, by - 12], [bx - 34, by - 12]], '#f2c14e');
  poly(ctx, [[bx, by - 96], [bx + 26, by - 88], [bx, by - 80]], alt.has('pennant') ? '#1f9e8f' : '#d64550');
  ellipse(ctx, bx + 2, by + 30, 52, 6, 'rgba(255,217,160,0.35)');

  // Rowboat near the rocks and a striped buoy.
  poly(ctx, [[300, 540], [372, 540], [356, 562], [314, 562]], '#4a7d8c');
  rect(ctx, 300, 532, 72, 9, '#5e97a8');
  line(ctx, 330, 536, 306, 512, '#8a6a4a', 4);
  ellipse(ctx, 336, 570, 44, 5, 'rgba(168,196,238,0.4)');
  poly(ctx, [[520, 520], [548, 520], [542, 548], [526, 548]], '#d64550');
  rect(ctx, 522, 530, 24, 8, '#fdf6e3');
  circle(ctx, 534, 512, 7, '#f2c14e');
  ellipse(ctx, 534, 554, 26, 5, 'rgba(168,196,238,0.4)');

  // Starfish on the foreground rock — missing in the altered panel.
  if (!alt.has('starfish')) {
    ctx.save();
    ctx.translate(120, 528);
    ctx.rotate(0.5);
    ctx.fillStyle = '#ff9e5e';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 20 : 8.5;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    circle(ctx, 0, 0, 4, '#e87f45');
    ctx.restore();
  }
  // Foreground pebbles.
  const rand = rng(99);
  for (let i = 0; i < 26; i++) ellipse(ctx, rand() * 320, 540 + rand() * 52, 5 + rand() * 9, 3 + rand() * 4, '#4c4870');
}

export const lighthouseCove = {
  id: 'lighthouse',
  title: 'Lighthouse Cove',
  subtitle: 'Dusk settles over the harbour',
  time: 150,
  draw: drawLighthouseCove,
  diffs: [
    { id: 'moon', x: 668, y: 88, r: 52, label: 'The moon turned crescent' },
    { id: 'gull', x: 452, y: 138, r: 44, label: 'A gull flew away' },
    { id: 'stripe', x: 138, y: 348, r: 52, label: 'A lighthouse stripe changed colour' },
    { id: 'window', x: 721, y: 431, r: 46, label: 'The cottage window went dark' },
    { id: 'pennant', x: 441, y: 364, r: 46, label: 'The sail pennant changed colour' },
    { id: 'starfish', x: 120, y: 528, r: 46, label: 'The starfish is gone' },
  ],
};

// ---------------------------------------------------------------- Coral Reef
function drawFish(ctx, x, y, s, body, fin, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * s, s);
  poly(ctx, [[-16, 0], [-30, -13], [-30, 13]], fin);            // tail
  ellipse(ctx, 0, 0, 24, 13, body);                              // body
  poly(ctx, [[-4, -11], [8, -11], [2, -22]], fin);              // dorsal fin
  ellipse(ctx, 4, 6, 10, 5, fin);                                // side fin
  circle(ctx, 13, -3, 3.4, '#ffffff');
  circle(ctx, 14, -3, 1.9, '#1c2438');
  ctx.restore();
}

function drawCoralReef(ctx, alt) {
  const sea = ctx.createLinearGradient(0, 0, 0, H);
  sea.addColorStop(0, '#37b6c9');
  sea.addColorStop(0.55, '#1d7fa8');
  sea.addColorStop(1, '#14507e');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, W, H);
  // Sun rays slanting through the water.
  ctx.save();
  ctx.globalAlpha = 0.13;
  for (const x of [90, 250, 430, 610]) poly(ctx, [[x, 0], [x + 70, 0], [x + 190, H], [x + 60, H]], '#eafcff');
  ctx.restore();
  // Sandy floor with ripples.
  poly(ctx, [[0, 600], [0, 516], [220, 492], [480, 508], [800, 488], [800, 600]], '#ecd9a8');
  const rand = rng(1234);
  ctx.strokeStyle = 'rgba(190,160,100,0.55)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 22; i++) {
    const x = rand() * 760, y = 520 + rand() * 66;
    ctx.beginPath();
    ctx.arc(x, y, 16 + rand() * 22, Math.PI * 1.08, Math.PI * 1.55);
    ctx.stroke();
  }

  // Rock arch on the left, draped with coral.
  poly(ctx, [[0, 600], [0, 300], [60, 250], [150, 262], [196, 330], [188, 600]], '#5b6b8c');
  poly(ctx, [[0, 600], [0, 400], [80, 368], [150, 404], [160, 600]], '#4c5c7e');
  ellipse(ctx, 92, 300, 52, 16, '#6d7ea3');
  // Branching staghorn coral; one branch changes colour.
  const branch = (x, y, len, ang, color, depth) => {
    if (depth === 0 || len < 6) { circle(ctx, x, y, 4, color); return; }
    const nx = x + Math.cos(ang) * len, ny = y + Math.sin(ang) * len;
    line(ctx, x, y, nx, ny, color, depth * 2.2);
    branch(nx, ny, len * 0.74, ang - 0.42, color, depth - 1);
    branch(nx, ny, len * 0.74, ang + 0.38, color, depth - 1);
  };
  branch(70, 470, 44, -Math.PI / 2, '#ff7e67', 4);
  branch(150, 520, 38, -Math.PI / 2, alt.has('coral') ? '#b388ff' : '#ff9e5e', 4);
  branch(700, 520, 42, -Math.PI / 2, '#ff6b9d', 4);
  // Tube sponges and anemone.
  for (const [x, h, c] of [[238, 64, '#f2c14e'], [262, 46, '#e8a13c'], [618, 56, '#f2c14e']]) {
    roundRect(ctx, x - 11, 540 - h, 22, h, 9, c);
    ellipse(ctx, x, 540 - h, 11, 5, '#8a5a1e');
  }
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI - Math.PI;
    line(ctx, 560, 536, 560 + Math.cos(a) * 30, 536 + Math.sin(a) * 30, '#7ee0c3', 4);
    circle(ctx, 560 + Math.cos(a) * 30, 536 + Math.sin(a) * 30, 4, '#b8f4e2');
  }
  // Seaweed fronds swaying (drawn still, same both sides).
  const weed = (x, h, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, 556);
    ctx.bezierCurveTo(x - 22, 556 - h * 0.4, x + 22, 556 - h * 0.7, x - 6, 556 - h);
    ctx.stroke();
  };
  weed(330, 150, '#2e9e6b');
  weed(362, 116, '#35b57a');
  weed(660, 132, '#2e9e6b');
  weed(40, 104, '#35b57a');

  // Treasure chest on the sand: lid open with gold, or shut.
  const cx = 448, cy = 520;
  rect(ctx, cx - 52, cy, 104, 52, '#8a5a36');
  rect(ctx, cx - 52, cy + 16, 104, 7, '#6e4527');
  rect(ctx, cx - 8, cy, 16, 52, '#f2c14e');
  if (alt.has('chest')) {
    poly(ctx, [[cx - 52, cy], [cx + 52, cy], [cx + 44, cy - 26], [cx - 44, cy - 26]], '#7a4f2e');
    rect(ctx, cx - 8, cy - 24, 16, 26, '#f2c14e');
  } else {
    poly(ctx, [[cx - 52, cy], [cx - 84, cy - 44], [cx - 30, cy - 58], [cx + 6, cy - 18]], '#7a4f2e');
    ellipse(ctx, cx, cy - 4, 46, 13, '#ffd76e');
    for (const [gx, gy] of [[-30, -12], [-8, -18], [16, -14], [34, -8], [2, -8]]) circle(ctx, cx + gx, cy + gy, 7, '#f2c14e');
    glow(ctx, cx, cy - 16, 56, '#ffd76e', 0.4);
  }
  circle(ctx, cx, cy + 26, 9, '#c9922e');
  rect(ctx, cx - 3, cy + 24, 6, 10, '#8a5a1e');

  // Giant clam with a pearl — the pearl vanishes in the altered panel.
  poly(ctx, [[150, 556], [196, 512], [242, 556]], '#9d7bc8');
  poly(ctx, [[150, 556], [196, 528], [242, 556]], '#b894dd');
  ellipse(ctx, 196, 556, 48, 12, '#7e5fa8');
  if (!alt.has('pearl')) {
    glow(ctx, 196, 540, 34, '#ffffff', 0.65);
    circle(ctx, 196, 540, 13, '#fdfaff');
    circle(ctx, 191, 535, 4.5, '#ffffff');
  }

  // Turtle cruising top-right; absent in the altered panel.
  if (!alt.has('turtle')) {
    const tx = 612, ty = 132;
    ellipse(ctx, tx - 52, ty + 18, 26, 11, '#4da86e', 0.6);
    ellipse(ctx, tx + 44, ty + 26, 24, 10, '#4da86e', -0.5);
    ellipse(ctx, tx + 58, ty - 6, 17, 13, '#5cb87e');
    circle(ctx, tx + 66, ty - 10, 3, '#1c2438');
    ellipse(ctx, tx, ty, 58, 38, '#3f9263');
    ellipse(ctx, tx, ty - 4, 46, 29, '#57b57e');
    for (const [hx, hy] of [[-24, -12], [0, -18], [24, -12], [-14, 8], [14, 8], [0, -2]]) {
      poly(ctx, [[tx + hx - 11, ty + hy], [tx + hx - 5, ty + hy - 9], [tx + hx + 5, ty + hy - 9], [tx + hx + 11, ty + hy], [tx + hx + 5, ty + hy + 9], [tx + hx - 5, ty + hy + 9]], '#2f7d52');
    }
  }

  // Fish shoal. The clownfish swaps its stripes' colour; one blue fish is extra.
  drawFish(ctx, 250, 170, 1.15, '#ff8c42', '#e56b1f');
  ctx.save();
  ctx.translate(250, 170);
  ctx.rotate(0.06);
  rect(ctx, -6, -13, 9, 26, alt.has('clown') ? '#7c4dff' : '#ffffff');
  rect(ctx, 10, -11, 7, 22, alt.has('clown') ? '#7c4dff' : '#ffffff');
  ctx.restore();
  drawFish(ctx, 356, 116, 0.9, '#ffd166', '#f0a832');
  drawFish(ctx, 448, 196, 1, '#4cc9f0', '#2f9ec4', -1);
  drawFish(ctx, 140, 300, 0.85, '#ff6b9d', '#e04a7d');
  drawFish(ctx, 690, 300, 0.95, '#ffd166', '#f0a832', -1);
  if (!alt.has('extraFish')) drawFish(ctx, 540, 330, 0.8, '#4cc9f0', '#2f9ec4');
  drawFish(ctx, 316, 268, 0.7, '#7ee0c3', '#4cb89a');

  // Jellyfish drifting, bubbles rising.
  for (const [jx, jy, jc] of [[96, 130, '#ff9ecb'], [726, 180, '#a8c8ff']]) {
    ctx.fillStyle = jc;
    ctx.beginPath();
    ctx.arc(jx, jy, 26, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = jc;
    ctx.lineWidth = 3.5;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(jx + i * 10, jy + 2);
      ctx.bezierCurveTo(jx + i * 10 - 8, jy + 26, jx + i * 10 + 8, jy + 44, jx + i * 10, jy + 66);
      ctx.stroke();
    }
    circle(ctx, jx - 8, jy - 12, 4, 'rgba(255,255,255,0.75)');
  }
  const bub = rng(555);
  for (let i = 0; i < 34; i++) {
    const x = bub() * W, y = bub() * 470, r = 2.5 + bub() * 6;
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    circle(ctx, x - r * 0.35, y - r * 0.35, r * 0.28, 'rgba(255,255,255,0.8)');
  }
  // Starfish and shells on the sand.
  ctx.save();
  ctx.translate(640, 556);
  ctx.rotate(-0.4);
  ctx.fillStyle = alt.has('star') ? '#4cc9f0' : '#ff8fab';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? 22 : 9.5;
    const px = Math.cos(a) * r, py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  for (const [sx, sy] of [[300, 566], [540, 578], [96, 580]]) {
    ctx.fillStyle = '#ffe3ec';
    ctx.beginPath();
    ctx.arc(sx, sy, 13, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    for (let i = -2; i <= 2; i++) line(ctx, sx, sy, sx + i * 6, sy - 12, '#f2a7c3', 2);
  }
}

export const coralReef = {
  id: 'reef',
  title: 'Coral Reef',
  subtitle: 'Sunbeams, treasure and one shy turtle',
  time: 150,
  draw: drawCoralReef,
  diffs: [
    { id: 'turtle', x: 612, y: 132, r: 62, label: 'The turtle swam away' },
    { id: 'clown', x: 250, y: 170, r: 48, label: 'The clownfish stripes changed colour' },
    { id: 'chest', x: 448, y: 500, r: 62, label: 'The treasure chest snapped shut' },
    { id: 'pearl', x: 196, y: 540, r: 48, label: 'The pearl is missing' },
    { id: 'coral', x: 150, y: 470, r: 52, label: 'A coral turned purple' },
    { id: 'extraFish', x: 540, y: 330, r: 46, label: 'A blue fish is missing' },
    { id: 'star', x: 640, y: 556, r: 46, label: 'The starfish changed colour' },
  ],
};
