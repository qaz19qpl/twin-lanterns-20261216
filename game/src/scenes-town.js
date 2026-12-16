// scenes-town.js — Night Market and the Old Train Station.

import { W, H, rng, skyGradient, circle, ellipse, rect, roundRect, poly, line, glow, starField, paperLantern, litWindow } from './paint.js';

// ---------------------------------------------------------------- Night Market
function marketStall(ctx, x, y, w, awningA, awningB, counter) {
  // Striped awning with scalloped edge.
  const stripes = 7;
  for (let i = 0; i < stripes; i++) {
    const sx = x + (w / stripes) * i;
    poly(ctx, [[sx, y], [sx + w / stripes, y], [sx + w / stripes - 8, y + 42], [sx - 8, y + 42]], i % 2 ? awningA : awningB);
    circle(ctx, sx + w / stripes / 2 - 8, y + 44, w / stripes / 2, i % 2 ? awningA : awningB);
  }
  rect(ctx, x + 6, y + 42, 8, 150, '#6e4a2f');
  rect(ctx, x + w - 14, y + 42, 8, 150, '#6e4a2f');
  rect(ctx, x - 4, y + 150, w + 8, 16, counter);
  rect(ctx, x + 2, y + 166, w - 4, 74, '#7a5638');
  rect(ctx, x + 2, y + 166, w - 4, 10, '#8f6a45');
}

function drawNightMarket(ctx, alt) {
  skyGradient(ctx, [[0, '#1d2340'], [0.6, '#3a3260'], [1, '#5c4470']]);
  starField(ctx, 77, 110, 240);
  glow(ctx, 96, 76, 70, '#ffe9b8', 0.45);
  circle(ctx, 96, 76, 27, '#ffedb8');
  circle(ctx, 86, 68, 5, '#f2d894');
  // Rooftop silhouettes behind the stalls.
  poly(ctx, [[0, 300], [0, 210], [90, 168], [190, 210], [190, 300]], '#2a2c4e');
  poly(ctx, [[560, 300], [560, 196], [670, 150], [800, 200], [800, 300]], '#2a2c4e');
  poly(ctx, [[300, 300], [300, 232], [400, 196], [500, 232], [500, 300]], '#32345a');
  for (const [wx, wy] of [[52, 232], [120, 246], [356, 250], [430, 244], [640, 224], [716, 240]]) {
    litWindow(ctx, wx, wy, 20, 26, '#ffd76e', '#1d1f3a');
  }
  // Strings of festoon bulbs sagging across the street.
  const festoon = (x1, y1, x2, y2, sag, seed, skipAt = -1) => {
    const rand = rng(seed);
    ctx.strokeStyle = 'rgba(20,18,40,0.9)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
    ctx.stroke();
    const colors = ['#ffd76e', '#ff8fab', '#7ee0c3', '#ffb35e', '#a8c8ff'];
    for (let i = 1; i < 12; i++) {
      if (i === skipAt) continue;
      const t = i / 12;
      const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
      const c = colors[Math.floor(rand() * colors.length)];
      line(ctx, x, y, x, y + 9, '#14122a', 2);
      glow(ctx, x, y + 16, 20, c, 0.5);
      circle(ctx, x, y + 16, 6, c);
    }
  };
  festoon(-10, 120, 400, 96, 74, 31, alt.has('bulb') ? 6 : -1);
  festoon(400, 96, 810, 130, 80, 32);
  festoon(60, 210, 740, 196, 62, 33);

  // Cobbled street.
  rect(ctx, 0, 500, W, 100, '#4a4066');
  const cob = rng(2024);
  for (let i = 0; i < 90; i++) {
    ellipse(ctx, cob() * W, 512 + cob() * 80, 14 + cob() * 18, 5 + cob() * 5, cob() > 0.5 ? '#554a75' : '#413a5c');
  }
  ellipse(ctx, 400, 556, 330, 30, 'rgba(255,183,94,0.13)');

  // Three stalls: fruit, lanterns, noodles.
  marketStall(ctx, 36, 288, 216, '#d64550', '#fdf0dd', '#8f6a45');
  marketStall(ctx, 292, 278, 216, '#1f9e8f', '#fdf0dd', '#8f6a45');
  marketStall(ctx, 548, 288, 216, '#7c4dff', '#fdf0dd', '#8f6a45');

  // Fruit crates on the left stall; the apple pile loses its top apple.
  const fruitPile = (x, y, color, rows) => {
    for (let r = 0; r < rows; r++) {
      for (let i = 0; i < rows - r; i++) {
        circle(ctx, x + i * 24 + r * 12, y - r * 19, 12, color);
        circle(ctx, x + i * 24 + r * 12 - 4, y - r * 19 - 4, 3.5, 'rgba(255,255,255,0.55)');
      }
    }
  };
  rect(ctx, 52, 420, 84, 22, '#a5713f');
  fruitPile(68, 412, '#ff8c42', 3);
  rect(ctx, 150, 420, 84, 22, '#a5713f');
  fruitPile(166, 412, '#d64550', alt.has('apple') ? 2 : 3);
  // Watermelons beside the stall.
  for (const [mx, my] of [[66, 512], [104, 520], [84, 492]]) {
    ellipse(ctx, mx, my, 24, 17, '#2e7d4f');
    ctx.strokeStyle = '#1f5c39';
    ctx.lineWidth = 3;
    for (const f of [-0.5, 0, 0.5]) {
      ctx.beginPath();
      ctx.ellipse(mx, my, Math.abs(f) * 24 + 3, 17, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Lantern stall: rows of paper lanterns; one changes colour, one is gone.
  const lanternRow = [[330, 372, '#ff6b6b'], [386, 362, '#ffb35e'], [442, 372, '#ff8fab'], [330, 424, '#7ee0c3'], [386, 416, '#ffd76e'], [442, 424, '#a8c8ff']];
  lanternRow.forEach(([lx, ly, c], i) => {
    if (i === 4 && alt.has('lanternGone')) return;
    const color = i === 1 && alt.has('lanternColor') ? '#4cc9f0' : c;
    line(ctx, lx, ly - 46, lx, ly - 24, '#14122a', 2);
    paperLantern(ctx, lx, ly, 25, color, 'rgba(120,60,20,0.45)');
  });

  // Noodle stall: steaming pot, bowls, hanging sign.
  ellipse(ctx, 640, 428, 44, 12, '#3a3f52');
  rect(ctx, 596, 428, 88, 20, '#565d78');
  ellipse(ctx, 640, 428, 40, 10, '#f7d9a0');
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const sx of [618, 640, 662]) {
    ctx.beginPath();
    ctx.moveTo(sx, 414);
    ctx.bezierCurveTo(sx - 10, 396, sx + 10, 384, sx, 364);
    ctx.stroke();
  }
  for (const bx of [578, 700]) {
    poly(ctx, [[bx - 22, 436], [bx + 22, 436], [bx + 13, 454], [bx - 13, 454]], '#fdf6e3');
    ellipse(ctx, bx, 436, 22, 5, '#f2b25e');
  }
  // Sign board above the noodle stall; its star becomes a moon.
  roundRect(ctx, 596, 318, 92, 40, 8, '#8a3324');
  roundRect(ctx, 602, 324, 80, 28, 6, '#a8432f');
  if (alt.has('sign')) {
    circle(ctx, 642, 338, 11, '#ffd76e');
    circle(ctx, 649, 333, 9.5, '#a8432f');
  } else {
    ctx.fillStyle = '#ffd76e';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 13 : 5.5;
      const px = 642 + Math.cos(a) * r, py = 338 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  // A cat sitting on the street, tail up — missing in the altered panel.
  if (!alt.has('cat')) {
    const kx = 262, ky = 540;
    ellipse(ctx, kx + 2, ky + 16, 32, 6, 'rgba(255,183,94,0.22)');
    ellipse(ctx, kx, ky, 24, 17, '#e8a13c');
    ellipse(ctx, kx + 4, ky + 4, 15, 11, '#f2b25e');
    // Ginger tabby stripes so the cat reads against the dark street.
    ctx.strokeStyle = '#c97e2e';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    for (const off of [-14, -2, 10]) {
      ctx.beginPath();
      ctx.arc(kx + off, ky - 4, 11, Math.PI * 1.15, Math.PI * 1.75);
      ctx.stroke();
    }
    circle(ctx, kx + 18, ky - 18, 14, '#e8a13c');
    poly(ctx, [[kx + 8, ky - 28], [kx + 12, ky - 42], [kx + 18, ky - 29]], '#e8a13c');
    poly(ctx, [[kx + 20, ky - 30], [kx + 27, ky - 42], [kx + 30, ky - 27]], '#e8a13c');
    poly(ctx, [[kx + 11, ky - 30], [kx + 13, ky - 38], [kx + 16, ky - 30]], '#ff8fab');
    ellipse(ctx, kx + 24, ky - 12, 7, 5, '#e8e2f2');
    ctx.strokeStyle = '#e8a13c';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(kx - 20, ky + 6);
    ctx.quadraticCurveTo(kx - 44, ky - 6, kx - 38, ky - 34);
    ctx.stroke();
    circle(ctx, kx + 23, ky - 19, 2.6, '#ffd76e');
    ellipse(ctx, kx + 2, ky + 16, 30, 5, 'rgba(0,0,0,0.3)');
  }
  // Crates and a barrel on the right.
  rect(ctx, 726, 500, 52, 52, '#a5713f');
  line(ctx, 726, 500, 778, 552, '#8a5a2e', 5);
  line(ctx, 778, 500, 726, 552, '#8a5a2e', 5);
  ellipse(ctx, 700, 540, 20, 26, '#7a5638');
  rect(ctx, 680, 528, 40, 6, '#5e4128');
  rect(ctx, 680, 546, 40, 6, '#5e4128');
  // Bunting between stall posts.
  const bunt = rng(88);
  const buntColors = ['#ff6b6b', '#ffd76e', '#7ee0c3', '#a8c8ff', '#ff8fab'];
  for (let i = 0; i < 9; i++) {
    const x = 258 + i * 34;
    const y = 330 + Math.sin(i / 8 * Math.PI) * 16;
    poly(ctx, [[x, y], [x + 26, y + 3], [x + 13, y + 30]], buntColors[Math.floor(bunt() * buntColors.length)]);
  }
}

export const nightMarket = {
  id: 'market',
  title: 'Night Market',
  subtitle: 'Lanterns, noodles and one quiet cat',
  time: 165,
  draw: drawNightMarket,
  diffs: [
    { id: 'bulb', x: 196, y: 140, r: 48, label: 'A festoon bulb went out' },
    { id: 'apple', x: 190, y: 374, r: 46, label: 'The top apple is missing' },
    { id: 'lanternColor', x: 386, y: 362, r: 48, label: 'A lantern changed colour' },
    { id: 'lanternGone', x: 386, y: 416, r: 48, label: 'A lantern is missing' },
    { id: 'sign', x: 642, y: 338, r: 48, label: 'The sign star became a moon' },
    { id: 'cat', x: 262, y: 528, r: 52, label: 'The cat wandered off' },
  ],
};

// ---------------------------------------------------------------- Train Station
function drawTrainStation(ctx, alt) {
  skyGradient(ctx, [[0, '#a8d8f0'], [0.55, '#d8ecf7'], [1, '#fdf0d5']]);
  glow(ctx, 716, 78, 80, '#fff3b0', 0.7);
  circle(ctx, 716, 78, 34, '#ffe98a');
  // Puffy daylight clouds.
  const puff = (x, y, s) => {
    ellipse(ctx, x, y, 48 * s, 17 * s, 'rgba(255,255,255,0.95)');
    ellipse(ctx, x - 30 * s, y + 5 * s, 30 * s, 13 * s, 'rgba(255,255,255,0.95)');
    ellipse(ctx, x + 32 * s, y + 5 * s, 32 * s, 14 * s, 'rgba(255,255,255,0.95)');
    ellipse(ctx, x + 2 * s, y - 13 * s, 30 * s, 16 * s, 'rgba(255,255,255,0.95)');
  };
  puff(150, 84, 1.1);
  puff(430, 58, 0.85);
  puff(590, 130, 0.7);
  // Far mountains and pine forest line.
  poly(ctx, [[0, 300], [130, 176], [260, 300]], '#8fb3cc');
  poly(ctx, [[104, 202], [130, 176], [156, 202], [140, 214], [130, 204], [118, 214]], '#ffffff');
  poly(ctx, [[180, 300], [330, 150], [480, 300]], '#7ba3c4');
  poly(ctx, [[300, 182], [330, 150], [362, 182], [344, 196], [330, 184], [316, 196]], '#ffffff');
  poly(ctx, [[560, 300], [680, 190], [800, 300]], '#8fb3cc');
  rect(ctx, 0, 288, W, 60, '#5e9e6e');
  const pines = rng(4242);
  for (let i = 0; i < 26; i++) {
    const x = pines() * W, y = 318 + pines() * 26, s = 0.5 + pines() * 0.5;
    poly(ctx, [[x - 16 * s, y], [x + 16 * s, y], [x, y - 44 * s]], '#3f7d52');
  }

  // Station building with clock tower.
  rect(ctx, 84, 300, 300, 150, '#f2e3c8');
  poly(ctx, [[70, 302], [398, 302], [356, 256], [112, 256]], '#b84a52');
  rect(ctx, 196, 196, 76, 120, '#f7ecd4');
  poly(ctx, [[186, 198], [282, 198], [234, 146]], '#8c3a44');
  circle(ctx, 234, 140, 6, '#f2c14e');
  // Clock face: hands move in the altered panel.
  circle(ctx, 234, 240, 27, '#ffffff');
  ctx.strokeStyle = '#4a3560';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(234, 240, 27, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 234 + Math.cos(a) * 21, 240 + Math.sin(a) * 21, 234 + Math.cos(a) * 25, 240 + Math.sin(a) * 25, '#4a3560', 2.4);
  }
  if (alt.has('clock')) {
    line(ctx, 234, 240, 234, 222, '#2e2a44', 4.5);
    line(ctx, 234, 240, 250, 240, '#2e2a44', 3.5);
  } else {
    line(ctx, 234, 240, 224, 226, '#2e2a44', 4.5);
    line(ctx, 234, 240, 234, 218, '#2e2a44', 3.5);
  }
  circle(ctx, 234, 240, 3.5, '#d64550');
  // Windows and door; one window's curtains close.
  litWindow(ctx, 116, 330, 40, 54, '#bfe3f2', '#7a5a44');
  litWindow(ctx, 312, 330, 40, 54, '#bfe3f2', '#7a5a44');
  if (alt.has('curtain')) {
    rect(ctx, 116, 330, 40, 54, '#e88ca0');
    line(ctx, 136, 330, 136, 384, '#c96a84', 4);
  }
  roundRect(ctx, 212, 372, 46, 78, 8, '#6e4a2f');
  circle(ctx, 248, 412, 4, '#f2c14e');
  // Hanging station sign.
  line(ctx, 150, 302, 150, 322, '#4a3560', 3);
  line(ctx, 318, 302, 318, 322, '#4a3560', 3);
  roundRect(ctx, 138, 322, 192, 34, 8, '#2e5e4e');
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PINEWOOD', 234, 346);

  // Platform, benches, lamp posts.
  rect(ctx, 0, 450, W, 44, '#c9b8a3');
  rect(ctx, 0, 450, W, 8, '#e3d5bd');
  const bench = (x) => {
    rect(ctx, x, 424, 86, 9, '#8a5a36');
    rect(ctx, x, 404, 86, 8, '#a5713f');
    rect(ctx, x + 6, 433, 8, 20, '#4a4a5a');
    rect(ctx, x + 72, 433, 8, 20, '#4a4a5a');
  };
  bench(452);
  bench(120);
  const lampPost = (x, lit) => {
    rect(ctx, x - 3, 356, 6, 96, '#3a3f52');
    circle(ctx, x, 346, 13, lit ? '#ffe9a8' : '#cfd8e6');
    if (lit) glow(ctx, x, 346, 40, '#ffd76e', 0.5);
    poly(ctx, [[x - 16, 338], [x + 16, 338], [x, 322]], '#3a3f52');
  };
  lampPost(428, true);
  lampPost(660, !alt.has('lamp'));

  // Suitcases stacked by the bench; the top one changes colour.
  roundRect(ctx, 556, 414, 58, 40, 7, '#b84a52');
  rect(ctx, 556, 430, 58, 6, '#8c3a44');
  roundRect(ctx, 566, 380, 44, 36, 7, alt.has('suitcase') ? '#1f9e8f' : '#f2c14e');
  rect(ctx, 566, 394, 44, 6, 'rgba(0,0,0,0.18)');
  roundRect(ctx, 580, 368, 18, 14, 5, '#6e4a2f');

  // The train: locomotive and two carriages on the right.
  rect(ctx, 0, 494, W, 106, '#8a7a68');
  for (let x = 8; x < W; x += 44) rect(ctx, x, 528, 30, 9, '#6e5c4a');
  rect(ctx, 0, 520, W, 6, '#c9ccd6');
  rect(ctx, 0, 542, W, 6, '#c9ccd6');
  const carriage = (x, color, windows) => {
    roundRect(ctx, x, 428, 196, 86, 12, color);
    rect(ctx, x, 478, 196, 10, 'rgba(0,0,0,0.16)');
    roundRect(ctx, x - 4, 414, 204, 20, 9, '#4a4a5a');
    for (let i = 0; i < windows; i++) {
      roundRect(ctx, x + 16 + i * 44, 442, 32, 30, 6, '#dff2fb');
      rect(ctx, x + 16 + i * 44, 442, 32, 8, 'rgba(255,255,255,0.7)');
    }
    for (const wx of [x + 34, x + 162]) {
      circle(ctx, wx, 522, 17, '#33304e');
      circle(ctx, wx, 522, 7, '#8a8aa0');
    }
  };
  carriage(404, '#2e7d9e', 4);
  carriage(612, '#3593b5', 4);
  // A passenger waves from one window — gone in the altered panel.
  if (!alt.has('passenger')) {
    circle(ctx, 680, 456, 10, '#f2c49b');
    poly(ctx, [[668, 472], [692, 472], [688, 456], [672, 456]], '#d64550');
    line(ctx, 690, 460, 702, 446, '#f2c49b', 6);
    circle(ctx, 704, 444, 4.5, '#f2c49b');
  }
  // Steam puffs above the carriages; one puff is missing when altered.
  const steam = (x, y, r) => {
    circle(ctx, x, y, r, 'rgba(255,255,255,0.9)');
    circle(ctx, x + r * 0.8, y + r * 0.25, r * 0.7, 'rgba(255,255,255,0.8)');
    circle(ctx, x - r * 0.8, y + r * 0.3, r * 0.62, 'rgba(255,255,255,0.75)');
  };
  steam(470, 386, 20);
  if (!alt.has('steam')) steam(560, 362, 26);
  steam(668, 384, 18);

  // Signal post with two lights; the green becomes red.
  rect(ctx, 756, 372, 7, 122, '#3a3f52');
  roundRect(ctx, 740, 318, 40, 62, 8, '#2e2a44');
  circle(ctx, 760, 336, 10, alt.has('signal') ? '#ff5252' : '#51d88a');
  glow(ctx, 760, 336, 26, alt.has('signal') ? '#ff5252' : '#51d88a', 0.55);
  circle(ctx, 760, 362, 10, '#5a5a72');
  // Birds over the mountains; the flock loses one.
  const birds = [[520, 120], [566, 100], [612, 124], [556, 146]];
  birds.forEach(([bx, by], i) => {
    if (i === 2 && alt.has('bird')) return;
    ctx.strokeStyle = '#3a4a66';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(bx - 8, by, 8, Math.PI * 1.15, Math.PI * 1.95);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bx + 8, by, 8, Math.PI * 1.05, Math.PI * 1.85);
    ctx.stroke();
  });
}

export const trainStation = {
  id: 'station',
  title: 'Pinewood Station',
  subtitle: 'The 11:55 is running a little strange',
  time: 180,
  draw: drawTrainStation,
  diffs: [
    { id: 'clock', x: 234, y: 240, r: 48, label: 'The station clock shows a new time' },
    { id: 'curtain', x: 136, y: 357, r: 48, label: 'The curtains closed' },
    { id: 'lamp', x: 660, y: 346, r: 46, label: 'A platform lamp went out' },
    { id: 'suitcase', x: 588, y: 398, r: 48, label: 'The top suitcase changed colour' },
    { id: 'passenger', x: 684, y: 456, r: 46, label: 'The waving passenger is gone' },
    { id: 'steam', x: 560, y: 362, r: 52, label: 'A steam puff is missing' },
    { id: 'signal', x: 760, y: 336, r: 46, label: 'The signal turned red' },
    { id: 'bird', x: 612, y: 124, r: 44, label: 'A bird left the flock' },
  ],
};
