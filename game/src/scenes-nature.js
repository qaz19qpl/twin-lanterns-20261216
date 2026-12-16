// scenes-nature.js — the Glasshouse and Snowbell Village.

import { W, H, rng, skyGradient, circle, ellipse, rect, roundRect, poly, line, glow, starField, cloud, hills, leafyTree, pineTree, litWindow, flowerSprinkle } from './paint.js';

// ---------------------------------------------------------------- Glasshouse
function pottedPlant(ctx, x, y, s, leaf, dark, pot = '#c96f4a') {
  poly(ctx, [[x - 20 * s, y], [x + 20 * s, y], [x + 15 * s, y + 34 * s], [x - 15 * s, y + 34 * s]], pot);
  rect(ctx, x - 22 * s, y - 8 * s, 44 * s, 10 * s, pot);
  // Fan of long leaves.
  for (let i = -3; i <= 3; i++) {
    const a = -Math.PI / 2 + i * 0.34;
    const len = (58 - Math.abs(i) * 7) * s;
    ctx.strokeStyle = i % 2 ? leaf : dark;
    ctx.lineWidth = 7 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y - 6 * s);
    ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.6, y - 6 * s + Math.sin(a) * len * 0.75,
      x + Math.cos(a) * len, y - 6 * s + Math.sin(a) * len + 14 * s);
    ctx.stroke();
  }
}

function drawGlasshouse(ctx, alt) {
  // Warm glasshouse interior: pale green light through glass panes.
  skyGradient(ctx, [[0, '#dff3d8'], [0.6, '#bfe6c8'], [1, '#9fd3ae']]);
  glow(ctx, 650, 90, 150, '#fff7c8', 0.8);
  circle(ctx, 650, 90, 40, '#fff3a8');
  cloud(ctx, 180, 80, 0.9, 'rgba(255,255,255,0.75)');
  cloud(ctx, 440, 56, 0.7, 'rgba(255,255,255,0.65)');
  // Glass roof frame: arched ribs and pane lines.
  ctx.strokeStyle = 'rgba(70,110,90,0.55)';
  ctx.lineWidth = 5;
  for (const rx of [60, 220, 380, 540, 700]) {
    ctx.beginPath();
    ctx.moveTo(rx, 470);
    ctx.quadraticCurveTo(rx, 120, 400, 66);
    ctx.stroke();
  }
  ctx.lineWidth = 3;
  for (const ry of [150, 240, 340]) {
    ctx.beginPath();
    ctx.moveTo(0, ry + 40);
    ctx.quadraticCurveTo(400, ry - 60, W, ry + 40);
    ctx.stroke();
  }
  // Hanging planters from the ribs; one pot changes colour.
  const hang = (x, y, potColor, leafColor) => {
    line(ctx, x, y - 96, x, y, 'rgba(70,90,70,0.8)', 3);
    poly(ctx, [[x - 24, y], [x + 24, y], [x + 16, y + 30], [x - 16, y + 30]], potColor);
    rect(ctx, x - 26, y - 6, 52, 9, potColor);
    // Trailing vines with leaf blobs, fuller and less spidery.
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.15 + i * 0.12);
      const endX = x + Math.cos(a) * 40;
      const endY = y + 44 + (i % 3) * 9;
      ctx.strokeStyle = leafColor;
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y + 2);
      ctx.quadraticCurveTo(x + Math.cos(a) * 32, y + 24, endX, endY);
      ctx.stroke();
      circle(ctx, endX, endY, 7.5, leafColor);
      circle(ctx, (x + endX) / 2, (y + endY) / 2 + 8, 6, leafColor);
    }
    circle(ctx, x, y - 10, 21, leafColor);
    circle(ctx, x - 17, y - 2, 14, leafColor);
    circle(ctx, x + 17, y - 2, 14, leafColor);
  };
  hang(150, 196, '#c96f4a', '#3f9e5f');
  hang(400, 158, alt.has('hangPot') ? '#7c4dff' : '#c96f4a', '#35b57a');
  hang(650, 196, '#c96f4a', '#2e8f52');

  // Stone path and flower beds.
  poly(ctx, [[330, 600], [386, 452], [430, 452], [492, 600]], '#d8cbb2');
  const stones = rng(31);
  for (let i = 0; i < 14; i++) {
    const t = stones();
    ellipse(ctx, 400 + (stones() - 0.5) * (60 + t * 90), 466 + t * 126, 16 + t * 16, 6 + t * 5, '#c4b294');
  }
  rect(ctx, 0, 452, W, 148, '#6fae6a');
  poly(ctx, [[330, 600], [386, 452], [430, 452], [492, 600]], '#d8cbb2');
  flowerSprinkle(ctx, 606, 90, 466, 592, ['#ff8fab', '#ffd76e', '#ffffff', '#c39bff']);
  // Taller flower spikes in the beds; one red spike turns white.
  const spike = (x, y, color) => {
    line(ctx, x, y, x, y - 64, '#2e7d4f', 5);
    for (let i = 0; i < 6; i++) circle(ctx, x + (i % 2 ? 7 : -7), y - 34 - i * 9, 8 - i * 0.7, color);
    circle(ctx, x, y - 92, 6, color);
  };
  spike(96, 540, '#c39bff');
  spike(150, 556, alt.has('spike') ? '#ffffff' : '#ff6b6b');
  spike(664, 548, '#ffb35e');
  spike(716, 562, '#ff8fab');

  // Big monstera leaves left, fern right.
  const monstera = (x, y, s, flip) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flip * s, s);
    ctx.fillStyle = '#2e8f52';
    ctx.beginPath();
    ctx.ellipse(0, 0, 30, 44, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#dff3d8';
    ctx.lineWidth = 5;
    for (const f of [-0.6, -0.25, 0.15, 0.55]) {
      ctx.beginPath();
      ctx.moveTo(26, f * 60);
      ctx.lineTo(2, f * 34);
      ctx.stroke();
    }
    ctx.restore();
  };
  monstera(84, 386, 1.15, 1);
  monstera(140, 420, 0.9, 1);
  monstera(56, 440, 0.8, -1);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.3;
    ctx.strokeStyle = i % 2 ? '#35b57a' : '#2e8f52';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(724, 468);
    ctx.quadraticCurveTo(724 + Math.cos(a) * 52, 468 + Math.sin(a) * 60, 724 + Math.cos(a) * 92, 468 + Math.sin(a) * 96 + 22);
    ctx.stroke();
  }

  // Central fountain: basin, tiers, water arcs; the top orb changes colour.
  ellipse(ctx, 400, 448, 86, 20, '#9db8c4');
  ellipse(ctx, 400, 442, 86, 20, '#c8dde8');
  ellipse(ctx, 400, 442, 72, 15, '#7ec8e3');
  rect(ctx, 392, 388, 16, 56, '#9db8c4');
  ellipse(ctx, 400, 392, 44, 11, '#c8dde8');
  ellipse(ctx, 400, 390, 36, 8, '#7ec8e3');
  rect(ctx, 395, 352, 10, 38, '#9db8c4');
  circle(ctx, 400, 340, 15, alt.has('orb') ? '#ff6b6b' : '#4cc9f0');
  glow(ctx, 400, 340, 34, alt.has('orb') ? '#ff9e9e' : '#a8e6ff', 0.5);
  ctx.strokeStyle = 'rgba(140,210,240,0.85)';
  ctx.lineWidth = 3.5;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(400, 352);
    ctx.quadraticCurveTo(400 + dir * 52, 372, 400 + dir * 40, 392);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(400 + dir * 40, 398);
    ctx.quadraticCurveTo(400 + dir * 84, 420, 400 + dir * 68, 442);
    ctx.stroke();
  }

  // Potted plants flanking the path; a watering can appears/disappears.
  pottedPlant(ctx, 262, 478, 1.05, '#3f9e5f', '#2e7d4f');
  pottedPlant(ctx, 548, 478, 1.05, '#35b57a', '#2e8f52', '#4a7d9e');
  pottedPlant(ctx, 196, 520, 0.8, '#57b57e', '#3f9e5f');
  if (!alt.has('can')) {
    const kx = 618, ky = 540;
    roundRect(ctx, kx - 26, ky - 30, 52, 38, 8, '#e8734a');
    poly(ctx, [[kx + 24, ky - 22], [kx + 58, ky - 40], [kx + 62, ky - 30], [kx + 26, ky - 8]], '#e8734a');
    circle(ctx, kx + 62, ky - 36, 8, '#c95a36');
    ctx.strokeStyle = '#c95a36';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(kx - 4, ky - 32, 20, Math.PI, 0);
    ctx.stroke();
    ellipse(ctx, kx, ky + 12, 34, 5, 'rgba(0,0,0,0.18)');
  }

  // Butterflies; one is missing in the altered panel.
  const butterfly = (x, y, color, s = 1) => {
    ellipse(ctx, x - 11 * s, y - 6 * s, 12 * s, 8 * s, color, -0.6);
    ellipse(ctx, x + 11 * s, y - 6 * s, 12 * s, 8 * s, color, 0.6);
    ellipse(ctx, x - 9 * s, y + 7 * s, 9 * s, 6 * s, color, 0.5);
    ellipse(ctx, x + 9 * s, y + 7 * s, 9 * s, 6 * s, color, -0.5);
    ellipse(ctx, x, y, 3.5 * s, 11 * s, '#3a3a4a');
  };
  butterfly(238, 300, '#ff8fab', 1.1);
  if (!alt.has('butterfly')) butterfly(560, 268, '#7c9eff', 1);
  butterfly(330, 196, '#ffb35e', 0.85);

  // A ladybird on a leaf grows spots / changes shell colour.
  circle(ctx, 486, 512, 15, alt.has('ladybird') ? '#f2c14e' : '#d64550');
  line(ctx, 486, 498, 486, 526, '#3a3a4a', 3);
  circle(ctx, 486, 496, 7, '#3a3a4a');
  for (const [sx, sy] of [[478, 508], [494, 508], [480, 520], [492, 520]]) circle(ctx, sx, sy, 3, '#3a3a4a');
  ellipse(ctx, 486, 530, 26, 7, '#3f9e5f');
}

export const glasshouse = {
  id: 'glasshouse',
  title: 'The Glasshouse',
  subtitle: 'Warm air, cool fountain, busy butterflies',
  time: 180,
  draw: drawGlasshouse,
  diffs: [
    { id: 'hangPot', x: 400, y: 176, r: 52, label: 'A hanging pot turned purple' },
    { id: 'spike', x: 150, y: 492, r: 50, label: 'A flower spike turned white' },
    { id: 'orb', x: 400, y: 340, r: 46, label: 'The fountain orb changed colour' },
    { id: 'can', x: 628, y: 522, r: 52, label: 'The watering can is gone' },
    { id: 'butterfly', x: 560, y: 268, r: 46, label: 'A butterfly fluttered away' },
    { id: 'ladybird', x: 486, y: 512, r: 44, label: 'The ladybird changed colour' },
  ],
};

// ---------------------------------------------------------------- Snowy Village
function drawSnowVillage(ctx, alt) {
  skyGradient(ctx, [[0, '#2c3e63'], [0.55, '#5a6fa3'], [1, '#a8bde0']]);
  starField(ctx, 909, 80, 200);
  glow(ctx, 120, 84, 76, '#ffe9b8', 0.5);
  circle(ctx, 120, 84, 30, '#ffedb8');
  cloud(ctx, 420, 76, 1, 'rgba(220,228,248,0.55)');
  cloud(ctx, 660, 120, 0.8, 'rgba(210,220,244,0.45)');
  // Aurora ribbons; the green ribbon turns pink when altered.
  ctx.save();
  ctx.globalAlpha = 0.34;
  const ribbon = (yBase, color, phase) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, yBase);
    for (let x = 0; x <= W; x += 40) ctx.lineTo(x, yBase + Math.sin(x / 130 + phase) * 26);
    for (let x = W; x >= 0; x -= 40) ctx.lineTo(x, yBase + 44 + Math.sin(x / 130 + phase) * 26);
    ctx.closePath();
    ctx.fill();
  };
  ribbon(96, alt.has('aurora') ? '#ff8fab' : '#5ee8b0', 0.4);
  ribbon(150, '#6ec8ff', 2.1);
  ctx.restore();

  // Snowy mountains and ground.
  poly(ctx, [[-20, 360], [170, 210], [360, 360]], '#7d94bd');
  poly(ctx, [[128, 248], [170, 210], [214, 248], [192, 262], [170, 248], [148, 262]], '#ffffff');
  poly(ctx, [[440, 360], [640, 196], [820, 360]], '#6d86b3');
  poly(ctx, [[594, 240], [640, 196], [688, 240], [662, 256], [640, 240], [618, 256]], '#ffffff');
  hills(ctx, 392, 26, '#e8eef8', 17);
  rect(ctx, 0, 470, W, 130, '#f2f5fc');
  const sparkle = rng(60606);
  for (let i = 0; i < 60; i++) circle(ctx, sparkle() * W, 470 + sparkle() * 120, 1.8, 'rgba(255,255,255,0.95)');

  // Cabins with snowy roofs and lit windows.
  const cabin = (x, y, w, wall, roof, chimneySmoke = true) => {
    rect(ctx, x, y, w, 92, wall);
    for (let i = 1; i < 4; i++) line(ctx, x, y + i * 23, x + w, y + i * 23, 'rgba(0,0,0,0.14)', 3);
    poly(ctx, [[x - 14, y + 4], [x + w + 14, y + 4], [x + w - 26, y - 52], [x + 26, y - 52]], roof);
    poly(ctx, [[x - 14, y + 4], [x + w + 14, y + 4], [x + w - 8, y - 12], [x + 8, y - 12]], '#ffffff');
    rect(ctx, x + w - 34, y - 78, 18, 36, '#8a8aa0');
    rect(ctx, x + w - 37, y - 84, 24, 9, '#ffffff');
    if (chimneySmoke) {
      circle(ctx, x + w - 22, y - 96, 9, 'rgba(245,248,255,0.85)');
      circle(ctx, x + w - 12, y - 112, 12, 'rgba(245,248,255,0.65)');
      circle(ctx, x + w + 2, y - 130, 15, 'rgba(245,248,255,0.45)');
    }
  };
  cabin(70, 372, 168, '#9e6a44', '#7a4a36');
  cabin(540, 380, 180, '#8a5c3a', '#6e4030');
  litWindow(ctx, 96, 396, 34, 40, '#ffd76e', '#5e4128');
  litWindow(ctx, 176, 396, 34, 40, alt.has('cabinWindow') ? '#43507a' : '#ffd76e', '#5e4128');
  roundRect(ctx, 138, 416, 34, 48, 6, '#5e4128');
  // Wreath on the door; its bow changes colour.
  ctx.strokeStyle = '#2e7d4f';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(155, 436, 12, 0, Math.PI * 2);
  ctx.stroke();
  circle(ctx, 155, 448, 5, alt.has('wreath') ? '#4cc9f0' : '#d64550');
  litWindow(ctx, 574, 404, 34, 40, '#ffd76e', '#4e3421');
  litWindow(ctx, 656, 404, 34, 40, '#ffd76e', '#4e3421');
  roundRect(ctx, 618, 424, 34, 48, 6, '#4e3421');

  // The village Christmas tree with baubles and a star.
  const tx = 400, ty = 486;
  rect(ctx, tx - 9, ty - 26, 18, 28, '#6e4a2f');
  pineTree(ctx, tx, ty - 8, 2.1, '#2e7d4f', true);
  const baubles = rng(1212);
  const baubleColors = ['#ff6b6b', '#ffd76e', '#4cc9f0', '#ff8fab'];
  for (let i = 0; i < 22; i++) {
    const t = baubles();
    const y = ty - 36 - t * 150;
    const spread = 62 * (1 - t * 0.72);
    circle(ctx, tx + (baubles() - 0.5) * 2 * spread, y, 5.5, baubleColors[Math.floor(baubles() * 4)]);
  }
  if (!alt.has('treeStar')) {
    glow(ctx, tx, ty - 212, 36, '#ffd76e', 0.7);
    ctx.fillStyle = '#ffd76e';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 17 : 7.5;
      const px = tx + Math.cos(a) * r, py = ty - 212 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  // Snowman with carrot nose and scarf; the scarf changes colour.
  const sx = 272, sy = 520;
  ellipse(ctx, sx, sy + 34, 44, 12, 'rgba(160,180,220,0.5)');
  circle(ctx, sx, sy + 8, 34, '#ffffff');
  circle(ctx, sx, sy - 40, 24, '#ffffff');
  circle(ctx, sx - 8, sy - 46, 3.2, '#2e2a44');
  circle(ctx, sx + 8, sy - 46, 3.2, '#2e2a44');
  poly(ctx, [[sx, sy - 40], [sx + 30, sy - 36], [sx, sy - 33]], '#ff8c42');
  ctx.strokeStyle = '#2e2a44';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(sx, sy - 34, 11, Math.PI * 0.2, Math.PI * 0.8);
  ctx.stroke();
  rect(ctx, sx - 22, sy - 22, 44, 11, alt.has('scarf') ? '#7c4dff' : '#d64550');
  rect(ctx, sx + 8, sy - 12, 13, 30, alt.has('scarf') ? '#7c4dff' : '#d64550');
  line(ctx, sx - 30, sy - 2, sx - 62, sy - 30, '#7a5638', 5);
  line(ctx, sx + 30, sy - 2, sx + 60, sy - 36, '#7a5638', 5);
  circle(ctx, sx, sy + 2, 4, '#2e2a44');
  circle(ctx, sx, sy + 18, 4, '#2e2a44');
  // Top hat.
  rect(ctx, sx - 24, sy - 66, 48, 8, '#2e2a44');
  rect(ctx, sx - 16, sy - 96, 32, 32, '#2e2a44');
  rect(ctx, sx - 16, sy - 72, 32, 7, '#d64550');

  // Sled leaning by the right cabin; a gift box beside the tree.
  ctx.save();
  ctx.translate(516, 520);
  ctx.rotate(-0.12);
  rect(ctx, -44, 0, 88, 9, '#b84a52');
  for (let i = 0; i < 4; i++) rect(ctx, -40 + i * 24, -16, 7, 18, '#8c3a44');
  ctx.strokeStyle = '#6e5c4a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-50, 22);
  ctx.lineTo(44, 22);
  ctx.quadraticCurveTo(62, 22, 60, 6);
  ctx.stroke();
  ctx.restore();
  if (!alt.has('gift')) {
    rect(ctx, 448, 512, 44, 38, '#1f9e8f');
    rect(ctx, 444, 502, 52, 14, '#17806f');
    rect(ctx, 464, 502, 12, 48, '#ffd76e');
    circle(ctx, 462, 498, 8, '#ffd76e');
    circle(ctx, 478, 498, 8, '#ffd76e');
  }
  // Pines and a lamp post with a warm glow.
  pineTree(ctx, 40, 486, 1.15, '#2e6b47', true);
  pineTree(ctx, 762, 492, 1.25, '#2e6b47', true);
  pineTree(ctx, 316, 452, 0.85, '#357a52', true);
  rect(ctx, 487, 404, 6, 78, '#3a3f52');
  circle(ctx, 490, 394, 13, '#ffe9a8');
  glow(ctx, 490, 394, 46, '#ffd76e', 0.55);
  poly(ctx, [[474, 386], [506, 386], [490, 368]], '#3a3f52');
  // Falling snow, seeded so both panels match.
  const snow = rng(31337);
  for (let i = 0; i < 130; i++) {
    ctx.save();
    ctx.globalAlpha = 0.5 + snow() * 0.5;
    circle(ctx, snow() * W, snow() * H, 1.6 + snow() * 2.4, '#ffffff');
    ctx.restore();
  }
  // Footprints in the snow.
  for (let i = 0; i < 6; i++) {
    ellipse(ctx, 180 + i * 26, 548 + (i % 2) * 12, 8, 4.5, 'rgba(170,190,225,0.7)', 0.4);
  }
}

export const snowVillage = {
  id: 'snow',
  title: 'Snowbell Village',
  subtitle: 'Aurora skies and one very proud snowman',
  time: 180,
  draw: drawSnowVillage,
  diffs: [
    { id: 'aurora', x: 400, y: 120, r: 64, label: 'The aurora turned pink' },
    { id: 'cabinWindow', x: 193, y: 416, r: 48, label: 'A cabin window went dark' },
    { id: 'wreath', x: 155, y: 440, r: 44, label: 'The wreath bow changed colour' },
    { id: 'treeStar', x: 400, y: 274, r: 48, label: 'The tree star is missing' },
    { id: 'scarf', x: 282, y: 502, r: 48, label: 'The snowman scarf changed colour' },
    { id: 'gift', x: 470, y: 526, r: 48, label: 'A gift box is missing' },
  ],
};
