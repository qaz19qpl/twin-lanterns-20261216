// main.js — Twin Lanterns game logic: screens, timer, scoring, markers,
// hints, keyboard play and saved progress. Scenes live in scenes-*.js,
// painting helpers in paint.js, sounds in audio.js.

import { W, H } from './paint.js';
import { lighthouseCove, coralReef } from './scenes-harbor.js';
import { nightMarket, trainStation } from './scenes-town.js';
import { glasshouse, snowVillage } from './scenes-nature.js';
import { oldLibrary, balloonFestival } from './scenes-culture.js';
import { setMuted, isMuted, playFind, playMiss, playHint, playClick, playWin, playLose, playTick } from './audio.js';

const LEVELS = [lighthouseCove, nightMarket, coralReef, glasshouse, trainStation, snowVillage, oldLibrary, balloonFestival];
const MISS_TIME_PENALTY = 5;      // seconds lost per wrong tap
const MISS_SCORE_PENALTY = 25;
const HINT_COST = 150;
const HINTS_PER_SCENE = 3;
const COMBO_WINDOW_MS = 6000;

const $ = (id) => document.getElementById(id);
const els = {
  map: $('screen-map'), play: $('screen-play'), grid: $('level-grid'),
  mapStars: $('map-total-stars'), mapScore: $('map-total-score'), mapMute: $('map-mute'),
  levelName: $('hud-level-name'), levelSub: $('hud-level-sub'),
  counter: $('hud-counter'), counterFound: $('counter-found'),
  counterTotal: $('counter-total'), counterLeft: $('counter-left'),
  score: $('hud-score-value'), hintBtn: $('btn-hint'),
  timerText: $('timer-text'), timerBar: $('timer-bar'), combo: $('combo-text'),
  dots: $('progress-dots'), message: $('message'), mistakes: $('mistake-count'),
  overlay: $('overlay'), overlayTitle: $('overlay-title'),
  overlayStars: $('overlay-stars'), overlayText: $('overlay-text'),
  overlayStats: $('overlay-stats'), overlayPrimary: $('overlay-primary'),
  overlaySecondary: $('overlay-secondary'), overlayMap: $('overlay-map'),
};
const canvases = [$('canvas-left'), $('canvas-right')];
const contexts = canvases.map((c) => c.getContext('2d'));

// ------------------------------------------------------------------ progress
const SAVE_KEY = 'twin-lanterns-progress-v1';
function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* storage unavailable: play without saving */ }
  return { unlocked: 1, stars: {}, best: {}, muted: false };
}
const progress = loadProgress();
function saveProgress() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch { /* ignore */ }
}
setMuted(Boolean(progress.muted));

// ------------------------------------------------------------------ state
let levelIndex = 0;
let scene = null;
let panelImages = [null, null];   // offscreen renders of original / changed
let found = new Set();
let score = 0;
let mistakes = 0;
let hintsLeft = HINTS_PER_SCENE;
let hintsUsed = 0;
let combo = 0;
let lastFindAt = 0;
let timeLeft = 0;
let playing = false;
let paused = false;
let lastTickSecond = -1;
let effects = [];                 // {kind:'ring'|'x'|'sparkle', x, y, born, panel}
let hintMark = null;              // {diff, until}
let reticle = { panel: 0, x: W / 2, y: H / 2, visible: false };
let rafId = 0;
let lastFrameAt = 0;
let frozenForShot = false;        // screenshot mode: timer held still

// ------------------------------------------------------------------ helpers
function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function setMessage(text, kind = '') {
  els.message.textContent = text;
  els.message.className = `message ${kind}`;
}

function renderSceneToCanvas(level, altered) {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  level.draw(ctx, altered ? new Set(level.diffs.map((d) => d.id)) : new Set());
  return c;
}

// ------------------------------------------------------------------ level map
function starRow(count) {
  let html = '';
  for (let i = 0; i < 3; i++) html += i < count ? '★' : '<span class="dim">★</span>';
  return html;
}

function buildLevelMap() {
  els.grid.innerHTML = '';
  let totalStars = 0;
  let totalBest = 0;
  LEVELS.forEach((level, i) => {
    const stars = progress.stars[level.id] || 0;
    const best = progress.best[level.id] || 0;
    totalStars += stars;
    totalBest += best;
    const locked = i >= progress.unlocked;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'level-card';
    card.disabled = locked;
    card.setAttribute('role', 'listitem');
    const thumb = document.createElement('canvas');
    thumb.width = 400; thumb.height = 300;
    thumb.className = 'level-thumb';
    const tctx = thumb.getContext('2d');
    tctx.drawImage(renderSceneToCanvas(level, false), 0, 0, 400, 300);
    card.appendChild(thumb);
    const meta = document.createElement('div');
    meta.className = 'level-meta';
    meta.innerHTML = `
      <div class="level-num">Scene ${i + 1} · ${level.diffs.length} differences · ${formatTime(level.time)}</div>
      <div class="level-name">${level.title}</div>
      <div class="level-sub">${level.subtitle}</div>
      <div class="level-row">
        <span class="level-stars">${locked ? '<span class="level-lock">🔒 Locked</span>' : starRow(stars)}</span>
        <span class="level-best">${best ? `Best ${best.toLocaleString()}` : ''}</span>
      </div>`;
    card.appendChild(meta);
    card.addEventListener('click', () => { playClick(); startLevel(i); });
    els.grid.appendChild(card);
  });
  els.mapStars.textContent = `★ ${totalStars} / ${LEVELS.length * 3}`;
  els.mapScore.textContent = `Best total ${totalBest.toLocaleString()}`;
  updateMuteButtons();
}

function showMap() {
  playing = false;
  cancelAnimationFrame(rafId);
  els.play.classList.add('hidden');
  els.map.classList.remove('hidden');
  buildLevelMap();
}

// ------------------------------------------------------------------ play
function startLevel(index) {
  levelIndex = index;
  scene = LEVELS[index];
  panelImages = [renderSceneToCanvas(scene, false), renderSceneToCanvas(scene, true)];
  found = new Set();
  score = 0;
  mistakes = 0;
  hintsLeft = HINTS_PER_SCENE;
  hintsUsed = 0;
  combo = 0;
  lastFindAt = 0;
  timeLeft = scene.time;
  lastTickSecond = -1;
  effects = [];
  hintMark = null;
  reticle = { panel: 0, x: W / 2, y: H / 2, visible: false };
  paused = false;
  playing = true;
  els.map.classList.add('hidden');
  els.play.classList.remove('hidden');
  els.overlay.classList.add('hidden');
  els.levelName.textContent = scene.title;
  els.levelSub.textContent = scene.subtitle;
  els.dots.innerHTML = scene.diffs.map(() => '<span class="dot"></span>').join('');
  setMessage(`Find all ${scene.diffs.length} changes before the lanterns dim.`);
  updateHud();
  lastFrameAt = performance.now();
  cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(frame);
}

function updateHud() {
  els.counterFound.textContent = found.size;
  els.counterTotal.textContent = scene.diffs.length;
  els.counterLeft.textContent = scene.diffs.length - found.size;
  els.score.textContent = score.toLocaleString();
  els.mistakes.textContent = mistakes;
  els.hintBtn.textContent = `Hint ×${hintsLeft}`;
  els.hintBtn.disabled = hintsLeft <= 0 || !playing;
  els.timerText.textContent = formatTime(timeLeft);
  const frac = Math.max(0, timeLeft / scene.time);
  els.timerBar.style.width = `${frac * 100}%`;
  els.timerBar.className = frac < 0.18 ? 'low' : frac < 0.45 ? 'mid' : '';
  els.timerText.className = timeLeft <= 15 ? 'low' : '';
  els.combo.textContent = combo >= 2 ? `Combo ×${combo} 🔥` : '';
  [...els.dots.children].forEach((dot, i) => {
    dot.classList.toggle('found', i < found.size);
  });
}

function frame(now) {
  if (!playing) return;
  const dt = Math.min(0.1, (now - lastFrameAt) / 1000);
  lastFrameAt = now;
  if (!paused && !frozenForShot) {
    timeLeft -= dt;
    const whole = Math.ceil(timeLeft);
    if (whole !== lastTickSecond) {
      lastTickSecond = whole;
      if (whole <= 10 && whole > 0) playTick();
      updateHud();
    }
    if (timeLeft <= 0) {
      timeLeft = 0;
      updateHud();
      endLevel(false);
    }
  }
  drawPanels(now);
  rafId = requestAnimationFrame(frame);
}

// Draw both pictures plus markers, hint ring, effects and keyboard reticle.
function drawPanels(now) {
  for (let panel = 0; panel < 2; panel++) {
    const ctx = contexts[panel];
    ctx.drawImage(panelImages[panel], 0, 0);
    // Found markers: gold ring with a check badge, mirrored on both panels.
    for (const diff of scene.diffs) {
      if (!found.has(diff.id)) continue;
      drawFoundMarker(ctx, diff, now);
    }
    // Hint ring pulses around one unfound difference.
    if (hintMark && now < hintMark.until) {
      const d = hintMark.diff;
      const pulse = 1 + Math.sin(now / 160) * 0.16;
      ctx.save();
      ctx.strokeStyle = '#ffd76e';
      ctx.lineWidth = 5;
      ctx.setLineDash([12, 9]);
      ctx.lineDashOffset = -now / 28;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r * 0.95 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    // Transient effects: expanding ring on find, red X on miss, sparkles.
    effects = effects.filter((e) => now - e.born < 900);
    for (const e of effects) {
      if (e.panel !== panel && e.kind !== 'ring') continue;
      const t = (now - e.born) / 900;
      if (e.kind === 'ring') {
        ctx.save();
        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = '#8df0b8';
        ctx.lineWidth = 6 - t * 3;
        ctx.beginPath();
        ctx.arc(e.x, e.y, 18 + t * 74, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'x') {
        ctx.save();
        ctx.globalAlpha = 1 - t * t;
        ctx.strokeStyle = '#ff5252';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        const s = 17;
        ctx.beginPath();
        ctx.moveTo(e.x - s, e.y - s); ctx.lineTo(e.x + s, e.y + s);
        ctx.moveTo(e.x + s, e.y - s); ctx.lineTo(e.x - s, e.y + s);
        ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'sparkle') {
        ctx.save();
        ctx.globalAlpha = 1 - t;
        ctx.fillStyle = '#ffd76e';
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + e.seed;
          const dist = 14 + t * 52;
          const px = e.x + Math.cos(a) * dist;
          const py = e.y + Math.sin(a) * dist - t * 16;
          ctx.beginPath();
          ctx.arc(px, py, 4.5 - t * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
    // Keyboard reticle.
    if (reticle.visible && reticle.panel === panel) {
      ctx.save();
      ctx.strokeStyle = '#ffd76e';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(reticle.x, reticle.y, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(reticle.x - 36, reticle.y); ctx.lineTo(reticle.x - 14, reticle.y);
      ctx.moveTo(reticle.x + 14, reticle.y); ctx.lineTo(reticle.x + 36, reticle.y);
      ctx.moveTo(reticle.x, reticle.y - 36); ctx.lineTo(reticle.x, reticle.y - 14);
      ctx.moveTo(reticle.x, reticle.y + 14); ctx.lineTo(reticle.x, reticle.y + 36);
      ctx.stroke();
      ctx.restore();
    }
    if (paused) {
      ctx.fillStyle = 'rgba(16,13,40,0.55)';
      ctx.fillRect(0, 0, W, H);
    }
  }
}

function drawFoundMarker(ctx, diff, now) {
  const r = Math.max(30, diff.r * 0.82);
  ctx.save();
  ctx.strokeStyle = 'rgba(20,60,35,0.85)';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#51d88a';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.stroke();
  // Check badge at the ring's top-right.
  const bx = diff.x + r * 0.72;
  const by = diff.y - r * 0.72;
  ctx.fillStyle = '#51d88a';
  ctx.beginPath();
  ctx.arc(bx, by, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 7, by);
  ctx.lineTo(bx - 2, by + 6);
  ctx.lineTo(bx + 8, by - 6);
  ctx.stroke();
  ctx.restore();
  void now;
}

// ------------------------------------------------------------------ guessing
function guess(panel, x, y) {
  if (!playing || paused) return;
  const now = performance.now();
  // Nearest unfound difference within its radius wins.
  let best = null;
  let bestDist = Infinity;
  for (const diff of scene.diffs) {
    if (found.has(diff.id)) continue;
    const d = Math.hypot(x - diff.x, y - diff.y);
    if (d <= diff.r && d < bestDist) { best = diff; bestDist = d; }
  }
  if (best) {
    found.add(best.id);
    combo = now - lastFindAt <= COMBO_WINDOW_MS ? combo + 1 : 1;
    lastFindAt = now;
    const points = 100 + (combo - 1) * 40;
    score += points;
    if (hintMark && hintMark.diff.id === best.id) hintMark = null;
    effects.push({ kind: 'ring', x: best.x, y: best.y, born: now, panel });
    effects.push({ kind: 'sparkle', x: best.x, y: best.y, born: now, panel, seed: best.x % 3 });
    playFind(combo);
    els.counter.classList.remove('pop');
    void els.counter.offsetWidth;
    els.counter.classList.add('pop');
    const left = scene.diffs.length - found.size;
    setMessage(left > 0
      ? `Found it — ${best.label}. +${points} · ${left} to go!`
      : `Found it — ${best.label}. That was the last one!`, 'good');
    updateHud();
    if (left === 0) endLevel(true);
  } else {
    mistakes += 1;
    combo = 0;
    score = Math.max(0, score - MISS_SCORE_PENALTY);
    timeLeft = Math.max(0, timeLeft - MISS_TIME_PENALTY);
    effects.push({ kind: 'x', x, y, born: now, panel });
    playMiss();
    const card = canvases[panel].closest('.panel-card');
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
    setMessage(`Not there — that costs ${MISS_TIME_PENALTY} seconds. Look again…`, 'bad');
    updateHud();
    if (timeLeft <= 0) endLevel(false);
  }
}

function useHint() {
  if (!playing || paused || hintsLeft <= 0) return;
  const remaining = scene.diffs.filter((d) => !found.has(d.id));
  if (!remaining.length) return;
  hintsLeft -= 1;
  hintsUsed += 1;
  score = Math.max(0, score - HINT_COST);
  const diff = remaining[Math.floor(Math.random() * remaining.length)];
  hintMark = { diff, until: performance.now() + 2600 };
  playHint();
  setMessage(`The lanterns glow near one change… (−${HINT_COST} pts)`);
  updateHud();
}

// ------------------------------------------------------------------ end of level
function endLevel(won) {
  if (!playing) return;
  playing = false;
  const timeBonus = won ? Math.ceil(timeLeft) * 10 : 0;
  if (won) score += timeBonus;
  let stars = 0;
  if (won) {
    stars = mistakes <= 2 && hintsUsed === 0 ? 3 : mistakes <= 6 ? 2 : 1;
    progress.stars[scene.id] = Math.max(progress.stars[scene.id] || 0, stars);
    progress.best[scene.id] = Math.max(progress.best[scene.id] || 0, score);
    progress.unlocked = Math.max(progress.unlocked, Math.min(LEVELS.length, levelIndex + 2));
    saveProgress();
    playWin();
  } else {
    playLose();
  }
  const isLast = levelIndex >= LEVELS.length - 1;
  els.overlayTitle.textContent = won
    ? (isLast ? '🏮 Festival champion!' : 'Scene complete!')
    : 'The lanterns dimmed…';
  els.overlayStars.innerHTML = won ? starRow(stars) : '<span class="dim">★★★</span>';
  els.overlayText.textContent = won
    ? (isLast
      ? `Every scene solved — ${scene.title} was the finale. The meadow applauds you.`
      : `You found all ${scene.diffs.length} changes in ${scene.title}.`)
    : `Time ran out in ${scene.title} with ${scene.diffs.length - found.size} change${scene.diffs.length - found.size === 1 ? '' : 's'} still hiding. The pictures will wait for you.`;
  els.overlayStats.innerHTML = `
    <div class="stat"><b>${score.toLocaleString()}</b><span>Score</span></div>
    <div class="stat"><b>${found.size}/${scene.diffs.length}</b><span>Found</span></div>
    <div class="stat"><b>${won ? formatTime(timeLeft) : '0:00'}</b><span>Time left</span></div>
    <div class="stat"><b>${mistakes}</b><span>Mistakes</span></div>`;
  els.overlayPrimary.textContent = won ? (isLast ? 'Back to scenes' : 'Next scene →') : 'Try again';
  els.overlayPrimary.onclick = () => {
    playClick();
    if (won && !isLast) startLevel(levelIndex + 1);
    else if (won) showMap();
    else startLevel(levelIndex);
  };
  els.overlaySecondary.textContent = 'Replay scene';
  els.overlaySecondary.onclick = () => { playClick(); startLevel(levelIndex); };
  els.overlayMap.onclick = () => { playClick(); showMap(); };
  // Reveal every difference on a loss so the player learns the scene.
  if (!won) {
    for (const d of scene.diffs) found.add(d.id);
    updateHud();
    drawPanels(performance.now());
  }
  setTimeout(() => els.overlay.classList.remove('hidden'), won ? 650 : 900);
}

// ------------------------------------------------------------------ input
canvases.forEach((canvas, panel) => {
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * W;
    const y = ((event.clientY - rect.top) / rect.height) * H;
    reticle = { panel, x, y, visible: false };
    guess(panel, x, y);
  });
});

document.addEventListener('keydown', (event) => {
  if (els.play.classList.contains('hidden')) return;
  const step = event.shiftKey ? 42 : 18;
  const move = (dx, dy) => {
    reticle.visible = true;
    reticle.x = Math.min(W - 8, Math.max(8, reticle.x + dx));
    reticle.y = Math.min(H - 8, Math.max(8, reticle.y + dy));
    event.preventDefault();
  };
  switch (event.key) {
    case 'ArrowLeft': case 'a': move(-step, 0); break;
    case 'ArrowRight': case 'd': move(step, 0); break;
    case 'ArrowUp': case 'w': move(0, -step); break;
    case 'ArrowDown': case 's': move(0, step); break;
    case 'Tab':
      reticle.panel = 1 - reticle.panel;
      reticle.visible = true;
      canvases[reticle.panel].focus();
      event.preventDefault();
      break;
    case 'Enter': case ' ':
      if (reticle.visible) { guess(reticle.panel, reticle.x, reticle.y); event.preventDefault(); }
      break;
    case 'h': case 'H': useHint(); break;
    case 'p': case 'P': case 'Escape': togglePause(); break;
    case 'm': case 'M': toggleMute(); break;
    default: break;
  }
});

function togglePause() {
  if (!playing && !paused) return;
  if (!els.overlay.classList.contains('hidden') && !paused) return;
  paused = !paused;
  $('btn-pause').textContent = paused ? 'Resume' : 'Pause';
  if (paused) {
    els.overlayTitle.textContent = 'Paused';
    els.overlayStars.innerHTML = '🏮';
    els.overlayText.textContent = 'The lanterns hold their breath. Your clock is stopped.';
    els.overlayStats.innerHTML = '';
    els.overlayPrimary.textContent = 'Keep hunting';
    els.overlayPrimary.onclick = () => { playClick(); togglePause(); };
    els.overlaySecondary.textContent = 'Restart scene';
    els.overlaySecondary.onclick = () => { playClick(); paused = false; $('btn-pause').textContent = 'Pause'; startLevel(levelIndex); };
    els.overlayMap.onclick = () => { playClick(); paused = false; $('btn-pause').textContent = 'Pause'; showMap(); };
    els.overlay.classList.remove('hidden');
  } else {
    els.overlay.classList.add('hidden');
    lastFrameAt = performance.now();
  }
}

function updateMuteButtons() {
  const label = `Sound: ${isMuted() ? 'off' : 'on'}`;
  els.mapMute.textContent = label;
  $('btn-mute').textContent = label;
}

function toggleMute() {
  setMuted(!isMuted());
  progress.muted = isMuted();
  saveProgress();
  updateMuteButtons();
  if (!isMuted()) playClick();
}

$('btn-back').addEventListener('click', () => { playClick(); showMap(); });
els.hintBtn.addEventListener('click', useHint);
$('btn-pause').addEventListener('click', () => { playClick(); togglePause(); });
$('btn-mute').addEventListener('click', toggleMute);
els.mapMute.addEventListener('click', toggleMute);

// ------------------------------------------------------------------ screenshot staging
// ?shot=cover|market|library|map|win stages a deterministic mid-game state
// so the maker can photograph the real game (used for screenshots/).
function stageShot(name) {
  frozenForShot = true;
  if (name === 'map') {
    progress.unlocked = LEVELS.length;
    LEVELS.forEach((level, i) => {
      progress.stars[level.id] = [3, 3, 2, 3, 2, 0, 0, 0][i];
      progress.best[level.id] = [1840, 1720, 1510, 1690, 1380, 0, 0, 0][i];
    });
    showMap();
    return;
  }
  const setups = {
    cover: { level: 0, foundIds: ['moon', 'stripe', 'window'], score: 340, timeLeft: 96, combo: 3, mistakes: 1 },
    market: { level: 1, foundIds: ['lanternColor', 'sign', 'cat'], score: 460, timeLeft: 118, combo: 2, mistakes: 0, hintId: 'apple' },
    library: { level: 6, foundIds: ['curtain', 'lampShade', 'cat', 'book'], score: 720, timeLeft: 132, combo: 4, mistakes: 2 },
    win: { level: 7, foundIds: 'all', score: 2140, timeLeft: 74, combo: 5, mistakes: 1 },
  };
  const setup = setups[name] || setups.cover;
  startLevel(setup.level);
  found = new Set(setup.foundIds === 'all' ? scene.diffs.map((d) => d.id) : setup.foundIds);
  score = setup.score;
  timeLeft = setup.timeLeft;
  combo = setup.combo;
  mistakes = setup.mistakes;
  if (setup.hintId) {
    hintMark = { diff: scene.diffs.find((d) => d.id === setup.hintId), until: performance.now() + 60000 };
    hintsLeft = 2;
  }
  const lastLabels = {
    cover: 'The cottage window went dark',
    library: 'A book is missing from the shelf',
    win: 'The big balloon changed its stripes',
  };
  setMessage(name === 'market'
    ? 'The lanterns glow near one change… (−150 pts)'
    : `Found it — ${lastLabels[name] || ''}. ${scene.diffs.length - found.size} to go!`, 'good');
  updateHud();
  drawPanels(performance.now());
  if (name === 'win') {
    els.overlayTitle.textContent = '🏮 Festival champion!';
    els.overlayStars.innerHTML = starRow(3);
    els.overlayText.textContent = `Every scene solved — ${scene.title} was the finale. The meadow applauds you.`;
    els.overlayStats.innerHTML = `
      <div class="stat"><b>2,880</b><span>Score</span></div>
      <div class="stat"><b>${scene.diffs.length}/${scene.diffs.length}</b><span>Found</span></div>
      <div class="stat"><b>1:14</b><span>Time left</span></div>
      <div class="stat"><b>1</b><span>Mistakes</span></div>`;
    els.overlayPrimary.textContent = 'Back to scenes';
    els.overlay.classList.remove('hidden');
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
else showMap();
