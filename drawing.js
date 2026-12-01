'use strict';
/* ---------- Drawing helpers ---------- */
function face(c, x, y, r, sleep) {
  if (photo) {
    c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip();
    const s = Math.max(2 * r / photo.width, 1 * r / photo.height), w = photo.width * s, h = photo.height * s;
    c.drawImage(photo, x - w / 2, y - h / 2, w, h); c.restore();
    c.lineWidth = 3; c.strokeStyle = '#222'; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); return;
  }
  c.fillStyle = '#222'; c.beginPath(); c.arc(x, y - r * 0.12, r * 1.06, Math.PI, 0); c.fill();
  c.fillStyle = '#f6c59a'; c.strokeStyle = '#222'; c.lineWidth = 3;
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#222'; c.beginPath(); c.arc(x, y - r * 0.35, r * 1.0, Math.PI * 1.05, Math.PI * 1.95); c.lineTo(x + r, y - r * 0.3); c.lineTo(x - r, y - r * 0.3); c.fill();
  c.lineWidth = 2.5; c.beginPath();
  if (sleep) { c.arc(x - r * .35, y - r * .05, r * .14, 0, Math.PI); c.moveTo(x + r * .56, y - r * .05); c.arc(x + r * .35, y - r * .05, r * .14, 0, Math.PI); c.stroke(); }
  else { c.fillStyle = '#222'; c.arc(x - r * .35, y, r * .1, 0, 7); c.moveTo(x + r * .45, y); c.arc(x + r * .35, y, r * .1, 0, 7); c.fill(); }
  c.beginPath(); c.arc(x, y + r * .25, r * .3, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
}
function mosquito(c, x, y, S, dir, ph) {
  c.save(); c.translate(x, y); c.scale(dir < 0 ? 1 : -1, 1); const u = S / 50;
  c.scale(u, u);
  c.strokeStyle = '#222'; c.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-4 + i * 6, 4); c.lineTo(-8 + i * 8, 20 + (i % 2) * 3); c.lineTo(-14 + i * 8, 24); c.stroke(); }
  const fl = Math.sin(ph * 60);
  c.fillStyle = 'rgba(255,255,255,.85)';
  c.save(); c.translate(2, -4); c.rotate(-0.5 - fl * 0.5); c.beginPath(); c.ellipse(10, -8, 18, 6, 0, 0, 7); c.fill(); c.stroke(); c.restore();
  c.save(); c.translate(2, -4); c.rotate(-0.1 + fl * 0.4); c.beginPath(); c.ellipse(8, -6, 16, 5, 0, 0, 7); c.fill(); c.stroke(); c.restore();
  c.fillStyle = '#d92b2b'; c.beginPath(); c.ellipse(11, 1, 18, 7, 0.1, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#3a3a3a'; c.beginPath(); c.ellipse(-6, 0, 10, 6.5, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#3a3a3a'; c.beginPath(); c.arc(-18, -2, 6, 0, 7); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-23, 0); c.lineTo(-38, 8); c.lineWidth = 2.2; c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(-20, -4, 2, 0, 7); c.fill();
  c.restore();
}
function drawKidBody(c, x, y, s) {
  c.lineWidth = 3; c.strokeStyle = '#222';
  c.fillStyle = '#4aa3ff'; c.beginPath(); c.roundRect(x - 34 * s, y + 38 * s, 77 * s, 70 * s, 1 * s); c.fill(); c.stroke();
  c.fillStyle = '#f6c59a'; c.beginPath(); c.arc(x - 38 * s, y + 70 * s, 9 * s, 0, 7); c.fill(); c.stroke();
  c.beginPath(); c.arc(x + 52 * s, y + 52 * s, 9 * s, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#555'; c.beginPath(); c.roundRect(x + 52 * s, y + 38 * s, 44 * s, 12 * s, 3 * s); c.fill(); c.stroke();
}
function menuArt() {
  const m = $('mk').getContext('2d'); m.clearRect(0, 0, 240, 190);
  drawKidBody(m, 90, 28, 1); face(m, 90, 52, 40, false);
  mosquito(m, 195, 40, 48, -1, 0.3);
}

function P(dx, dy) { return [L.bx + (dx - 110) * L.s, L.by + (dy - 1270) * L.s]; }
function path(pts) { cx.beginPath(); pts.forEach((p, i) => { const q = P(p[0], p[1]); i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1]); }); }
function poly(pts, fill) { path(pts); cx.closePath(); cx.fillStyle = fill; cx.fill(); cx.stroke(); }
function line(pts) { path(pts); cx.stroke(); }
function drawScene() {
  const sc = L.s, o = L.o;
  cx.clearRect(0, 0, W, H); cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H);
  cx.save(); if (G.state === 'play' && G.shake > 0) { const k = G.shake * 40; cx.translate((Math.random() - .5) * k, (Math.random() - .5) * k); }
  cx.lineJoin = 'round'; cx.lineCap = 'round'; cx.strokeStyle = '#111'; cx.lineWidth = Math.max(3, 6 * sc);
  poly([[125, 1610], [172, 1595], [174, 1705], [130, 1715]], '#111');
  poly([[695, 1740], [740, 1735], [742, 1810], [700, 1808]], '#111');
  poly([[835, 1650], [872, 1645], [874, 1745], [838, 1750]], '#111');
  poly([[115, 1385], [385, 1275], [395, 1370], [125, 1480]], '#fff');
  poly([[165, 1445], [360, 1355], [368, 1425], [172, 1505]], '#555');
  poly([[235, 1585], [420, 1470], [890, 1548], [745, 1655]], '#b0b0b0');
  poly([[235, 1585], [745, 1655], [745, 1790], [235, 1705]], '#9c9c9c');
  poly([[745, 1655], [890, 1548], [892, 1650], [745, 1790]], '#8a8a8a');
  const f = P(320, 1450); face(cx, f[0], f[1], 72 * sc, true);
  poly([[235, 1560], [470, 1440], [525, 1490], [345, 1610]], '#33504f');
  poly([[235, 1560], [345, 1610], [340, 1715], [235, 1695]], '#2b4342');
  cx.lineWidth = Math.max(2.5, 5 * sc);
  line([[392, 1508], [452, 1582], [470, 1535]]);
  line([[400, 1505], [540, 1548]]);
  line([[395, 1512], [700, 1598], [770, 1602]]);
  line([[700, 1598], [765, 1634]]);
  G.shots.forEach(s => {
    const a = s.life / 0.18; cx.lineCap = 'butt';
    [[18, 0.25, '255,140,0'], [9, 0.6, '255,170,30'], [3, 1, '255,245,190']].forEach(l => {
      cx.strokeStyle = 'rgba(' + l[2] + ',' + l[1] * a + ')'; cx.lineWidth = l[0] * Math.max(.7, sc * 1.2);
      cx.beginPath(); cx.moveTo(s.x0, s.y0); cx.lineTo(s.x1, s.y1); cx.stroke();
    });
  });
  if (G.flash > 0) { cx.fillStyle = 'rgba(255,196,0,.95)'; cx.beginPath(); cx.arc(o[0], o[1], 20 * Math.max(.7, sc * 1.4), 0, 7); cx.fill(); }
  if (G.m) mosquito(cx, G.m.x, G.m.y, G.m.S, G.m.dir, G.m.t);
  G.fx.forEach(p => {
    if (p.ring) { cx.strokeStyle = 'rgba(214,40,40,' + p.life * 4 + ')'; cx.lineWidth = 4; cx.beginPath(); cx.arc(p.x, p.y, 10 + (0.25 - p.life) * 220, 0, 7); cx.stroke(); return; }
    cx.fillStyle = 'rgba(200,30,30,' + Math.min(1, p.life * 3) + ')'; cx.beginPath(); cx.arc(p.x, p.y, 3.5, 0, 7); cx.fill();
  });
  if (G.aim) {
    const d = aimDir(), len = H * 2, r = 14 + 14 * Math.max(0, 1 - G.aimT / 0.7), rx = o[0] + d[0] * H * 0.11, ry = o[1] + d[1] * H * 0.11;
    cx.strokeStyle = '#111'; cx.lineWidth = 3; cx.lineCap = 'butt'; cx.setLineDash([14, 12]);
    cx.beginPath(); cx.moveTo(o[0], o[1]); cx.lineTo(o[0] + d[0] * len, o[1] + d[1] * len); cx.stroke(); cx.setLineDash([]);
    cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(rx, ry, r, 0, 7); cx.fill(); cx.stroke();
  }
  cx.restore();
  if (G.bite > 0) { cx.fillStyle = 'rgba(214,40,40,' + G.bite * 0.5 + ')'; cx.fillRect(0, 0, W, H); }
}

