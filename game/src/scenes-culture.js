// scenes-culture.js — the Old Library and the Balloon Festival finale.

import { W, H, rng, skyGradient, circle, ellipse, rect, roundRect, poly, line, glow, cloud, hills, leafyTree, bird, flowerSprinkle } from './paint.js';

// ---------------------------------------------------------------- Old Library
function bookshelf(ctx, x, y, w, rows, seed, gapAt = null) {
  rect(ctx, x - 8, y - 10, w + 16, rows * 74 + 26, '#6e4a2f');
  rect(ctx, x - 8, y - 10, w + 16, 10, '#8a5f3c');
  const rand = rng(seed);
  const palette = ['#b84a52', '#2e7d9e', '#3f9263', '#f2c14e', '#7c4dff', '#e8734a', '#1f9e8f', '#8c5a7a'];
  for (let r = 0; r < rows; r++) {
    const shelfY = y + r * 74;
    rect(ctx, x - 4, shelfY + 56, w + 8, 9, '#8a5f3c');
    let bx = x + 4;
    let idx = 0;
    while (bx < x + w - 16) {
      const bw = 13 + rand() * 12;
      const bh = 40 + rand() * 14;
      const lean = rand() > 0.88 ? 0.16 : 0;
      if (!(gapAt && gapAt.row === r && gapAt.index === idx)) {
        ctx.save();
        ctx.translate(bx + bw / 2, shelfY + 56);
        ctx.rotate(lean);
        rect(ctx, -bw / 2, -bh, bw, bh, palette[Math.floor(rand() * palette.length)]);
        rect(ctx, -bw / 2 + 2, -bh + 7, bw - 4, 4, 'rgba(255,240,200,0.75)');
        rect(ctx, -bw / 2 + 2, -12, bw - 4, 4, 'rgba(255,240,200,0.55)');
        ctx.restore();
      } else {
        rand(); // keep the random stream identical on both panels
      }
      bx += bw + 2.5;
      idx++;
    }
  }
}

function drawOldLibrary(ctx, alt) {
  // Panelled wall and tall arched window with evening light.
  skyGradient(ctx, [[0, '#5a4632'], [1, '#3e2f22']]);
  for (let x = 0; x < W; x += 100) line(ctx, x, 0, x, 470, 'rgba(0,0,0,0.16)', 3);
  rect(ctx, 0, 470, W, 130, '#7a5a3c');
  for (let i = 0; i < 9; i++) line(ctx, i * 96 - 40, 600, i * 96 + 60, 470, 'rgba(0,0,0,0.2)', 4);
  ellipse(ctx, 400, 548, 300, 44, '#8c3a44');
  ellipse(ctx, 400, 548, 262, 36, '#a8434f');
  ellipse(ctx, 400, 548, 200, 26, '#8c3a44');

  // Arched window centre-back; the moon outside becomes a sun? No — a
  // curtain panel closes over half of it in the altered picture.
  const wx = 400, wy = 66;
  ctx.fillStyle = '#2c3e63';
  ctx.beginPath();
  ctx.moveTo(wx - 78, wy + 300);
  ctx.lineTo(wx - 78, wy + 80);
  ctx.arc(wx, wy + 80, 78, Math.PI, 0);
  ctx.lineTo(wx + 78, wy + 300);
  ctx.closePath();
  ctx.fill();
  const winGlow = ctx.createLinearGradient(0, wy, 0, wy + 300);
  winGlow.addColorStop(0, '#3a4a7d');
  winGlow.addColorStop(1, '#7a6a9e');
  ctx.fillStyle = winGlow;
  ctx.beginPath();
  ctx.moveTo(wx - 70, wy + 292);
  ctx.lineTo(wx - 70, wy + 80);
  ctx.arc(wx, wy + 80, 70, Math.PI, 0);
  ctx.lineTo(wx + 70, wy + 292);
  ctx.closePath();
  ctx.fill();
  const stars = rng(2026);
  for (let i = 0; i < 40; i++) circle(ctx, wx - 62 + stars() * 124, wy + 16 + stars() * 200, 1.7, '#ffffff');
  circle(ctx, wx + 34, wy + 66, 19, '#ffedb8');
  circle(ctx, wx + 27, wy + 60, 4, '#f2d894');
  poly(ctx, [[wx - 70, wy + 292], [wx - 30, wy + 238], [wx + 6, wy + 292]], '#2c3358');
  poly(ctx, [[wx + 2, wy + 292], [wx + 44, wy + 230], [wx + 70, wy + 292]], '#333a63');
  line(ctx, wx, wy + 8, wx, wy + 292, '#4a3626', 7);
  line(ctx, wx - 70, wy + 150, wx + 70, wy + 150, '#4a3626', 7);
  line(ctx, wx - 70, wy + 224, wx + 70, wy + 224, '#4a3626', 6);
  ctx.strokeStyle = '#4a3626';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(wx - 78, wy + 300);
  ctx.lineTo(wx - 78, wy + 80);
  ctx.arc(wx, wy + 80, 78, Math.PI, 0);
  ctx.lineTo(wx + 78, wy + 300);
  ctx.stroke();
  // Curtains; the right one sweeps shut when altered.
  const curtain = (x, wdt, flip) => {
    ctx.fillStyle = '#7a2e3e';
    ctx.beginPath();
    ctx.moveTo(x, wy - 6);
    ctx.quadraticCurveTo(x + flip * wdt, wy + 130, x + flip * (wdt - 16), wy + 268);
    ctx.quadraticCurveTo(x + flip * 12, wy + 300, x, wy + 306);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 4;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x + flip * i * 9, wy);
      ctx.quadraticCurveTo(x + flip * (wdt - i * 4), wy + 140, x + flip * (wdt - 16 - i * 6), wy + 272);
      ctx.stroke();
    }
  };
  curtain(wx - 86, 44, 1);
  curtain(wx + 86, alt.has('curtain') ? 84 : 44, -1);
  rect(ctx, wx - 96, wy - 14, 192, 9, '#c9922e');
  circle(ctx, wx - 100, wy - 10, 8, '#c9922e');
  circle(ctx, wx + 100, wy - 10, 8, '#c9922e');

  // Bookshelves either side; one book is missing from the left shelf.
  bookshelf(ctx, 28, 96, 196, 5, 111, alt.has('book') ? { row: 1, index: 4 } : null);
  bookshelf(ctx, 576, 96, 196, 5, 222);
  // Rolling ladder against the right shelf; a rung vanishes.
  ctx.strokeStyle = '#a5713f';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(596, 486);
  ctx.lineTo(648, 130);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(648, 486);
  ctx.lineTo(700, 130);
  ctx.stroke();
  for (let i = 0; i < 7; i++) {
    if (i === 3 && alt.has('rung')) continue;
    const t = i / 6;
    line(ctx, 596 + 52 * t + 4, 470 - 330 * t, 648 + 52 * t - 4, 470 - 330 * t, '#c08a4e', 6);
  }

  // Reading table with lamp, open book, teapot and spectacles.
  rect(ctx, 258, 440, 284, 18, '#6e4a2f');
  rect(ctx, 276, 458, 16, 66, '#5a3d27');
  rect(ctx, 508, 458, 16, 66, '#5a3d27');
  ellipse(ctx, 400, 442, 130, 10, 'rgba(255,214,140,0.25)');
  // Banker's lamp: brass stem, green shade that turns red when altered.
  ellipse(ctx, 316, 440, 26, 7, '#8a6a2e');
  line(ctx, 316, 440, 316, 384, '#c9922e', 7);
  ctx.fillStyle = alt.has('lampShade') ? '#b84a52' : '#2e7d5b';
  ctx.beginPath();
  ctx.ellipse(316, 378, 42, 24, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  glow(ctx, 316, 392, 66, '#ffd76e', 0.5);
  ellipse(ctx, 316, 384, 34, 9, '#ffe9a8');
  // Open book.
  poly(ctx, [[372, 442], [416, 430], [416, 404], [372, 416]], '#fdf6e3');
  poly(ctx, [[416, 430], [460, 442], [460, 416], [416, 404]], '#f7ecd4');
  line(ctx, 416, 404, 416, 430, '#d8cbb2', 3);
  ctx.strokeStyle = 'rgba(90,70,50,0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    line(ctx, 380, 418 + i * 6, 408, 410 + i * 6, 'rgba(90,70,50,0.6)', 2);
    line(ctx, 424, 410 + i * 6, 452, 418 + i * 6, 'rgba(90,70,50,0.6)', 2);
  }
  // Teapot and cup; steam curls vanish when altered.
  ellipse(ctx, 500, 424, 26, 19, '#4a7d9e');
  circle(ctx, 500, 404, 6, '#35617e');
  poly(ctx, [[522, 418], [544, 406], [546, 416], [524, 428]], '#4a7d9e');
  ctx.strokeStyle = '#35617e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(476, 422, 13, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  if (!alt.has('steam')) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    for (const sx of [492, 508]) {
      ctx.beginPath();
      ctx.moveTo(sx, 394);
      ctx.bezierCurveTo(sx - 8, 380, sx + 8, 370, sx, 354);
      ctx.stroke();
    }
  }
  // Stack of books on the floor; the top book changes colour.
  const stack = [[150, 540, '#2e7d9e'], [156, 514, '#b84a52'], [150, 488, alt.has('stackBook') ? '#f2c14e' : '#3f9263']];
  for (const [bx, by, c] of stack) {
    roundRect(ctx, bx, by, 92, 26, 4, c);
    rect(ctx, bx + 8, by + 4, 76, 18, '#fdf6e3');
    rect(ctx, bx, by, 14, 26, c);
  }
  // Globe on a stand, right of the table.
  const gx = 612, gy = 452;
  poly(ctx, [[gx - 26, 540], [gx + 26, 540], [gx + 8, 492], [gx - 8, 492]], '#6e4a2f');
  circle(ctx, gx, gy, 44, '#7ec8e3');
  ctx.save();
  ctx.beginPath();
  ctx.arc(gx, gy, 44, 0, Math.PI * 2);
  ctx.clip();
  ellipse(ctx, gx - 18, gy - 14, 22, 14, '#57b57e', 0.5);
  ellipse(ctx, gx + 20, gy + 8, 18, 12, '#3f9e5f', -0.4);
  ellipse(ctx, gx - 4, gy + 26, 14, 8, '#57b57e', 0.2);
  if (alt.has('globe')) ellipse(ctx, gx + 6, gy - 30, 16, 10, '#f2c14e', 0.3);
  ctx.restore();
  ctx.strokeStyle = '#c9922e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(gx, gy, 50, 44, 0.42, 0, Math.PI * 2);
  ctx.stroke();

  // Cat asleep on the rug — missing in the altered panel.
  if (!alt.has('cat')) {
    const kx = 300, ky = 556;
    ellipse(ctx, kx, ky, 46, 19, '#e8a13c');
    ellipse(ctx, kx - 6, ky - 4, 38, 15, '#f2b25e');
    circle(ctx, kx + 38, ky - 8, 16, '#f2b25e');
    poly(ctx, [[kx + 28, ky - 20], [kx + 32, ky - 34], [kx + 40, ky - 21]], '#e8a13c');
    poly(ctx, [[kx + 42, ky - 21], [kx + 50, ky - 32], [kx + 52, ky - 17]], '#e8a13c');
    ctx.strokeStyle = '#c97e2e';
    ctx.lineWidth = 4;
    for (const off of [-24, -6, 12]) {
      ctx.beginPath();
      ctx.arc(kx + off, ky - 6, 12, Math.PI * 1.15, Math.PI * 1.8);
      ctx.stroke();
    }
    ctx.strokeStyle = '#e8a13c';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(kx - 42, ky + 6);
    ctx.quadraticCurveTo(kx - 70, ky + 2, kx - 64, ky - 16);
    ctx.stroke();
    line(ctx, kx + 34, ky - 8, kx + 42, ky - 8, '#7a4a1e', 2.6);
  }
  // Wall sconces.
  for (const sx of [262, 538]) {
    line(ctx, sx, 190, sx, 160, '#c9922e', 6);
    poly(ctx, [[sx - 17, 162], [sx + 17, 162], [sx + 10, 138], [sx - 10, 138]], '#f7e3b8');
    glow(ctx, sx, 156, 42, '#ffd76e', 0.5);
  }
}

export const oldLibrary = {
  id: 'library',
  title: 'The Old Library',
  subtitle: 'One book is out of place. Several, actually',
  time: 195,
  draw: drawOldLibrary,
  diffs: [
    { id: 'curtain', x: 452, y: 220, r: 58, label: 'The curtain swept shut' },
    { id: 'book', x: 96, y: 196, r: 48, label: 'A book is missing from the shelf' },
    { id: 'rung', x: 648, y: 305, r: 48, label: 'A ladder rung is missing' },
    { id: 'lampShade', x: 316, y: 372, r: 52, label: 'The lamp shade turned red' },
    { id: 'steam', x: 500, y: 376, r: 46, label: 'The teapot steam is gone' },
    { id: 'stackBook', x: 196, y: 500, r: 52, label: 'The top book changed colour' },
    { id: 'globe', x: 618, y: 424, r: 52, label: 'A new continent appeared on the globe' },
    { id: 'cat', x: 300, y: 550, r: 58, label: 'The cat left the rug' },
  ],
};

// ---------------------------------------------------------------- Balloon Festival
function balloon(ctx, x, y, s, stripes, basketColor = '#8a5a36') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Envelope with vertical stripes clipped to the balloon shape.
  ctx.beginPath();
  ctx.moveTo(0, 58);
  ctx.bezierCurveTo(-52, 30, -56, -28, -34, -56);
  ctx.bezierCurveTo(-16, -78, 16, -78, 34, -56);
  ctx.bezierCurveTo(56, -28, 52, 30, 0, 58);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  const n = stripes.length;
  for (let i = 0; i < n; i++) {
    rect(ctx, -56 + (112 / n) * i, -82, 112 / n + 1, 146, stripes[i]);
  }
  ellipse(ctx, -18, -34, 16, 30, 'rgba(255,255,255,0.35)', 0.4);
  ctx.restore();
  ctx.strokeStyle = 'rgba(60,40,60,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Ropes and basket.
  line(ctx, -16, 44, -13, 78, '#5e4128', 2.4);
  line(ctx, 16, 44, 13, 78, '#5e4128', 2.4);
  line(ctx, 0, 56, 0, 78, '#5e4128', 2.4);
  poly(ctx, [[-17, 78], [17, 78], [13, 104], [-13, 104]], basketColor);
  line(ctx, -16, 88, 16, 88, 'rgba(0,0,0,0.22)', 3);
  line(ctx, -14, 97, 14, 97, 'rgba(0,0,0,0.22)', 3);
  ctx.restore();
}

function drawBalloonFestival(ctx, alt) {
  skyGradient(ctx, [[0, '#7ec8f2'], [0.55, '#b8e4f7'], [1, '#fdf0d5']]);
  glow(ctx, 96, 84, 92, '#fff3b0', 0.8);
  circle(ctx, 96, 84, 38, '#ffe98a');
  cloud(ctx, 300, 80, 1.1, 'rgba(255,255,255,0.95)');
  cloud(ctx, 620, 64, 0.9, 'rgba(255,255,255,0.9)');
  cloud(ctx, 500, 168, 0.7, 'rgba(255,255,255,0.8)');
  cloud(ctx, 150, 196, 0.65, 'rgba(255,255,255,0.75)');
  bird(ctx, 430, 120, 0.9, '#3a5a7a');
  bird(ctx, 486, 96, 0.75, '#3a5a7a');
  if (!alt.has('bird')) bird(ctx, 540, 132, 0.8, '#3a5a7a');

  // The fleet. One balloon changes its stripes, one is missing entirely.
  balloon(ctx, 196, 252, 1.25, alt.has('stripes')
    ? ['#1f9e8f', '#fdf6e3', '#1f9e8f', '#fdf6e3', '#1f9e8f']
    : ['#d64550', '#fdf6e3', '#d64550', '#fdf6e3', '#d64550']);
  balloon(ctx, 420, 196, 1.0, ['#f2c14e', '#e8734a', '#f2c14e', '#e8734a', '#f2c14e']);
  if (!alt.has('balloonGone')) balloon(ctx, 612, 262, 1.1, ['#7c4dff', '#c39bff', '#7c4dff', '#c39bff', '#7c4dff']);
  balloon(ctx, 726, 140, 0.72, ['#1f9e8f', '#7ee0c3', '#1f9e8f', '#7ee0c3', '#1f9e8f']);
  balloon(ctx, 86, 356, 0.66, ['#ff8fab', '#fdf6e3', '#ff8fab', '#fdf6e3', '#ff8fab']);
  balloon(ctx, 330, 352, 0.58, ['#4cc9f0', '#fdf6e3', '#4cc9f0', '#fdf6e3', '#4cc9f0']);
  // A tiny pilot waves from the big balloon's basket.
  circle(ctx, 196, 356, 9, '#f2c49b');
  poly(ctx, [[186, 372], [206, 372], [202, 358], [190, 358]], '#2e7d9e');
  if (!alt.has('wave')) {
    line(ctx, 204, 362, 218, 346, '#f2c49b', 6);
    circle(ctx, 220, 344, 4.5, '#f2c49b');
  }

  // Rolling meadow, river bend, trees and festival tents.
  hills(ctx, 452, 30, '#8fce7a', 55);
  hills(ctx, 500, 24, '#6fb85e', 56);
  ctx.strokeStyle = '#7ec8e3';
  ctx.lineWidth = 30;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-20, 566);
  ctx.bezierCurveTo(220, 520, 420, 592, 640, 548);
  ctx.bezierCurveTo(730, 530, 790, 546, 820, 540);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(60, 556);
  ctx.bezierCurveTo(260, 522, 430, 578, 610, 542);
  ctx.stroke();
  leafyTree(ctx, 96, 512, 0.95, '#3f9e5f', '#2e7d4f', '#ff8fab');
  leafyTree(ctx, 716, 506, 1.05, '#35b57a', '#2e8f52', '#ffd76e');
  leafyTree(ctx, 640, 478, 0.7, '#57b57e', '#3f9e5f', null);
  flowerSprinkle(ctx, 777, 80, 486, 596, ['#ffffff', '#ffd76e', '#ff8fab']);

  // Striped festival tents; one's flag changes colour.
  const tent = (x, y, s, a, b) => {
    for (let i = 0; i < 6; i++) {
      poly(ctx, [[x + (i - 3) * 22 * s, y], [x + (i - 2) * 22 * s, y], [x, y - 84 * s]], i % 2 ? a : b);
    }
    poly(ctx, [[x - 16 * s, y], [x + 16 * s, y], [x, y - 44 * s]], '#4a3560');
    line(ctx, x, y - 84 * s, x, y - 112 * s, '#6e4a2f', 4);
  };
  tent(250, 522, 1, '#d64550', '#fdf6e3');
  poly(ctx, [[250, 410], [282, 418], [250, 428]], alt.has('tentFlag') ? '#1f9e8f' : '#f2c14e');
  tent(478, 532, 0.82, '#2e7d9e', '#fdf6e3');
  poly(ctx, [[478, 440], [504, 447], [478, 455]], '#d64550');

  // Picnic blanket with a cake; the cherry on top vanishes.
  poly(ctx, [[540, 566], [648, 566], [668, 596], [520, 596]], '#fdf6e3');
  for (let i = 0; i < 4; i++) poly(ctx, [[540 + i * 27, 566], [554 + i * 27, 566], [562 + i * 27, 596], [534 + i * 27, 596]], 'rgba(214,69,80,0.55)');
  rect(ctx, 578, 538, 44, 22, '#fdf0f5');
  rect(ctx, 578, 538, 44, 8, '#ff8fab');
  rect(ctx, 586, 520, 28, 18, '#fdf0f5');
  rect(ctx, 586, 520, 28, 7, '#ff8fab');
  if (!alt.has('cherry')) {
    circle(ctx, 600, 514, 7, '#d64550');
    ctx.strokeStyle = '#2e7d4f';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.quadraticCurveTo(604, 504, 612, 500);
    ctx.stroke();
  }
  // A dog watching the balloons; its spot pattern changes.
  const dx = 168, dy = 552;
  ellipse(ctx, dx, dy, 34, 20, '#f2e3c8');
  circle(ctx, dx + 32, dy - 18, 17, '#f2e3c8');
  ellipse(ctx, dx + 24, dy - 26, 8, 14, '#b84a52', 0.4);
  circle(ctx, dx + 38, dy - 20, 3, '#2e2a44');
  ellipse(ctx, dx + 47, dy - 12, 7, 5, '#e8d3ae');
  circle(ctx, dx + 52, dy - 14, 3.4, '#2e2a44');
  ellipse(ctx, dx - 8, dy - 6, 13, 9, alt.has('dogSpot') ? '#4cc9f0' : '#b84a52', 0.3);
  for (const lx of [-22, -8, 16, 28]) rect(ctx, dx + lx - 4, dy + 12, 9, 22, '#e8d3ae');
  ctx.strokeStyle = '#f2e3c8';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(dx - 32, dy - 6);
  ctx.quadraticCurveTo(dx - 52, dy - 22, dx - 46, dy - 40);
  ctx.stroke();
  rect(ctx, dx + 20, dy - 8, 22, 8, '#1f9e8f');
  // Kite on a string, high right; missing when altered.
  if (!alt.has('kite')) {
    const kx = 556, ky = 110;
    poly(ctx, [[kx, ky - 34], [kx + 24, ky], [kx, ky + 42], [kx - 24, ky]], '#ff8c42');
    poly(ctx, [[kx, ky - 34], [kx + 24, ky], [kx, ky]], '#ffd76e');
    line(ctx, kx, ky - 34, kx, ky + 42, 'rgba(90,50,20,0.5)', 2);
    line(ctx, kx - 24, ky, kx + 24, ky, 'rgba(90,50,20,0.5)', 2);
    ctx.strokeStyle = 'rgba(70,60,80,0.6)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(kx, ky + 42);
    ctx.quadraticCurveTo(kx - 30, ky + 110, kx - 66, ky + 168);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const t = 0.25 + i * 0.2;
      const px = kx - 66 * t * t - 8 * t;
      const py = ky + 42 + 126 * t;
      poly(ctx, [[px - 8, py], [px + 8, py], [px, py + 12]], i % 2 ? '#ff6b9d' : '#4cc9f0');
    }
  }
}

export const balloonFestival = {
  id: 'balloons',
  title: 'Balloon Festival',
  subtitle: 'The grand finale over the meadow',
  time: 210,
  draw: drawBalloonFestival,
  diffs: [
    { id: 'stripes', x: 196, y: 236, r: 66, label: 'The big balloon changed its stripes' },
    { id: 'balloonGone', x: 612, y: 246, r: 62, label: 'A purple balloon drifted away' },
    { id: 'wave', x: 210, y: 352, r: 46, label: 'The pilot stopped waving' },
    { id: 'bird', x: 540, y: 132, r: 44, label: 'A bird left the sky' },
    { id: 'tentFlag', x: 264, y: 418, r: 44, label: 'The tent flag changed colour' },
    { id: 'cherry', x: 600, y: 514, r: 44, label: 'The cherry on the cake is gone' },
    { id: 'dogSpot', x: 160, y: 546, r: 50, label: 'The dog spot changed colour' },
    { id: 'kite', x: 556, y: 112, r: 52, label: 'The kite is missing' },
  ],
};
