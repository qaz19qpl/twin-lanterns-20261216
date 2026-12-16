// paint.js — shared canvas painting helpers for every scene in Twin Lanterns.
// All decoration is seeded, so the left and right panels of a scene are
// pixel-identical except for the deliberate differences.

export const W = 800; // logical panel width
export const H = 600; // logical panel height

// Deterministic pseudo-random generator (mulberry32). Same seed, same art.
export function rng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

export function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

export function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// A soft radial glow, used for lamps, lanterns and lit windows.
export function glow(ctx, x, y, r, color, alpha = 0.55) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Scattered stars in the top band of the panel.
export function starField(ctx, seed, count, maxY, color = '#ffffff') {
  const rand = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * W;
    const y = rand() * maxY;
    const r = 0.8 + rand() * 1.7;
    ctx.save();
    ctx.globalAlpha = 0.35 + rand() * 0.65;
    circle(ctx, x, y, r, color);
    ctx.restore();
  }
}

// A puffy cartoon cloud built from overlapping ellipses.
export function cloud(ctx, x, y, scale, color) {
  ellipse(ctx, x, y, 46 * scale, 17 * scale, color);
  ellipse(ctx, x - 30 * scale, y + 5 * scale, 30 * scale, 13 * scale, color);
  ellipse(ctx, x + 32 * scale, y + 5 * scale, 32 * scale, 14 * scale, color);
  ellipse(ctx, x + 4 * scale, y - 12 * scale, 30 * scale, 16 * scale, color);
}

// Rolling hill silhouette along the bottom of the panel.
export function hills(ctx, baseY, amp, color, seed) {
  const rand = rng(seed);
  const pts = [];
  for (let x = 0; x <= W; x += 80) pts.push([x, baseY + (rand() - 0.5) * amp]);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i];
    const [px, py] = pts[i - 1];
    ctx.quadraticCurveTo(px + 40, py, x, y);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
}

// A leafy round tree with a tapered trunk and fruit dots.
export function leafyTree(ctx, x, y, scale, leaf, dark, fruit) {
  poly(ctx, [[x - 7 * scale, y], [x + 7 * scale, y], [x + 3 * scale, y - 62 * scale], [x - 3 * scale, y - 62 * scale]], '#6b4632');
  circle(ctx, x, y - 92 * scale, 42 * scale, leaf);
  circle(ctx, x - 34 * scale, y - 70 * scale, 30 * scale, leaf);
  circle(ctx, x + 34 * scale, y - 70 * scale, 30 * scale, dark);
  circle(ctx, x - 12 * scale, y - 112 * scale, 28 * scale, dark);
  if (fruit) {
    const rand = rng(Math.round(x * 7 + y));
    for (let i = 0; i < 9; i++) {
      const a = rand() * Math.PI * 2;
      const d = rand() * 38 * scale;
      circle(ctx, x + Math.cos(a) * d, y - 88 * scale + Math.sin(a) * d * 0.8, 4.5 * scale, fruit);
    }
  }
}

// A pine tree: three stacked triangles with a snow option.
export function pineTree(ctx, x, y, scale, color, snow = false) {
  rect(ctx, x - 4 * scale, y - 16 * scale, 8 * scale, 16 * scale, '#5a3d2b');
  for (let i = 0; i < 3; i++) {
    const wHalf = (34 - i * 8) * scale;
    const topY = y - (96 - i * 26) * scale;
    const botY = y - (34 + i * 24) * scale;
    poly(ctx, [[x - wHalf, botY], [x + wHalf, botY], [x, topY]], color);
    if (snow) {
      poly(ctx, [[x - wHalf * 0.45, botY - (botY - topY) * 0.42], [x + wHalf * 0.45, botY - (botY - topY) * 0.42], [x, topY]], 'rgba(255,255,255,0.85)');
    }
  }
}

// A hanging paper lantern with ribs and a tassel.
export function paperLantern(ctx, x, y, r, color, rib) {
  glow(ctx, x, y, r * 2.6, color, 0.35);
  ellipse(ctx, x, y, r, r * 0.82, color);
  ctx.strokeStyle = rib;
  ctx.lineWidth = 1.6;
  for (const f of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r + 2, r * 0.82, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rect(ctx, x - r * 0.32, y - r * 0.92, r * 0.64, 5, '#8a5a2b');
  rect(ctx, x - r * 0.32, y + r * 0.82, r * 0.64, 5, '#8a5a2b');
  line(ctx, x, y + r * 0.9, x, y + r * 1.35, '#d9a441', 2.5);
}

// A small bird silhouette: two arcs for wings.
export function bird(ctx, x, y, scale, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 9 * scale, y, 9 * scale, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 9 * scale, y, 9 * scale, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

// A window with frame, cross bars and warm glass.
export function litWindow(ctx, x, y, w, h, glass, frame) {
  rect(ctx, x - 3, y - 3, w + 6, h + 6, frame);
  rect(ctx, x, y, w, h, glass);
  line(ctx, x + w / 2, y, x + w / 2, y + h, frame, 3);
  line(ctx, x, y + h / 2, x + w, y + h / 2, frame, 3);
}

// A row of tiny flowers sprinkled on grass, seeded.
export function flowerSprinkle(ctx, seed, count, yMin, yMax, colors) {
  const rand = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = 12 + rand() * (W - 24);
    const y = yMin + rand() * (yMax - yMin);
    const c = colors[Math.floor(rand() * colors.length)];
    circle(ctx, x, y, 3.2, c);
    circle(ctx, x, y, 1.3, '#fff7d6');
  }
}

// Water surface with seeded sparkle dashes.
export function waterSparkle(ctx, seed, yMin, yMax, color, count = 70) {
  const rand = rng(seed);
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const x = rand() * W;
    const y = yMin + rand() * (yMax - yMin);
    const len = 8 + rand() * 26;
    ctx.save();
    ctx.globalAlpha = 0.25 + rand() * 0.55;
    ctx.lineWidth = 2 + rand() * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
    ctx.restore();
  }
}
