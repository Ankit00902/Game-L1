'use strict';
const $ = id => document.getElementById(id);
const cv = $('g'), cx = cv.getContext('2d');
let W = 0, H = 0, L = {};
let photo = null;
let best = 0;
try { best = +localStorage.getItem('hm_best') || 0; } catch (e) {}

/* ---------- Game ---------- */
const G = { state: 'menu', kills: 0, lives: 3, dir: -1, m: null, wait: 0.5, aim: null, aimT: 0, cool: 0, shots: [], fx: [], flash: 0, bite: 0, shake: 0, t: 0 };

function layout() {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
  const sc = Math.min(Math.min(W * 0.86, 600) / 790, (H * 0.5) / 540), bw = 790 * sc;
  L = { s: sc, bx: (W - bw) / 2, by: 0, S: Math.max(50, Math.min(100, W * 0.09)) };
  L.by = H * 0.86 - 540 * sc; L.top = L.by; L.o = P(470, 1535);
}

function show(id, v) { $(id).hidden = !v; }
function setHud() {
  $('kills').textContent = G.kills; $('best').textContent = 'Best ' + best;
  $('lives').textContent = '♥'.repeat(G.lives) + '♡'.repeat(3 - G.lives);
}
function startGame() {
  A.init(); A.loadAll(); A.stopBuzz();
  Object.assign(G, { state: 'play', kills: 0, lives: 3, dir: -1, m: null, wait: 0.5, aim: null, shots: [], fx: [], flash: 0, bite: 0, shake: 0 });
  show('menu', 0); show('over', 0); show('pause', 0); show('hud', 1); setHud();
}
function toMenu() { A.stopBuzz(); G.state = 'menu'; G.m = null; G.aim = null; ['hud', 'pause', 'over'].forEach(i => show(i, 0)); show('menu', 1); }
function pause() {
  if (G.state !== 'play') return;
  G.state = 'pause'; G.aim = null; show('pause', 1); if (A.ctx) A.ctx.suspend();
}
function resume() {
  if (G.state !== 'pause') return;
  G.state = 'play'; show('pause', 0); if (A.ctx) A.ctx.resume();
}
function gameOver() {
  A.stopBuzz(); G.state = 'over'; G.m = null; G.aim = null;
  $('final').textContent = 'Total Kills: ' + G.kills; show('over', 1);
}

function spawn() {
  const S = L.S, lo = 100, hi = L.top - 110;
  G.m = { dir: G.dir, x: G.dir < 0 ? W + S : -S, y: 0, base: lo + Math.random() * Math.max(30, hi - lo), t: Math.random() * 6, sp: Math.max(200, W * 0.26), S };
  G.dir *= -1; A.startBuzz();
}
function aimDir() {
  const o = L.o, dx = G.aim.x - o[0], dy = Math.min(G.aim.y - o[1], -20), n = Math.hypot(dx, dy);
  const a = Math.sin(G.t * 37) * 0.015 + Math.sin(G.t * 23) * 0.01, c = Math.cos(a), s = Math.sin(a), ux = dx / n, uy = dy / n;
  return [ux * c - uy * s, ux * s + uy * c];
}

function fire() {
  if (!G.aim || G.cool > 0) { G.aim = null; return; }
  const o = L.o, d = aimDir(); G.aim = null; G.cool = 0.25;
  A.gun(); G.flash = 0.12; G.shake = 0.15;
  G.shots.push({ x0: o[0], y0: o[1], x1: o[0] + d[0] * H * 2, y1: o[1] + d[1] * H * 2, life: 0.18 });
  const m = G.m;
  if (!m) return;
  const vx = m.x - o[0], vy = m.y - o[1], t = vx * d[0] + vy * d[1], perp = Math.abs(vx * d[1] - vy * d[0]);
  if (t > 0 && perp < m.S * 0.6) {
    A.hit(); A.stopBuzz(); G.kills++; G.shake = 0.3;
    if (G.kills > best) { best = G.kills; try { localStorage.setItem('hm_best', best); } catch (e) {} }
    setHud(); G.m = null; G.wait = 0.9;
    G.fx.push({ x: m.x, y: m.y, vx: 0, vy: 0, life: 0.25, ring: 1 });
    for (let i = 0; i < 14; i++) { const r = Math.random() * 6.28, v = 80 + Math.random() * 160; G.fx.push({ x: m.x, y: m.y, vx: Math.cos(r) * v, vy: Math.sin(r) * v, life: 0.45 }); }
  }
}

function update(dt) {
  G.t += dt; G.cool = Math.max(0, G.cool - dt); G.flash = Math.max(0, G.flash - dt); G.shake = Math.max(0, G.shake - dt); G.bite = Math.max(0, G.bite - dt);
  if (G.aim) G.aimT += dt;
  G.shots.forEach(s => s.life -= dt); G.shots = G.shots.filter(s => s.life > 0);
  G.fx.forEach(f => { f.life -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 300 * dt; }); G.fx = G.fx.filter(f => f.life > 0);
  const m = G.m;
  if (!m) { if (A.loading) return; G.wait -= dt; if (G.wait <= 0) spawn(); return; }
  m.t += dt; m.x += m.dir * m.sp * dt;
  m.y = m.base + Math.sin(m.t * 2.3) * 26 + Math.sin(m.t * 5.3) * 7;
  A.moveBuzz(m.x, m.t, (m.dir < 0) === (m.x > W / 2));
  if ((m.dir < 0 && m.x < -m.S * 1.2) || (m.dir > 0 && m.x > W + m.S * 1.2)) {
    A.stopBuzz(); G.m = null; G.wait = 0.9; G.lives--; G.bite = 0.35; setHud();
    if (G.lives <= 0) gameOver();
  }
}

let last = 0;
function loop(ts) {
  const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
  if (G.state === 'play') update(dt);
  if (G.state !== 'menu') drawScene();
  requestAnimationFrame(loop);
}

/* ---------- Input ---------- */
function pt(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
cv.addEventListener('pointerdown', e => { if (G.state !== 'play') return; e.preventDefault(); cv.setPointerCapture(e.pointerId); G.aim = pt(e); G.aimT = 0; });
cv.addEventListener('pointermove', e => { if (G.aim && G.state === 'play') G.aim = pt(e); });
cv.addEventListener('pointerup', e => { if (G.aim && G.state === 'play') { G.aim = pt(e); fire(); } });
cv.addEventListener('pointercancel', () => { G.aim = null; });
cv.addEventListener('contextmenu', e => e.preventDefault());

$('play').onclick = startGame;
$('restart').onclick = startGame;
$('pz').onclick = pause;
$('resume').onclick = resume;
$('cl').onclick = toMenu;
$('snd').onclick = () => { A.setOn(!A.on); $('snd').textContent = 'Sound: ' + (A.on ? 'On' : 'Off'); };
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
addEventListener('resize', layout);
addEventListener('keydown', e => { if (e.key === 'Escape') (G.state === 'play' ? pause : resume)(); });

layout(); menuArt();
preload().then(() => { show('loading', 0); show('menu', 1); });
requestAnimationFrame(loop);
