/* =====================================================================
   TIGHTROPE — WORLDS, WALKER, EFFECTS, HUD & SOUND. Rules and physics live in 88_rope.js.
   Seen from behind the walker: the rope runs away to the far platform, the drop opens up below.
   Five worlds: canyon at sunrise, city rooftops, a circus big top, a waterfall gorge, starry snowy peaks.
   ===================================================================== */
const TR_D0 = 7;   // metres from the camera to the walker
// the walker seen from behind: feet at (0,0), height h. o = { step, bend, arms:[[ex,ey,wx,wy],[…]] (torso units from the shoulder centre), flail, glow, wind, t }
function ropeFigure(g, h, o = {}){
  const u = h / 10, ph = (o.step || 0) * Math.PI, fr = Math.sin(ph), t = o.t ?? sceneT, wind = o.wind || 0;
  const hipY = -4.75 * u - Math.abs(Math.cos(ph)) * 0.12 * u;
  g.lineCap = 'round'; g.lineJoin = 'round';
  const legs = [[-1, fr], [1, -fr]].sort((a, b) => a[1] - b[1]);
  for (const [sd, f] of legs) {
    const fy = -Math.max(0, f) * 0.35 * u, fx = sd * 0.1 * u, hx = sd * 0.32 * u, kx = sd * 0.42 * u, ky = hipY * 0.5 - Math.max(0, f) * 0.3 * u + 0.05 * u;
    g.strokeStyle = 'rgba(10,8,30,0.55)'; g.lineWidth = u * 0.95; g.beginPath(); g.moveTo(hx, hipY); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke();
    g.strokeStyle = '#2d3266'; g.lineWidth = u * 0.72; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = u * 0.18; g.beginPath(); g.moveTo(hx - u * 0.15, hipY); g.lineTo(kx - u * 0.15, ky); g.stroke();
    g.fillStyle = '#ff5a8a'; g.beginPath(); g.ellipse(fx, fy - u * 0.05, u * 0.3 * (f > 0 ? 0.85 : 1), u * 0.2, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(10,8,30,0.5)'; g.lineWidth = u * 0.08; g.stroke();
  }
  g.save(); g.translate(0, hipY); g.rotate(o.bend || 0);
  // scarf streaming in the wind (behind the body)
  const sw = clamp(wind, -1.5, 1.5), tail = (x, k) => x + Math.sin(t * 9 + k * 2) * u * 0.25 * (0.4 + Math.abs(sw));
  g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(-0.3 * u, -3.35 * u);
  g.bezierCurveTo(tail(sw * 1.2 * u - u * 0.6, 1), -3.2 * u, tail(sw * 2.4 * u - u * 0.4, 2), -2.6 * u, tail(sw * 3.2 * u, 3), -2.5 * u + Math.sin(t * 7) * u * 0.2);
  g.bezierCurveTo(tail(sw * 2.4 * u, 2), -2.25 * u, tail(sw * 1.2 * u, 1), -2.9 * u, 0.3 * u, -3.1 * u); g.closePath(); g.fill(); g.strokeStyle = 'rgba(120,70,0,0.5)'; g.lineWidth = u * 0.06; g.stroke();
  // torso: striped leotard
  const torso = () => { g.beginPath(); g.moveTo(-0.62 * u, 0.15 * u); g.quadraticCurveTo(-0.8 * u, -1.6 * u, -0.95 * u, -3.0 * u); g.quadraticCurveTo(0, -3.55 * u, 0.95 * u, -3.0 * u); g.quadraticCurveTo(0.8 * u, -1.6 * u, 0.62 * u, 0.15 * u); g.quadraticCurveTo(0, 0.35 * u, -0.62 * u, 0.15 * u); g.closePath(); };
  torso(); g.save(); g.clip();
  for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#fff4ea' : '#e8384f'; g.fillRect(-1.2 * u, -3.6 * u + k * 0.48 * u, 2.4 * u, 0.48 * u); }
  g.fillStyle = pGrad(g, -u, 0, u, 0, [[0, 'rgba(0,0,0,0.35)'], [0.45, 'rgba(0,0,0,0)'], [0.7, 'rgba(255,255,255,0.12)'], [1, 'rgba(0,0,0,0.3)']]); g.fillRect(-1.2 * u, -3.6 * u, 2.4 * u, 4 * u);
  g.restore(); torso(); g.strokeStyle = 'rgba(10,8,30,0.6)'; g.lineWidth = u * 0.1; g.stroke();
  g.fillStyle = '#ffd23f'; g.fillRect(-0.66 * u, -0.25 * u, 1.32 * u, 0.22 * u);
  // arms (from the player's own arm positions)
  const T = 3.2 * u, shY = -3.05 * u, hands = [];
  for (const sd of [-1, 1]) {
    const sx = sd * 0.88 * u; let ex, ey, wx, wy;
    if (o.flail) { const a = t * 13 * sd + (sd < 0 ? 0 : Math.PI), b = a + 0.9 * sd; ex = sx + Math.cos(a) * T * 0.45; ey = shY + Math.sin(a) * T * 0.45; wx = ex + Math.cos(b) * T * 0.42; wy = ey + Math.sin(b) * T * 0.42; }
    else { const A = Array.isArray(o.arms) ? o.arms[sd < 0 ? 0 : 1] : [sd * 0.75, 0.15, sd * 1.25, 0.2]; ex = A[0] * T; ey = shY + A[1] * T; wx = A[2] * T; wy = shY + A[3] * T;
      const L1 = Math.hypot(ex - sx, ey - shY), L2 = Math.hypot(wx - ex, wy - ey), m1 = T * 0.42, m2 = T * 0.4;   // keep the arm a sensible length
      if (L1 > 1e-3) { ex = sx + (ex - sx) / L1 * Math.min(L1, m1 * 1.15); ey = shY + (ey - shY) / L1 * Math.min(L1, m1 * 1.15); } if (L2 > 1e-3) { const k = Math.min(L2, m2 * 1.15) / L2; wx = ex + (wx - ex) * k; wy = ey + (wy - ey) * k; } }
    g.strokeStyle = 'rgba(10,8,30,0.55)'; g.lineWidth = u * 0.7; g.beginPath(); g.moveTo(sx, shY); g.lineTo(ex, ey); g.lineTo(wx, wy); g.stroke();
    g.strokeStyle = '#e8384f'; g.lineWidth = u * 0.52; g.beginPath(); g.moveTo(sx, shY); g.lineTo(ex, ey); g.stroke();
    g.strokeStyle = '#f2c29a'; g.lineWidth = u * 0.42; g.beginPath(); g.moveTo(ex, ey); g.lineTo(wx, wy); g.stroke();
    g.fillStyle = '#f2c29a'; g.beginPath(); g.arc(wx, wy, u * 0.27, 0, TAU); g.fill();
    hands.push([wx, wy]);
  }
  if (o.glow > 0.05) { g.globalCompositeOperation = 'lighter'; for (const [x, y] of hands) rStamp(rGlowSpr('120,230,255'), x, y, u * 3.2, o.glow * 0.8); g.globalCompositeOperation = 'source-over'; }
  // head from behind: hair, ears, beret
  g.fillStyle = '#f2c29a'; g.fillRect(-0.25 * u, -3.75 * u, 0.5 * u, 0.5 * u);
  for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 0.8 * u, -4.35 * u, 0.17 * u, 0.26 * u, 0, 0, TAU); g.fill(); }
  g.fillStyle = pRad(g, 0.25 * u, -4.7 * u, 0.1 * u, 0, -4.35 * u, 0.9 * u, [[0, '#7a4a2a'], [1, '#3a1f10']]); g.beginPath(); g.arc(0, -4.4 * u, 0.82 * u, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(255,220,180,0.25)'; g.lineWidth = u * 0.06; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * 0.18 * u, -5.1 * u); g.quadraticCurveTo(k * 0.3 * u, -4.4 * u, k * 0.22 * u, -3.7 * u); g.stroke(); }
  g.fillStyle = '#3a1f10'; g.beginPath(); g.arc(0, -3.75 * u, 0.32 * u, 0, TAU); g.fill();
  g.fillStyle = '#c8203a'; g.beginPath(); g.ellipse(0.12 * u, -5.12 * u, 0.85 * u, 0.3 * u, 0.15, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.ellipse(-0.1 * u, -5.25 * u, 0.4 * u, 0.1 * u, 0.15, 0, TAU); g.fill();
  g.fillStyle = '#c8203a'; g.beginPath(); g.arc(0.18 * u, -5.45 * u, 0.12 * u, 0, TAU); g.fill();
  g.restore();
}

/* ---------------- worlds (baked once) ---------------- */
const trHY = () => H * 0.4, trFY = () => H * 0.885;
function trBg(sc){
  return rLayer('trbg' + sc, W, H, (g, w, h) => {
    const HY = trHY(), R = mulberry32(sc.length * 131), vx = w / 2;
    const sky = (stops) => { g.fillStyle = pGrad(g, 0, 0, 0, HY, stops); g.fillRect(0, 0, w, HY + 2); };
    const sun = (x, y, r, glow, core) => { g.fillStyle = pRad(g, x, y, r * 0.4, x, y, r * 9, [[0, `rgba(${glow},0.7)`], [0.3, `rgba(${glow},0.18)`], [1, `rgba(${glow},0)`]]); g.fillRect(0, 0, w, h); g.fillStyle = pRad(g, x, y, 0, x, y, r, [[0, '#ffffff'], [0.6, core], [1, `rgba(${glow},0.9)`]]); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
    const poly = (pts, fill) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = fill; g.fill(); };
    const ridge = (base, amp, n, col, jag = 0.5) => { g.beginPath(); g.moveTo(0, HY + 2); for (let k = 0; k <= n; k++) g.lineTo(k / n * w, base - amp * (0.4 + 0.6 * R()) * (k % 2 ? 1 : jag)); g.lineTo(w, HY + 2); g.closePath(); g.fillStyle = col; g.fill(); };
    // a gorge seen along its length: massive cliff walls flank the view; a thin river gleams far below
    const gorge = (wallL, wallD, top, floor0, floor1, strata) => {
      // fill the whole below-horizon area with a dark abyss colour
      g.fillStyle = floor1; g.fillRect(0, HY, w, h - HY);
      // the rope vanishes to vx,HY. The gorge floor is a very narrow strip centred on vx.
      // Floor edge lines converge from (vx±0.008w, HY) to (vx±0.14w, h)
      const fl = [[vx - w * 0.008, HY], [vx - w * 0.14, h]];
      const fr = [[vx + w * 0.008, HY], [vx + w * 0.14, h]];
      // gorge floor strip — deep shadow + slight floor colour near bottom
      g.save(); g.beginPath(); g.moveTo(fl[0][0], fl[0][1]); g.lineTo(fl[1][0], fl[1][1]); g.lineTo(fr[1][0], fr[1][1]); g.lineTo(fr[0][0], fr[0][1]); g.closePath(); g.clip();
      g.fillStyle = pGrad(g, 0, HY, 0, h, [[0, floor0], [0.6, floor0], [1, floor1]]); g.fillRect(0, HY, w, h - HY);
      g.restore();
      // left wall: from (0,HY) down to (0,h), inner edge is fl
      poly([[0, HY], fl[0], fl[1], [0, h]], pGrad(g, fl[0][0], HY, 0, h, [[0, wallL], [0.25, wallL], [0.7, wallD], [1, wallD]]));
      // right wall: from (w,HY) down to (w,h), inner edge is fr
      poly([[w, HY], fr[0], fr[1], [w, h]], pGrad(g, fr[0][0], HY, w, h, [[0, wallL], [0.25, wallL], [0.7, wallD], [1, wallD]]));
      // bright rim edges at the top of each wall
      g.strokeStyle = wallL; g.lineWidth = 3; g.globalAlpha = 0.9;
      g.beginPath(); g.moveTo(0, HY); g.lineTo(fl[0][0], fl[0][1]); g.stroke();
      g.beginPath(); g.moveTo(w, HY); g.lineTo(fr[0][0], fr[0][1]); g.stroke();
      g.globalAlpha = 1;
      // rock strata lines on the walls
      g.strokeStyle = strata; g.lineWidth = 1.5;
      for (let k = 1; k < 9; k++) { const f = k / 9;
        g.beginPath(); g.moveTo(lerp(0, fl[0][0], f), lerp(HY, fl[0][1], f)); g.lineTo(lerp(0, fl[1][0], f), lerp(h, fl[1][1], f)); g.stroke();
        g.beginPath(); g.moveTo(lerp(w, fr[0][0], f), lerp(HY, fr[0][1], f)); g.lineTo(lerp(w, fr[1][0], f), lerp(h, fr[1][1], f)); g.stroke(); }
      // depth shadow darkening into the abyss
      g.fillStyle = pGrad(g, 0, HY + h * 0.25, 0, h, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.75)']]); g.fillRect(0, HY + h * 0.25, w, h - HY);
      return { fl, fr };
    };
    const river = (col, glint) => { g.fillStyle = col; g.beginPath(); for (let k = 0; k <= 30; k++) { const f = k / 30, y = HY + h * 0.02 + (h - HY) * Math.pow(f, 1.6), x = vx + Math.sin(f * 7) * w * 0.05 * f, ww = w * (0.004 + 0.07 * f); g.lineTo(x - ww, y); } for (let k = 30; k >= 0; k--) { const f = k / 30, y = HY + h * 0.02 + (h - HY) * Math.pow(f, 1.6), x = vx + Math.sin(f * 7) * w * 0.05 * f, ww = w * (0.004 + 0.07 * f); g.lineTo(x + ww, y); } g.fill(); g.fillStyle = glint; for (let k = 0; k < 40; k++) { const f = R(), y = HY + h * 0.02 + (h - HY) * Math.pow(f, 1.6), x = vx + Math.sin(f * 7) * w * 0.05 * f + (R() - 0.5) * w * 0.07 * f; g.fillRect(x, y, w * 0.01 * f + 1, 1.5); } };
    const haze = (rgb, a) => { g.fillStyle = pGrad(g, 0, HY - h * 0.08, 0, HY + h * 0.12, [[0, `rgba(${rgb},0)`], [0.45, `rgba(${rgb},${a})`], [1, `rgba(${rgb},0)`]]); g.fillRect(0, HY - h * 0.08, w, h * 0.2); };
    if (sc === 'canyon') {
      sky([[0, '#2c4a9a'], [0.55, '#e8808a'], [1, '#ffd49a']]); sun(w * 0.3, HY - h * 0.015, h * 0.055, '255,190,120', '#fff0c0');
      for (let k = 0; k < 9; k++) { const x = R() * w, bw = w * (0.05 + R() * 0.1), bh = h * (0.015 + R() * 0.04); poly([[x, HY + 1], [x + bw * 0.1, HY - bh], [x + bw * 0.9, HY - bh], [x + bw, HY + 1]], `rgba(${170 + R() * 30 | 0},${80 + R() * 20 | 0},${100 + R() * 20 | 0},0.85)`); }
      gorge('#e0784a', '#5a2414', '#d88a5a', '#b05a3a', '#4a1e12', 'rgba(90,30,15,0.35)'); river('#3a8ac8', 'rgba(255,240,200,0.6)');
      g.fillStyle = 'rgba(80,110,40,0.6)'; for (let k = 0; k < 70; k++) { const side = R() < 0.5 ? -1 : 1, y = HY + (h - HY) * Math.pow(R(), 0.7), f = (y - HY) / (h - HY), x = vx + side * (w * 0.07 + R() * w * 0.6) * f; if (Math.abs(x - vx) > w * (0.06 + 0.55 * f)) { g.beginPath(); g.arc(x, y, 1 + f * h * 0.008, 0, TAU); g.fill(); } }
      haze('255,200,170', 0.5);
    } else if (sc === 'city') {
      sky([[0, '#3a7ee0'], [1, '#cfe6ff']]); sun(w * 0.78, h * 0.1, h * 0.04, '255,250,220', '#fffbe8');
      for (let k = 0; k < 60; k++) { const x = R() * w, bw = w * (0.01 + R() * 0.03), bh = h * (0.01 + R() * R() * 0.07); g.fillStyle = `rgba(${150 + R() * 30 | 0},${175 + R() * 25 | 0},${210 + R() * 20 | 0},0.9)`; g.fillRect(x, HY - bh, bw, bh + 1); }
      g.fillStyle = pGrad(g, 0, HY, 0, h, [[0, '#9aa8bc'], [1, '#3a4050']]); g.fillRect(0, HY, w, h - HY);
      // rooftops far below, in perspective rows
      for (let r = 0; r < 26; r++) { const f0 = Math.pow(r / 26, 1.7), f1 = Math.pow((r + 1) / 26, 1.7), y0 = HY + (h - HY) * f0, y1 = HY + (h - HY) * f1, n = 18;
        for (let k = -n; k <= n; k++) { if (R() < 0.15) continue; const x = vx + k * w * 0.06 * (0.15 + f0 * 1.6), bw = w * 0.045 * (0.15 + f0 * 1.6) * (0.6 + R() * 0.4); const sh = 120 + R() * 70 | 0; g.fillStyle = `rgb(${sh},${sh + 5},${sh + 15})`; g.fillRect(x - bw / 2, y0, bw, (y1 - y0) * 0.8);
          if (R() < 0.3) { g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(x - bw * 0.2, y0 + (y1 - y0) * 0.2, bw * 0.15, (y1 - y0) * 0.3); } if (R() < 0.15) { g.fillStyle = '#5a9a5a'; g.fillRect(x - bw / 2, y0, bw, (y1 - y0) * 0.8); } } }
      g.strokeStyle = 'rgba(40,44,56,0.6)'; g.lineWidth = 2; for (let k = -10; k <= 10; k++) { g.beginPath(); g.moveTo(vx + k * w * 0.009, HY); g.lineTo(vx + k * w * 0.11, h); g.stroke(); }
      // two tall towers framing the view
      for (const sd of [-1, 1]) { const x0 = sd < 0 ? 0 : w, x1 = vx + sd * w * 0.12; poly([[x0, -h], [x1, HY - h * 0.05], [x1, HY + h * 0.06], [x0, h]], pGrad(g, x0, 0, x1, 0, [[0, sd < 0 ? '#5a6a88' : '#3a465e'], [1, '#8aa0c0']]));
        g.strokeStyle = 'rgba(200,230,255,0.35)'; g.lineWidth = 1.5; for (let k = 0; k < 14; k++) { const f = k / 14; g.beginPath(); g.moveTo(lerp(x0, x1, f), lerp(-h, HY - h * 0.05, f)); g.lineTo(lerp(x0, x1, f), lerp(h, HY + h * 0.06, f)); g.stroke(); } }
      haze('220,235,255', 0.55);
    } else if (sc === 'circus') {
      g.fillStyle = '#12061e'; g.fillRect(0, 0, w, h);
      g.save(); g.translate(vx, -h * 0.5); for (let k = 0; k < 28; k++) { const a0 = Math.PI * 0.05 + k / 28 * Math.PI * 0.9, a1 = a0 + Math.PI * 0.9 / 28; g.fillStyle = k % 2 ? '#5a1426' : '#6a5a4a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a0) * h * 2, Math.sin(a0) * h * 2); g.lineTo(Math.cos(a1) * h * 2, Math.sin(a1) * h * 2); g.closePath(); g.fill(); } g.restore();
      g.fillStyle = pGrad(g, 0, 0, 0, HY, [[0, 'rgba(10,2,20,0.2)'], [1, 'rgba(10,2,20,0.85)']]); g.fillRect(0, 0, w, HY + 2);
      // the ring far below, with tiers of audience
      g.fillStyle = '#1a0a24'; g.fillRect(0, HY, w, h - HY);
      const cy = HY + (h - HY) * 0.42, rx = w * 0.16, ry = (h - HY) * 0.12;
      for (let t = 9; t >= 1; t--) { const k = 1 + t * 0.32; g.fillStyle = t % 2 ? '#2a1236' : '#24102e'; g.beginPath(); g.ellipse(vx, cy, rx * k, ry * k, 0, 0, TAU); g.fill(); for (let n = 0; n < 50 + t * 16; n++) { const a = R() * TAU, rr = 0.9 + R() * 0.25; g.fillStyle = `hsla(${R() * 360},60%,${45 + R() * 25}%,0.8)`; g.beginPath(); g.arc(vx + Math.cos(a) * rx * k * rr, cy + Math.sin(a) * ry * k * rr, 1.2 + t * 0.25, 0, TAU); g.fill(); } }
      g.fillStyle = '#c8203a'; g.beginPath(); g.ellipse(vx, cy, rx * 1.06, ry * 1.06, 0, 0, TAU); g.fill(); g.fillStyle = pRad(g, vx, cy, 0, vx, cy, rx, [[0, '#f0d8a0'], [1, '#c8a060']]); g.beginPath(); g.ellipse(vx, cy, rx, ry, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(200,32,58,0.6)'; g.lineWidth = 3; g.beginPath(); g.ellipse(vx, cy, rx * 0.5, ry * 0.5, 0, 0, TAU); g.stroke();
      // the safety net under the rope
      g.strokeStyle = 'rgba(230,230,255,0.22)'; g.lineWidth = 1.2; const ny = HY + (h - HY) * 0.16;
      for (let k = -14; k <= 14; k++) { g.beginPath(); g.moveTo(vx + k * w * 0.006, ny); g.lineTo(vx + k * w * 0.045, h); g.stroke(); }
      for (let k = 0; k < 16; k++) { const y = ny + (h - ny) * Math.pow(k / 16, 1.6), hw = w * (0.084 + 0.55 * Math.pow(k / 16, 1.6)); g.beginPath(); g.moveTo(vx - hw, y); g.lineTo(vx + hw, y); g.stroke(); }
      g.fillStyle = pRad(g, vx, h * 0.6, h * 0.3, vx, h * 0.6, Math.hypot(w, h) * 0.7, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.6)']]); g.fillRect(0, 0, w, h);
    } else if (sc === 'falls') {
      sky([[0, '#5ab0ea'], [1, '#e2f4ff']]); sun(w * 0.2, h * 0.08, h * 0.035, '255,250,220', '#fffbe8');
      ridge(HY - h * 0.02, h * 0.07, 10, '#8ab4d8', 0.55); ridge(HY, h * 0.045, 14, '#6a9a90', 0.6);
      gorge('#5a8a5a', '#1e3a2a', '#4a8a3e', '#3a6a4a', '#10261a', 'rgba(10,40,20,0.3)'); river('#4ab8d0', 'rgba(255,255,255,0.7)');
      g.fillStyle = 'rgba(30,90,40,0.85)'; for (let k = 0; k < 90; k++) { const side = R() < 0.5 ? -1 : 1, y = HY + (h - HY) * Math.pow(R(), 0.8), f = (y - HY) / (h - HY), x = vx + side * (w * 0.07 + R() * w * 0.7) * f; if (Math.abs(x - vx) > w * (0.07 + 0.55 * f)) { g.beginPath(); g.arc(x, y, 2 + f * h * 0.014, 0, TAU); g.fill(); } }
      haze('230,245,255', 0.55);
    } else {
      sky([[0, '#040824'], [0.7, '#141a4a'], [1, '#2a2a6a']]);
      for (let k = 0; k < 260; k++) { const y = R() * HY; g.globalAlpha = 0.3 + R() * 0.7; g.fillStyle = R() < 0.2 ? '#cfe0ff' : '#ffffff'; g.beginPath(); g.arc(R() * w, y, 0.5 + R() * 1.4, 0, TAU); g.fill(); } g.globalAlpha = 1;
      for (let b = 0; b < 3; b++) { g.fillStyle = pGrad(g, 0, h * 0.05, 0, HY, [[0, `rgba(${b === 1 ? '170,90,255' : '60,255,170'},0)`], [0.5, `rgba(${b === 1 ? '170,90,255' : '60,255,170'},0.16)`], [1, 'rgba(60,255,170,0)']]); g.beginPath(); g.moveTo(0, h * (0.1 + b * 0.05)); for (let x = 0; x <= w; x += w / 20) g.lineTo(x, h * (0.12 + b * 0.05) + Math.sin(x / w * 7 + b * 2) * h * 0.04); g.lineTo(w, HY * 0.9); g.lineTo(0, HY * 0.9); g.closePath(); g.fill(); }
      const mx = w * 0.82, my = h * 0.12, mr = h * 0.04; g.fillStyle = pRad(g, mx, my, mr, mx, my, mr * 7, [[0, 'rgba(200,210,255,0.35)'], [1, 'rgba(200,210,255,0)']]); g.fillRect(0, 0, w, HY); g.fillStyle = pRad(g, mx - mr * 0.3, my - mr * 0.3, 0, mx, my, mr, [[0, '#ffffff'], [1, '#c8d2f0']]); g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill();
      g.fillStyle = pGrad(g, 0, HY, 0, h, [[0, '#2a3270'], [1, '#0a0c22']]); g.fillRect(0, HY, w, h - HY);
      // snowy peaks below and around, then a valley with village lights
      for (let r = 0; r < 7; r++) { const f = Math.pow((r + 1) / 7, 1.5), y = HY + (h - HY) * f, n = 7 - Math.floor(r / 2);
        for (let k = 0; k < n; k++) { const x = (k + R()) / n * w * 1.3 - w * 0.15, pw = w * (0.08 + 0.2 * f), ph = (h - HY) * (0.12 + 0.25 * f) * (0.7 + R() * 0.5); if (Math.abs(x - vx) < w * 0.06 * (1 + f * 4) && r > 2) continue;
          poly([[x - pw, y], [x, y - ph], [x + pw, y]], pGrad(g, x - pw, 0, x + pw, 0, [[0, '#4a5aa0'], [0.5, '#8a9ad8'], [1, '#2a3270']])); poly([[x - pw * 0.3, y - ph * 0.7], [x, y - ph], [x + pw * 0.32, y - ph * 0.68], [x + pw * 0.1, y - ph * 0.6], [x - pw * 0.1, y - ph * 0.66]], '#e8f0ff'); } }
      g.fillStyle = 'rgba(255,200,110,0.9)'; for (let k = 0; k < 60; k++) { const f = R(), y = HY + (h - HY) * (0.3 + f * 0.6), x = vx + (R() - 0.5) * w * 0.25 * (0.5 + f); g.fillRect(x, y, 2, 2); }
      haze('80,90,180', 0.4);
    }
  });
}
// the far platform (anchor = where the rope meets the deck); 1 unit = 1/2.4 of the deck's width
function trDestSpr(sc){
  return rSpr('trdest' + sc, 3.4, 5, 1.7, 1.0, (g, u) => {
    const deck = (top, front, edge) => { g.fillStyle = front; g.beginPath(); g.moveTo(-1.2 * u, 0.05 * u); g.lineTo(1.2 * u, 0.05 * u); g.lineTo(1.2 * u, 0.32 * u); g.lineTo(-1.2 * u, 0.32 * u); g.closePath(); g.fill(); g.fillStyle = top; g.beginPath(); g.ellipse(0, 0.05 * u, 1.2 * u, 0.2 * u, 0, 0, TAU); g.fill(); g.strokeStyle = edge; g.lineWidth = u * 0.03; g.stroke(); };
    const flag = (x, y, c) => { g.strokeStyle = '#ddd'; g.lineWidth = u * 0.03; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 1.0 * u); g.stroke(); g.fillStyle = c; g.beginPath(); g.moveTo(x, y - 1.0 * u); g.lineTo(x + 0.45 * u, y - 0.85 * u); g.lineTo(x, y - 0.7 * u); g.fill(); };
    const post = () => { g.fillStyle = '#6a4a2a'; g.fillRect(-0.06 * u, -0.5 * u, 0.12 * u, 0.6 * u); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(0, -0.5 * u, 0.09 * u, 0, TAU); g.fill(); };
    const rail = (c) => { g.strokeStyle = c; g.lineWidth = u * 0.035; for (const x of [-1.1, -0.6, 0.6, 1.1]) { g.beginPath(); g.moveTo(x * u, 0.05 * u - Math.sqrt(Math.max(0, 1 - (x / 1.2) ** 2)) * 0.18 * u); g.lineTo(x * u, -0.4 * u); g.stroke(); } g.beginPath(); g.ellipse(0, -0.35 * u, 1.15 * u, 0.18 * u, 0, Math.PI, TAU); g.stroke(); };
    if (sc === 'canyon') {
      g.fillStyle = pGrad(g, -1.4 * u, 0, 1.4 * u, 0, [[0, '#6a2a14'], [0.4, '#d0703e'], [1, '#5a2010']]); g.beginPath(); g.moveTo(-1.0 * u, 0.3 * u); g.lineTo(-1.5 * u, 4 * u); g.lineTo(1.5 * u, 4 * u); g.lineTo(1.0 * u, 0.3 * u); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(70,20,10,0.4)'; g.lineWidth = u * 0.04; for (let k = 1; k < 8; k++) { g.beginPath(); g.moveTo(-1.0 * u - k * 0.06 * u, (0.3 + k * 0.5) * u); g.lineTo(1.0 * u + k * 0.06 * u, (0.3 + k * 0.5) * u); g.stroke(); }
      deck('#c08a50', '#7a5028', '#5a3418'); rail('#8a5a30'); post(); flag(-1.0 * u, -0.1 * u, '#ff5a6e'); flag(1.0 * u, -0.1 * u, '#4db8ff');
    } else if (sc === 'city') {
      g.fillStyle = pGrad(g, -1.4 * u, 0, 1.4 * u, 0, [[0, '#3a465e'], [0.5, '#7a8aa8'], [1, '#2a3448']]); g.fillRect(-1.35 * u, 0.2 * u, 2.7 * u, 4 * u);
      g.fillStyle = 'rgba(200,230,255,0.45)'; for (let r = 0; r < 12; r++) for (let c = 0; c < 8; c++) g.fillRect((-1.2 + c * 0.32) * u, (0.5 + r * 0.3) * u, 0.18 * u, 0.15 * u);
      deck('#9aa0b0', '#5a6070', '#3a4050'); rail('#c0c8d8'); post();
      g.fillStyle = '#7a5a3a'; g.fillRect(-1.05 * u, -0.9 * u, 0.5 * u, 0.5 * u); g.fillStyle = '#5a3a20'; g.beginPath(); g.moveTo(-1.1 * u, -0.9 * u); g.lineTo(-0.8 * u, -1.15 * u); g.lineTo(-0.5 * u, -0.9 * u); g.fill();
      g.strokeStyle = '#5a5a6a'; g.lineWidth = u * 0.03; for (const x of [-1.0, -0.6]) { g.beginPath(); g.moveTo(x * u, -0.4 * u); g.lineTo(x * u, 0.05 * u); g.stroke(); }
      g.strokeStyle = '#ccc'; g.beginPath(); g.moveTo(0.9 * u, 0); g.lineTo(0.9 * u, -1.3 * u); g.stroke(); g.fillStyle = '#ff3b3b'; g.beginPath(); g.arc(0.9 * u, -1.3 * u, 0.06 * u, 0, TAU); g.fill();
    } else if (sc === 'circus') {
      for (let k = 0; k < 12; k++) { g.fillStyle = k % 2 ? '#ffffff' : '#e8384f'; g.beginPath(); g.moveTo(-0.14 * u, (0.3 + k * 0.32) * u); g.lineTo(0.14 * u, (0.18 + k * 0.32) * u); g.lineTo(0.14 * u, (0.5 + k * 0.32) * u); g.lineTo(-0.14 * u, (0.62 + k * 0.32) * u); g.fill(); }
      deck('#e8c060', '#b0782a', '#ffd23f');
      g.fillStyle = '#fff6c0'; for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; g.beginPath(); g.arc(Math.cos(a) * 1.15 * u, 0.05 * u + Math.sin(a) * 0.19 * u, 0.05 * u, 0, TAU); g.fill(); }
      post(); g.fillStyle = '#ffd23f'; bbStar(g, 0, -0.9 * u, 0.35 * u, 0.15 * u); g.fill();
    } else if (sc === 'falls') {
      g.fillStyle = pGrad(g, -1.6 * u, 0, 1.6 * u, 0, [[0, '#2a3a2a'], [0.5, '#6a7a6a'], [1, '#1e2a1e']]); g.beginPath(); g.moveTo(-1.6 * u, 0.2 * u); g.lineTo(-1.7 * u, 4 * u); g.lineTo(1.7 * u, 4 * u); g.lineTo(1.6 * u, 0.2 * u); g.closePath(); g.fill();
      g.fillStyle = '#4a9a3a'; g.beginPath(); g.ellipse(0, 0.1 * u, 1.65 * u, 0.28 * u, 0, 0, TAU); g.fill(); deck('#c08a50', '#7a5028', '#5a3418'); post();
      g.fillStyle = '#5a3a20'; g.fillRect(1.05 * u, -1.2 * u, 0.12 * u, 1.3 * u); g.fillStyle = '#2a7a3a'; for (const [x, y, r] of [[1.1, -1.35, 0.45], [0.8, -1.1, 0.32], [1.4, -1.05, 0.33]]) { g.beginPath(); g.arc(x * u, y * u, r * u, 0, TAU); g.fill(); }
      g.fillStyle = '#8a5a30'; g.fillRect(-1.2 * u, -0.6 * u, 0.6 * u, 0.32 * u); g.fillRect(-0.95 * u, -0.3 * u, 0.08 * u, 0.35 * u);
    } else {
      g.fillStyle = pGrad(g, -1.6 * u, 0, 1.6 * u, 0, [[0, '#2a3270'], [0.5, '#6a7ac0'], [1, '#1a2050']]); g.beginPath(); g.moveTo(-1.3 * u, 0.2 * u); g.lineTo(-2.0 * u, 4 * u); g.lineTo(2.0 * u, 4 * u); g.lineTo(1.3 * u, 0.2 * u); g.closePath(); g.fill();
      g.fillStyle = '#e8f0ff'; g.beginPath(); g.ellipse(0, 0.12 * u, 1.4 * u, 0.26 * u, 0, 0, TAU); g.fill(); deck('#a07a5a', '#5a3a2a', '#3a2418'); post();
      g.fillStyle = '#5a3a2a'; g.fillRect(0.4 * u, -0.75 * u, 0.8 * u, 0.6 * u); g.fillStyle = '#e8f0ff'; g.beginPath(); g.moveTo(0.3 * u, -0.72 * u); g.lineTo(0.8 * u, -1.1 * u); g.lineTo(1.3 * u, -0.72 * u); g.fill(); g.fillStyle = '#ffcf6a'; g.fillRect(0.6 * u, -0.6 * u, 0.2 * u, 0.2 * u);
      const cols = ['#ff5a6e', '#ffd23f', '#4fd27a', '#4db8ff', '#ffffff']; for (let k = 0; k < 9; k++) { const x = -1.2 * u + k * 0.18 * u, y = -0.55 * u + Math.sin(k / 8 * Math.PI) * 0.15 * u; g.fillStyle = cols[k % 5]; g.fillRect(x, y, 0.1 * u, 0.14 * u); }
    }
  });
}
const trLanternSpr = () => rSpr('trlantern', 0.6, 0.8, 0.3, 0.4, (g, u) => {
  g.fillStyle = pRad(g, 0, 0, 0, 0, 0, u * 0.18, [[0, '#fff6c0'], [0.6, '#ffb030'], [1, '#e86020']]); g.beginPath(); g.moveTo(-u * 0.13, -u * 0.17); g.lineTo(u * 0.13, -u * 0.17); g.quadraticCurveTo(u * 0.2, 0, u * 0.12, u * 0.17); g.lineTo(-u * 0.12, u * 0.17); g.quadraticCurveTo(-u * 0.2, 0, -u * 0.13, -u * 0.17); g.fill();
  g.strokeStyle = 'rgba(160,60,20,0.6)'; g.lineWidth = u * 0.012; for (const x of [-0.06, 0, 0.06]) { g.beginPath(); g.moveTo(x * u, -u * 0.17); g.lineTo(x * u * 1.2, u * 0.17); g.stroke(); }
  g.fillStyle = '#7a3a10'; g.fillRect(-u * 0.14, -u * 0.2, u * 0.28, u * 0.04); g.fillRect(-u * 0.12, u * 0.16, u * 0.24, u * 0.035);
});
const trBirdSpr = (k) => rSpr('trbird' + k, 1, 0.6, 0.5, 0.3, (g, u) => {
  const f = k ? 0.35 : -0.25;
  g.fillStyle = '#f4f4f8'; g.strokeStyle = 'rgba(30,30,50,0.7)'; g.lineWidth = u * 0.015;
  for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * u * 0.05, 0); g.quadraticCurveTo(sd * u * 0.25, -u * 0.12 + f * u * 0.2, sd * u * 0.45, f * u * 0.25); g.quadraticCurveTo(sd * u * 0.25, u * 0.02, sd * u * 0.05, u * 0.05); g.fill(); g.stroke(); }
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, u * 0.02, u * 0.07, u * 0.09, 0, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = '#1a1a2a'; for (const sd of [-1, 1]) { g.beginPath(); g.arc(sd * u * 0.025, -u * 0.01, u * 0.012, 0, TAU); g.fill(); } g.fillStyle = '#ffb020'; g.beginPath(); g.moveTo(-u * 0.015, u * 0.02); g.lineTo(u * 0.015, u * 0.02); g.lineTo(0, u * 0.06); g.fill();
});

/* ---------------- sound ---------------- */
const trSnd = {
  P(x){ return clamp(x / W * 2 - 1, -0.85, 0.85); },
  step(k){ zTone(150 + k * 10, 0.12, 'sine', 0.05, { to:105, att:0.003 }); zNoiseBurst(0.06, 0.03, 'lowpass', 500, { att:0.002 }); zTone(98, 0.3, 'triangle', 0.012, { att:0.005, vib:[3, 9] }); },
  creak(v){ const f = rand(280, 420); zNoiseBurst(0.35, 0.05 * v, 'bandpass', f, { to:f * rand(0.7, 1.3), q:9, att:0.04 }); zTone(f / 3, 0.3, 'sawtooth', 0.012 * v, { path:[[0.5, f / 3 * 1.1], [1, f / 3 * 0.95]], filt:['lowpass', 600, 3] }); },
  gustWarn(dir){ const p = -dir * 0.8; zNoiseBurst(2.8, 0.09, 'bandpass', 250, { to:1400, q:1.4, att:1.4, pan:p }); zNoiseBurst(2.2, 0.03, 'bandpass', 1800, { to:900, q:6, att:1, delay:0.4, pan:p }); },
  lantern(){ [0, 4, 7, 12, 16].forEach((s, i) => zTone(784 * Math.pow(2, s / 12), 0.6, 'sine', 0.045, { delay:i * 0.05, att:0.003 })); zNoiseBurst(0.5, 0.04, 'highpass', 7000, { att:0.02 }); },
  lanternMiss(){ zTone(520, 0.3, 'sine', 0.03, { to:380 }); },
  knot(ok){ if (ok) { zTone(330, 0.15, 'triangle', 0.06, { to:520, att:0.002 }); zNoiseBurst(0.12, 0.05, 'bandpass', 1200, { att:0.005 }); } else { zTone(120, 0.25, 'sine', 0.15, { to:60, att:0.002 }); zTone(95, 0.6, 'sawtooth', 0.03, { vib:[8, 11], filt:['lowpass', 400, 4] }); } },
  bird(){ const f = rand(900, 1200); zTone(f, 0.3, 'sawtooth', 0.025, { path:[[0.2, f * 1.4], [0.4, f * 0.9], [0.6, f * 1.3], [1, f * 0.7]], filt:['bandpass', 1800, 2] }); for (let k = 0; k < 4; k++) zNoiseBurst(0.06, 0.03, 'bandpass', 700, { delay:0.3 + k * 0.1 }); },
  duck(ok){ if (ok) { zNoiseBurst(0.5, 0.1, 'bandpass', 2000, { to:500, q:1.5, att:0.1 }); zTone(1300, 0.25, 'sawtooth', 0.02, { to:900, filt:['bandpass', 1800, 2], delay:0.1 }); } else { zNoiseBurst(0.1, 0.25, 'lowpass', 900, { att:0.001 }); zTone(200, 0.15, 'sine', 0.15, { to:90 }); this.bird(); } },
  fall(){ zTone(1700, 1.5, 'sine', 0.07, { to:180, vib:[30, 7], att:0.02 }); zTone(1700 * 1.5, 1.5, 'sine', 0.02, { to:270, att:0.02 }); BSA.aww(0.9); setTimeout(() => { zTone(140, 0.7, 'sine', 0.25, { path:[[0.15, 260], [0.35, 120], [0.55, 200], [0.75, 130], [1, 150]], att:0.005 }); zNoiseBurst(0.3, 0.1, 'bandpass', 600, { att:0.005 }); }, 1300); },
  respawn(){ [0, 7, 12, 16].forEach((s, i) => zTone(523 * Math.pow(2, s / 12), 0.5, 'triangle', 0.04, { delay:i * 0.07 })); zNoiseBurst(0.8, 0.04, 'bandpass', 800, { to:5000, att:0.3 }); },
  steady(){ [0, 7].forEach((s, i) => zTone(1047 * Math.pow(2, s / 12), 0.4, 'sine', 0.03, { delay:i * 0.08 })); },
  zone(){ zTone(rand(1500, 2200), 0.25, 'sine', 0.025, { att:0.002 }); },
  wobble(){ zTone(220, 0.6, 'sine', 0.06, { vib:[40, 12], to:200, att:0.01 }); },
  danger(){ zTone(330, 0.5, 'sawtooth', 0.025, { vib:[18, 9], filt:['lowpass', 1400, 2], att:0.05 }); zTone(415, 0.5, 'sawtooth', 0.02, { vib:[18, 9], filt:['lowpass', 1400, 2], att:0.05 }); },
  drumroll(){ for (let k = 0; k < 22; k++) zNoiseBurst(0.05, 0.03 + k * 0.004, 'bandpass', 1600, { delay:k * 0.06, q:0.8 }); zNoiseBurst(1.4, 0.12, 'highpass', 5000, { delay:1.35, att:0.002 }); zTone(110, 0.5, 'sine', 0.2, { to:60, delay:1.35 }); },
  arrive(){ Music.duck(0.3, 2.5); [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.4], [784, 0.62], [1047, 0.74]].forEach(([f, d]) => { zTone(f, 0.5, 'sawtooth', 0.03, { delay:d, att:0.01, filt:['lowpass', 2600, 1] }); zTone(f * 2, 0.3, 'sine', 0.015, { delay:d }); }); BSA.crowd(1.2); },
  firework(x){ const p = this.P(x); zTone(80, 0.6, 'sine', 0.1, { to:35, att:0.002, pan:p }); zNoiseBurst(0.7, 0.08, 'lowpass', 900, { to:200, pan:p }); for (let k = 0; k < 6; k++) zNoiseBurst(0.03, 0.04, 'bandpass', rand(2000, 6000), { q:2, delay:0.25 + k * rand(0.05, 0.1), pan:p }); },
  amb(sc){
    const p = rand(-0.9, 0.9), r = Math.random();
    if (sc === 'canyon') { if (r < 0.6) zTone(2600, 0.7, 'sine', 0.012, { path:[[0.15, 3000], [1, 1800]], vib:[60, 18], att:0.02, pan:p }); else rSnd.amb(0); }
    else if (sc === 'city') { if (r < 0.5) { zTone(rand(380, 440), 0.22, 'square', 0.006, { filt:['lowpass', 1200, 1], pan:p }); } else zNoiseBurst(2.4, 0.025, 'bandpass', 500, { to:1400, q:0.8, att:1, pan:p }); }
    else if (sc === 'circus') { if (r < 0.5) BSA.crowd(0.35, p); else scenes.balloon && bbSnd.organ(p, 1.2); }
    else if (sc === 'falls') rSnd.amb(0);
    else rSnd.amb(3);
  },
};

/* ---------------- effects, ambience, drawing ---------------- */
Object.assign(scenes.rope, {
  trInit(){ this.fx = []; this.clouds = []; this.shake = 0; this.flash = 0; this.flashCol = '255,255,255'; this.ambS = rand(4, 7); this.creakT = 0; this.dangerOn = false; this.wobT = 0; this.fwT = 1; this.fallY = 0; this.lastLives = 3; this.spark = 0; },
  add(o){ this.fx.push(o); if (this.fx.length > 500) this.fx.splice(0, this.fx.length - 500); },
  ps(d){ return TR_D0 / (TR_D0 + Math.max(d, -TR_D0 * 0.8)); },
  ropeX(d){ return W / 2 + (this.th || 0) * H * 0.05 * Math.exp(-Math.abs(d) / 5); },
  ropeY(d){ const HY = trHY(), FY = trFY(); return HY + (FY - HY) * this.ps(d); },
  confetti(n, x0, y0){ for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + rand(-1, 1), v = H * rand(0.5, 1.3); this.add({ k:'conf', x:x0, y:y0, vx:Math.cos(a) * v, vy:Math.sin(a) * v, rot:rand(0, TAU), vr:rand(-10, 10), fl:rand(0, TAU), vf:rand(8, 16), s:H * rand(0.009, 0.016), c:pick(['#ff5a6e', '#ffd23f', '#4fd27a', '#4db8ff', '#b46bff', '#ffffff']), life:rand(1.6, 2.4), max:2.4 }); } },
  onLevel(){
    const sc = this.lv.scene; this.clouds = [];
    const kind = sc === 'night' ? 'night' : sc === 'canyon' ? 'dusk' : 'day';
    if (sc !== 'circus') for (let i = 0; i < 9; i++) this.clouds.push({ d:rand(-2, 70), lx:rand(-14, 14), ly:rand(1.5, 9) * (Math.random() < 0.35 ? -1 : 1), s:rand(0.8, 1.6), v:Math.floor(Math.random() * 4), kind });
    this.add({ k:'banner', text:`Crossing ${this.levelsDone + 1}: ${this.lv.name}`, sub:`${this.lv.len} m · ${this.lv.indoor ? 'the rope sways — stay steady!' : this.lap ? 'windier than before!' : this.li === 0 ? 'lean the other way to the wobble' : 'watch for gusts!'}`, life:2.8, max:2.8 });
    trSnd.drumroll();
  },
  onWalk(){},
  onGustWarn(dir){ if (!this.lv.indoor) trSnd.gustWarn(dir); else trSnd.creak(1); },
  onStep(){ trSnd.step(this.stepN % 2); },
  onSteady(){ trSnd.steady(); this.add({ k:'txt', text:'Steady! +50', x:W / 2, y:H * 0.3, c:'#9be36f', life:1.2, max:1.2 }); },
  onZone(){ trSnd.zone(); this.spark = 1; },
  onBigWobble(){ if (this.clock - this.wobT > 1.2) { this.wobT = this.clock; trSnd.wobble(); this.add({ k:'txt', text:'Whoa! Lean back!', x:W / 2, y:H * 0.3, c:'#ffd23f', life:1.2, max:1.2 }); } },
  onItem(it, ok){
    const x = this.ropeX(0), y = trFY() - H * (it.type === 'lantern' ? 0.33 : it.type === 'bird' ? 0.28 : 0);
    if (it.type === 'lantern') { if (ok) { trSnd.lantern(); for (let i = 0; i < 20; i++) { const a = rand(0, TAU), v = H * rand(0.2, 0.7); this.add({ k:'spark', x:x + it.side * H * 0.04, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, g:H * 0.3, life:rand(0.5, 0.9), max:0.9 }); } this.add({ k:'ring', x:x + it.side * H * 0.04, y, r0:H * 0.03, r1:H * 0.2, rgb:'255,200,90', life:0.45, max:0.45 }); this.add({ k:'txt', text:'+100 lantern!', x, y:y - H * 0.06, c:'#ffd23f', life:1.1, max:1.1 }); this.add({ k:'flyL', x:x + it.side * H * 0.04, y, t:0, life:0.9, max:0.9 }); } else trSnd.lanternMiss(); }
    else if (it.type === 'knot') { trSnd.knot(ok); this.add({ k:'txt', text:ok ? 'Nice step! +60' : 'Trip!', x, y:H * 0.5, c:ok ? '#9be36f' : '#ff8a5a', life:1.1, max:1.1 }); if (!ok) this.shake = 0.5; }
    else if (it.type === 'bird') { trSnd.duck(ok); this.add({ k:'txt', text:ok ? 'Ducked! +60' : 'Bonk!', x, y:H * 0.42, c:ok ? '#9be36f' : '#ff8a5a', life:1.1, max:1.1 }); if (!ok) { this.shake = 0.6; for (let i = 0; i < 8; i++) this.add({ k:'feather', x, y, vx:rand(-0.3, 0.3) * H, vy:-rand(0.1, 0.4) * H, rot:rand(0, TAU), vr:rand(-5, 5), life:1.4, max:1.4 }); } }
  },
  onFall(){ trSnd.fall(); this.shake = 0.8; this.fallY = 0; this.add({ k:'banner', text:'WHOOOA!', sub:this.lives > 0 ? `${this.lives} heart${this.lives > 1 ? 's' : ''} left — back on the rope in a moment` : 'out of hearts!', life:2.4, max:2.4, red:true }); },
  onRespawn(){ trSnd.respawn(); this.flash = 0.5; this.flashCol = '255,255,255'; for (let i = 0; i < 24; i++) { const a = rand(0, TAU), v = H * rand(0.2, 0.6); this.add({ k:'spark', x:this.ropeX(0), y:trFY() - H * 0.15, vx:Math.cos(a) * v, vy:Math.sin(a) * v, g:0, life:0.8, max:0.8 }); } },
  onArrive(){ trSnd.arrive(); this.confetti(80, W / 2, trFY() - H * 0.2); this.add({ k:'banner', text:'CROSSING COMPLETE!', sub:`+${this.lvBonus} · balance ${Math.round(this.lvGreenPct * 100)}% · ${this.lvLant} lantern${this.lvLant === 1 ? '' : 's'} · +${this.lvCoins} coins`, life:4, max:4, gold:true }); if (this.lv.scene === 'night' || this.lv.scene === 'circus') this.fwT = 0.2; },
  trStep(dt){
    if (!this.fx) this.trInit();
    this.shake = Math.max(0, this.shake - dt * 2.5); this.flash = Math.max(0, this.flash - dt * 2); this.spark = Math.max(0, this.spark - dt * 2);
    for (const f of this.fx) {
      f.life -= dt;
      if (f.k === 'flyL') { f.t += dt; continue; }
      if (f.vx !== undefined) {
        if (f.k === 'conf' || f.k === 'feather') { const dr = Math.exp(-dt * 2); f.vx *= dr; f.vy = f.vy * dr + H * (f.k === 'feather' ? 0.25 : 0.9) * dt; f.x += (f.vx + Math.sin(f.life * 8 + (f.fl || 0)) * H * 0.05 + (this.wind || 0) * H * 0.08) * dt; f.y += f.vy * dt; if (f.fl !== undefined) f.fl += f.vf * dt; f.rot += f.vr * dt; }
        else { f.x += f.vx * dt; f.y += f.vy * dt; if (f.g) f.vy += f.g * dt; if (f.k === 'fwp') { f.vx *= Math.exp(-dt * 1.3); f.vy *= Math.exp(-dt * 1.3); } }
      }
    }
    this.fx = this.fx.filter(f => f.life > 0);
    if (!this.lv) return;
    const sc = this.lv.scene, wind = this.wind || 0;
    // clouds drift past (towards you as you walk, and sideways with the wind)
    for (const c of this.clouds) { if (this.state === 'walk') c.d -= (this.speed || 0) * dt; c.lx += wind * 0.6 * dt; if (c.d < -4) { c.d += 75; c.lx = rand(-14, 14); } }
    // ambient particles: leaves / spray / snow / sparkles
    if (Math.random() < dt * (sc === 'night' ? 14 : sc === 'circus' ? 6 : 6 + Math.abs(wind) * 10)) this.add({ k:'amb', x:rand(0, W), y:rand(-H * 0.05, H * 0.6), vx:wind * H * 0.25 + rand(-0.03, 0.03) * H, vy:sc === 'night' ? H * rand(0.03, 0.08) : rand(-0.02, 0.05) * H, s:H * rand(0.004, 0.009), c:sc === 'night' ? '#ffffff' : sc === 'circus' ? pick(['#ffd23f', '#ff7ad9', '#7fe6ff']) : sc === 'falls' ? '#e8f6ff' : sc === 'canyon' ? '#ffcf9a' : '#ffffff', ph:rand(0, TAU), life:rand(3, 6), max:6 });
    // fireworks at the night peaks / big top when you arrive
    if (this.state === 'arrive' && (sc === 'night' || sc === 'circus')) { this.fwT -= dt; if (this.fwT <= 0) { this.fwT = rand(0.35, 0.7); const x = W * rand(0.2, 0.8), y = H * rand(0.1, 0.32), rgb = pick(['255,90,120', '255,210,80', '120,200,255', '190,120,255', '120,255,170']); this.add({ k:'flash', x, y, r:H * 0.3, rgb, life:0.4, max:0.4 }); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, v = H * rand(0.2, 0.3); this.add({ k:'fwp', x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, g:H * 0.1, rgb, life:rand(1, 1.5), max:1.5 }); } trSnd.firework(x); } }
    // sound: wind (or the big-top crowd, or the waterfall) and rope creaks
    const L = pSlideLoop(this, this.state !== 'pick' && this.state !== 'ready');
    if (L) { const t = actx.currentTime, aw = Math.abs(wind); L.seen = performance.now();
      L.wind.gn.gain.setTargetAtTime(this.lv.indoor ? 0.005 : 0.03 + aw * 0.07, t, 0.2); L.wind.fl.frequency.setTargetAtTime(300 + aw * 600, t, 0.2);
      if (sc === 'falls') { L.slide.fl.frequency.setTargetAtTime(700, t, 0.3); L.slide.fl.Q.value = 0.5; L.slide.gn.gain.setTargetAtTime(0.03, t, 0.3); }
      else if (sc === 'circus') { L.slide.fl.frequency.setTargetAtTime(900, t, 0.3); L.slide.fl.Q.value = 1.2; L.slide.gn.gain.setTargetAtTime(0.012, t, 0.3); }
      else { L.slide.fl.frequency.setTargetAtTime(1100 + aw * 900, t, 0.3); L.slide.fl.Q.value = 6; L.slide.gn.gain.setTargetAtTime(aw * aw * 0.02, t, 0.3); } }
    if (this.state === 'walk') {
      this.creakT -= dt * (0.4 + Math.abs(this.om) * 2); if (this.creakT <= 0) { this.creakT = rand(1.2, 2.5); if (Math.abs(this.om) > 0.15) trSnd.creak(clamp(Math.abs(this.om), 0.3, 1.2)); }
      const danger = Math.abs(this.th) > TR_DANGER; if (danger && !this.dangerOn) { trSnd.danger(); if (sc === 'circus') BSA.aww(0.4); } this.dangerOn = danger;
      this.ambS -= dt; if (this.ambS <= 0) { this.ambS = rand(6, 11); trSnd.amb(sc); }
      // the lanterns and birds call out as they come
      for (const it of this.items) if (it.st === 'wait' && !it.called && it.z - this.z < 6) { it.called = true; if (it.type === 'bird') trSnd.bird(); }
    }
  },

  drawModeIcon(m, x, y, w, h){
    const cx = x + w / 2, ry = y + h * 0.5, gentle = m === 'gentle', sway = Math.sin(sceneT * (gentle ? 1.2 : 2.2)) * (gentle ? 0.12 : 0.3);
    ctx.strokeStyle = '#e8d6b0'; ctx.lineWidth = Math.max(2, h * 0.012); ctx.beginPath(); ctx.moveTo(x + w * 0.05, ry); ctx.quadraticCurveTo(cx, ry + h * 0.03, x + w * 0.95, ry); ctx.stroke();
    ctx.save(); ctx.translate(cx, ry + h * 0.012); ctx.rotate(sway); ropeFigure(ctx, h * 0.38, { step:sceneT * 2, arms:[[-0.75, 0.05, -1.3, 0.05], [0.75, 0.05, 1.3, 0.05]], glow:gentle ? 0.6 : 0, wind:gentle ? 0.2 : sway * 3 }); ctx.restore();
    if (!gentle) for (let i = 0; i < 3; i++) rStamp(rHeartSpr(true), x + w * (0.12 + i * 0.09), y + h * 0.1, h * 0.12);
    else rText('♥ ∞', x + w * 0.16, y + h * 0.1, h * 0.05, '#4fd27a', 'center', 900);
  },
  drawWorld(){
    const sc = this.lv ? this.lv.scene : 'canyon', HY = trHY(), FY = trFY(), R = this.lv ? this.lv.len - this.z : 50, night = sc === 'night';
    ctx.drawImage(trBg(sc), 0, 0);
    // live touches per world
    if (sc === 'circus') { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const x0 = W * (0.2 + i * 0.3), a = Math.sin(sceneT * 0.6 + i * 2) * 0.35, L = H * 1.1, x1 = x0 + Math.sin(a) * L, y1 = Math.cos(a) * L; ctx.fillStyle = pGrad(ctx, x0, 0, x1, y1, [[0, 'rgba(255,240,200,0.22)'], [1, 'rgba(255,240,200,0)']]); ctx.beginPath(); ctx.moveTo(x0 - H * 0.01, 0); ctx.lineTo(x1 - H * 0.12, y1); ctx.lineTo(x1 + H * 0.12, y1); ctx.lineTo(x0 + H * 0.01, 0); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; }
    if (sc === 'falls') {   // the waterfall pours down the right-hand cliff, with mist and a rainbow
      const x = W * 0.8, top = HY + H * 0.02, bot = H * 0.95;
      ctx.fillStyle = pGrad(ctx, x - W * 0.04, 0, x + W * 0.04, 0, [[0, 'rgba(220,245,255,0.2)'], [0.5, 'rgba(240,250,255,0.85)'], [1, 'rgba(220,245,255,0.2)']]); ctx.beginPath(); ctx.moveTo(x - W * 0.012, top); ctx.lineTo(x + W * 0.012, top); ctx.lineTo(x + W * 0.05, bot); ctx.lineTo(x - W * 0.05, bot); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; for (let k = 0; k < 14; k++) { const f = (k / 14 + sceneT * 0.9) % 1, yy = lerp(top, bot, f), hw = lerp(W * 0.012, W * 0.05, f); ctx.beginPath(); ctx.moveTo(x + (k % 5 - 2) / 2 * hw, yy); ctx.lineTo(x + (k % 5 - 2) / 2 * hw, yy + H * 0.04); ctx.stroke(); }
      ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('230,245,255'), x, bot, H * 0.5, 0.5); ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.18 + 0.06 * Math.sin(sceneT * 0.7); ctx.lineWidth = H * 0.012; ['#ff5a5a', '#ffb02e', '#ffe14a', '#4fd27a', '#4db8ff', '#b46bff'].forEach((c, i) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(x - W * 0.04, bot, H * (0.22 - i * 0.012), Math.PI * 1.05, Math.PI * 1.65); ctx.stroke(); }); ctx.globalAlpha = 1;
    }
    if (night) { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { const x = (i * 0.137 % 1) * W, y = (i * 0.291 % 1) * HY * 0.9; rStamp(rStarSpr(), x, y, H * 0.025, 0.4 + 0.5 * Math.sin(sceneT * 2 + i)); } ctx.globalCompositeOperation = 'source-over'; }
    // clouds behind the rope (far) …
    const cw = H * 0.36, ch = H * 0.16;
    const drawCloud = (c) => { const s = this.ps(c.d); if (c.d > 70 || c.d < -3.5) return; const x = W / 2 + c.lx * H * 0.12 * s, y = this.ropeY(c.d) + c.ly * H * 0.12 * s, k = c.s * s * 2.2; ctx.globalAlpha = clamp((70 - c.d) / 15, 0, 1) * clamp((c.d + 3.5) / 2, 0, 1) * (night ? 0.55 : 0.85); ctx.drawImage(rCloud(c.kind, c.v), x - cw * k / 2, y - ch * k * 0.6, cw * k, ch * k); ctx.globalAlpha = 1; };
    const order = this.clouds.slice().sort((a, b) => b.d - a.d);
    for (const c of order) if (c.d > 3) drawCloud(c);
    // the far platform grows as you get closer
    if (this.lv) { const s = this.ps(R), px = this.ropeX(R), py = this.ropeY(R); rStamp(trDestSpr(sc), px, py, H * 0.19 * s * 1.6 / 1.0); }
    this.drawRope(R);
    // items along the rope
    this.drawItems();
    for (const c of order) if (c.d <= 3) drawCloud(c);
  },
  drawRope(R){
    const HY = trHY(), steps = 40, ropeEnd = Math.max(0, R);
    // tapered rope body
    const pts = []; for (let i = 0; i <= steps; i++) { const f = i / steps, d = -3.2 + (ropeEnd + 3.2) * f * f; pts.push([this.ropeX(d), this.ropeY(d), Math.max(1.2, H * 0.018 * this.ps(d))]); }
    ctx.fillStyle = '#c8aa78'; ctx.beginPath(); for (const p of pts) ctx.lineTo(p[0] - p[2], p[1]); for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i][0] + pts[i][2], pts[i][1]); ctx.closePath(); ctx.fill();
    // twisted stripes that roll towards you as you walk
    const seg = 0.3, z0 = Math.floor((this.z - 3.2) / seg) * seg;
    ctx.fillStyle = '#8a6a40';
    for (let w = z0; w < this.z + Math.min(ropeEnd, 24); w += seg) {
      if (Math.round(w / seg) % 2) continue; const d0 = w - this.z, d1 = d0 + seg * 0.5; if (d1 < -3.2) continue;
      const a = [this.ropeX(d0), this.ropeY(d0), Math.max(1, H * 0.018 * this.ps(d0))], b = [this.ropeX(d1), this.ropeY(d1), Math.max(1, H * 0.018 * this.ps(d1))];
      ctx.beginPath(); ctx.moveTo(a[0] - a[2], a[1] + a[2] * 0.3); ctx.lineTo(a[0] + a[2], a[1] - a[2] * 0.3); ctx.lineTo(b[0] + b[2], b[1] - b[2] * 0.3); ctx.lineTo(b[0] - b[2], b[1] + b[2] * 0.3); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(1, H * 0.003); ctx.beginPath(); for (const p of pts) ctx.lineTo(p[0] - p[2] * 0.4, p[1]); ctx.stroke();
    // distance flags every 10 m
    for (let m = Math.ceil(this.z / 10) * 10; m < (this.lv ? this.lv.len : 0); m += 10) { const d = m - this.z; if (d < 0.5 || d > 40) continue; const s = this.ps(d), x = this.ropeX(d), y = this.ropeY(d); ctx.strokeStyle = '#e8e8f0'; ctx.lineWidth = Math.max(1, H * 0.004 * s); ctx.beginPath(); ctx.moveTo(x + H * 0.02 * s, y); ctx.lineTo(x + H * 0.02 * s, y - H * 0.12 * s); ctx.stroke(); ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(x + H * 0.02 * s, y - H * 0.12 * s); ctx.lineTo(x + H * 0.07 * s, y - H * 0.105 * s); ctx.lineTo(x + H * 0.02 * s, y - H * 0.09 * s); ctx.fill(); if (s > 0.35) rText(m + 'm', x + H * 0.045 * s, y - H * 0.14 * s, Math.round(H * 0.024), '#ffffff', 'center', 900); }
  },
  drawItems(){
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i], d = it.z - this.z; if (d > 45 || d < -3) continue;
      if (it.st === 'got' && it.type !== 'zone') continue;
      const s = this.ps(d), x = this.ropeX(d), y = this.ropeY(d), mpx = H * 0.12 * s, fade = clamp((45 - d) / 8, 0, 1);
      ctx.globalAlpha = fade;
      if (it.type === 'lantern') { const bob = Math.sin(sceneT * 2 + it.ph) * mpx * 0.08, lx = x + it.side * mpx * 0.35, ly = y - mpx * 2.75 + bob - (it.st === 'miss' ? (-d) * mpx * 0.6 : 0); ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,170,60'), lx, ly, mpx * 2.2, 0.7); ctx.globalCompositeOperation = 'source-over'; rStamp(trLanternSpr(), lx, ly, mpx * 1.5); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(lx, ly - mpx * 0.25); ctx.lineTo(lx, ly - mpx * 0.7); ctx.stroke(); }
      else if (it.type === 'knot') { if (it.st === 'wait' || d > -1) { ctx.fillStyle = '#6a4a28'; ctx.beginPath(); ctx.ellipse(x, y, mpx * 0.18, mpx * 0.14, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#a07a4a'; ctx.beginPath(); ctx.ellipse(x - mpx * 0.04, y - mpx * 0.04, mpx * 0.09, mpx * 0.06, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8a6a40'; ctx.lineWidth = Math.max(1, mpx * 0.03); for (const a of [-0.6, 0.2, 0.9]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a + 3.5) * mpx * 0.3, y + Math.sin(a + 3.5) * mpx * 0.2); ctx.stroke(); } } }
      else if (it.type === 'bird') { if (it.st === 'got' || it.st === 'miss') { ctx.globalAlpha = 1; continue; } const flap = Math.floor(sceneT * 8 + it.ph) % 2, by = y - mpx * 2.3 + Math.sin(sceneT * 3 + it.ph) * mpx * 0.1; rStamp(trBirdSpr(flap), x + it.side * mpx * 0.05, by, mpx * 2.2); }
      else if (it.type === 'zone') { const d1 = d + 6; if (d1 < -2) { ctx.globalAlpha = 1; continue; } ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 12; k++) { const dd = d + k * 0.5; if (dd < -2) continue; const ss = this.ps(dd); rStamp(rGlowSpr('120,230,255'), this.ropeX(dd), this.ropeY(dd) - H * 0.05 * ss, H * 0.12 * ss, 0.35 + 0.25 * Math.sin(sceneT * 6 + k)); } ctx.globalCompositeOperation = 'source-over'; }
      ctx.globalAlpha = 1;
    }
  },
  drawWalker(){
    const FY = trFY(), x = this.ropeX(0), h = H * 0.3, f = this.f;
    let rot = this.th, dy = 0, flail = Math.abs(this.th) > TR_DANGER && this.state === 'walk';
    if (this.state === 'fall') { const t = this.stateT; rot = this.fallSide * (this.M.fallAt + t * 2.4); dy = t > 0.25 ? 0.5 * H * 3 * (t - 0.25) ** 2 : 0; flail = true; }
    if (this.state === 'fall' && dy > H * 1.2) return;
    let arms = null;
    if (f && motionLive()) arms = [[f.elL, f.elLy, f.wlx, f.wly], [f.elR, f.elRy, f.wrx, f.wry]];
    else if (this.arms > 0.3) arms = [[-0.75, 0.05, -1.3, 0.05], [0.75, 0.05, 1.3, 0.05]];
    ctx.save(); ctx.translate(x, FY + dy); ctx.rotate(rot);
    if (this.calm > 0 && this.state === 'walk') { ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,255,255'), 0, -h * 0.5, h * 1.4, this.calm * 0.25); ctx.globalCompositeOperation = 'source-over'; }
    ropeFigure(ctx, h, { step:this.stepN + ((this.z - this.stepZ) / 0.55), bend:this.u * 0.9, arms, flail, glow:this.arms, wind:(this.wind || 0) * 1.2, t:sceneT });
    ctx.restore();
  },
  drawFx(bg){
    for (const f of this.fx) {
      const u = clamp(f.life / f.max, 0, 1), k = 1 - u;
      switch (f.k) {
        case 'amb': ctx.globalAlpha = Math.min(1, u * 2) * 0.8; ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(f.x + Math.sin(f.life * 2 + f.ph) * H * 0.01, f.y, f.s, 0, TAU); ctx.fill(); break;
        case 'conf': { ctx.globalAlpha = Math.min(1, u * 2); const co = Math.cos(f.rot), si = Math.sin(f.rot), hw = f.s / 2, hh = f.s / 4 * Math.cos(f.fl), ax = co * hw, ay = si * hw, bx = -si * hh, by = co * hh; ctx.fillStyle = f.c; ctx.beginPath(); ctx.moveTo(f.x - ax - bx, f.y - ay - by); ctx.lineTo(f.x + ax - bx, f.y + ay - by); ctx.lineTo(f.x + ax + bx, f.y + ay + by); ctx.lineTo(f.x - ax + bx, f.y - ay + by); ctx.fill(); break; }
        case 'feather': ctx.globalAlpha = u; ctx.fillStyle = '#ffffff'; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.beginPath(); ctx.ellipse(0, 0, H * 0.012, H * 0.004, 0, 0, TAU); ctx.fill(); ctx.restore(); break;
        case 'spark': ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u; rStamp(rStarSpr(), f.x, f.y, H * 0.04); rStamp(rGlowSpr('255,200,90'), f.x, f.y, H * 0.05, 0.5); break;
        case 'ring': ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u; ctx.strokeStyle = `rgb(${f.rgb})`; ctx.lineWidth = H * 0.012 * u + 1; ctx.beginPath(); ctx.arc(f.x, f.y, lerp(f.r1, f.r0, u * u), 0, TAU); ctx.stroke(); break;
        case 'flash': ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr(f.rgb), f.x, f.y, f.r * (0.5 + k), u * 0.8); break;
        case 'fwp': ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u; ctx.fillStyle = `rgb(${f.rgb})`; ctx.fillRect(f.x - 2, f.y - 2, 4, 4); if (Math.random() < 0.3) rStamp(rGlowSpr(f.rgb), f.x, f.y, H * 0.04, 0.5); break;
        case 'txt': { const sc = k < 0.12 ? 0.6 + k / 0.12 * 0.5 : 1.1 - Math.min(0.1, k - 0.12); ctx.globalAlpha = clamp(u * 2.5, 0, 1); ctx.save(); ctx.translate(f.x, f.y - k * H * 0.06); ctx.scale(sc, sc); rText(f.text, 0, 0, Math.round(H * 0.045), f.c, 'center', 900); ctx.restore(); break; }
        case 'flyL': { const t = clamp(f.t / 0.9, 0, 1), e = t * t, x = lerp(f.x, W * 0.05, e), y = lerp(f.y, H * 0.17, e) - Math.sin(t * Math.PI) * H * 0.1; rStamp(trLanternSpr(), x, y, H * 0.13 * (1 - t * 0.4)); break; }
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
  },
  drawGust(){
    if (!this.lv || this.state !== 'walk' || this.lv.indoor) return;
    const warn = this.gWarn && this.gPh > 0.05, env = this.gEnv || 0, aw = Math.abs(this.wind || 0);
    // wind streaks
    if (aw > 0.15) { ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1.5, H * 0.003); const dir = Math.sign(this.wind); for (let i = 0; i < 12; i++) { const y = (i * 0.071 + 0.05) * H, L = aw * W * 0.1, x = ((i * 389 + sceneT * W * 0.8 * dir) % (W + L * 2) + W + L * 2) % (W + L * 2) - L; ctx.strokeStyle = pGrad(ctx, x, 0, x + dir * L, 0, [[0, 'rgba(255,255,255,0)'], [0.7, 'rgba(255,255,255,0.45)'], [1, 'rgba(255,255,255,0)']]); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + dir * L * 0.5, y - H * 0.01, x + dir * L, y); ctx.stroke(); } }
    if (warn || env > 0.2) {
      const from = -this.gDir, x = from < 0 ? W * 0.08 : W * 0.92, y = H * 0.45, a = warn ? 0.6 + 0.4 * Math.sin(sceneT * 14) : env;
      ctx.globalAlpha = a; ctx.save(); ctx.translate(x, y); ctx.scale(-from, 1);
      ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.moveTo(-H * 0.06, -H * 0.035); ctx.lineTo(H * 0.03, -H * 0.035); ctx.lineTo(H * 0.03, -H * 0.07); ctx.lineTo(H * 0.09, 0); ctx.lineTo(H * 0.03, H * 0.07); ctx.lineTo(H * 0.03, H * 0.035); ctx.lineTo(-H * 0.06, H * 0.035); ctx.closePath(); ctx.fill();
      ctx.restore(); rText(warn ? 'GUST!' : 'WIND', x, y + H * 0.1, Math.round(H * 0.035), '#ffffff', 'center', 900); ctx.globalAlpha = 1;
    }
  },
  drawHud(){
    const fk = Math.min(1, W / (H * 1.3)), tint = 'rgba(16,14,40,0.5)';
    if (this.state === 'pick') return;
    // score + lanterns
    const pw = Math.min(W * 0.24, H * 0.42);
    rGlass(W * 0.02, H * 0.03, pw, H * 0.15, H * 0.025, tint);
    rText('SCORE', W * 0.035, H * 0.058, H * 0.02, 'rgba(255,255,255,0.75)', 'left', 800);
    text(String(Math.round(this.score)), W * 0.035, H * 0.098, H * 0.055 * fk, '#ffffff', 'left');
    rStamp(trLanternSpr(), W * 0.035 + H * 0.012, H * 0.145, H * 0.09); rText(`${this.lanterns}`, W * 0.035 + H * 0.035, H * 0.145, H * 0.026, '#ffd23f', 'left', 900);
    rText('Best ' + Math.max(this.best, Math.round(this.score)), W * 0.035 + H * 0.12, H * 0.145, H * 0.02, 'rgba(255,255,255,0.75)', 'left', 700);
    // hearts
    if (this.mode === 'classic') for (let i = 0; i < 3; i++) rStamp(rHeartSpr(i < this.lives), W - H * (0.06 + (2 - i) * 0.08), H * 0.07, H * 0.16 * fk);
    // balance gauge
    const gx = W / 2, gy = H * 0.2, gr = H * 0.13, max = this.M && this.M.fallAt ? this.M.fallAt : 0.62, ang = th => -Math.PI / 2 + clamp(th / max, -1, 1) * Math.PI * 0.42;
    rGlass(gx - gr * 1.25, gy - gr * 1.18, gr * 2.5, gr * 1.42, H * 0.03, tint);
    const zones = [[0, 0.2, '#4fd27a'], [0.2, TR_DANGER, '#ffd23f'], [TR_DANGER, max, '#ff5a5a']];
    ctx.lineWidth = H * 0.022; for (const [a0, a1, c] of zones) for (const sd of [-1, 1]) { ctx.strokeStyle = c; ctx.beginPath(); const p = ang(sd * a0), q = ang(sd * a1); ctx.arc(gx, gy, gr, Math.min(p, q), Math.max(p, q)); ctx.stroke(); }
    const th = this.state === 'fall' ? this.fallSide * max : (this.th || 0), na = ang(th), danger = Math.abs(th) > TR_DANGER;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = H * 0.008; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.cos(na) * gr * 0.95, gy + Math.sin(na) * gr * 0.95); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr(danger ? '255,80,80' : Math.abs(th) < 0.2 ? '120,255,150' : '255,220,90'), gx + Math.cos(na) * gr, gy + Math.sin(na) * gr, H * 0.09, 0.9); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(gx, gy, H * 0.012, 0, TAU); ctx.fill();
    rText('BALANCE', gx, gy + H * 0.025, H * 0.02, 'rgba(255,255,255,0.8)', 'center', 900);
    if (this.arms > 0.6 && this.state === 'walk') rText('✦ ARMS OUT · STEADY ✦', gx, gy - gr * 1.32, H * 0.022, '#7fe6ff', 'center', 900);
    // progress along the rope
    if (this.lv) {
      const bx = W * 0.3, bw = W * 0.4, by = H * 0.955, k = clamp(this.z / this.lv.len, 0, 1);
      ctx.strokeStyle = 'rgba(232,214,176,0.85)'; ctx.lineWidth = H * 0.006; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + bw, by); ctx.stroke();
      for (const it of this.items) if (it.type === 'lantern') { const x = bx + bw * it.z / this.lv.len; rStamp(trLanternSpr(), x, by - H * 0.02, H * 0.05, it.st === 'got' ? 1 : it.st === 'miss' ? 0.25 : 0.6); }
      ctx.fillStyle = '#ff5a8a'; ctx.beginPath(); ctx.arc(bx + bw * k, by, H * 0.013, 0, TAU); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      rText(`${this.lv.name} · ${Math.floor(this.z)} / ${this.lv.len} m`, bx + bw / 2, by - H * 0.045, H * 0.022, '#ffffff', 'center', 800);
    }
    // lean hint + challenge prompts
    if (this.state === 'walk') {
      const a = Math.abs(this.th);
      if (a > 0.2) { const side = -Math.sign(this.th), x = this.ropeX(0) + side * H * 0.3, y = trFY() - H * 0.22, al = clamp((a - 0.2) / 0.25, 0.35, 1) * (0.7 + 0.3 * Math.sin(sceneT * 12)); ctx.globalAlpha = al; ctx.save(); ctx.translate(x, y); ctx.scale(side, 1); ctx.fillStyle = a > TR_DANGER ? '#ff5a5a' : '#ffd23f'; ctx.beginPath(); ctx.moveTo(H * 0.07, 0); ctx.lineTo(0, -H * 0.06); ctx.lineTo(0, -H * 0.025); ctx.lineTo(-H * 0.06, -H * 0.025); ctx.lineTo(-H * 0.06, H * 0.025); ctx.lineTo(0, H * 0.025); ctx.lineTo(0, H * 0.06); ctx.closePath(); ctx.fill(); ctx.restore(); rText('LEAN', x, y + H * 0.09, Math.round(H * 0.035), a > TR_DANGER ? '#ff8a8a' : '#ffe68a', 'center', 900); ctx.globalAlpha = 1; }
      const it = this.items.find(i => i.st === 'wait' && i.type !== 'zone' && i.z - this.z < 7 && i.z - this.z > -1.5) || this.items.find(i => i.type === 'zone' && i.z - this.z < 4 && i.z + 6 - this.z > 0);
      if (it) {
        const d = it.z - this.z, map = { lantern:['REACH UP!', 'grab the lantern', '#ffd23f'], knot:['STEP OVER!', 'lift a knee high', '#9be36f'], bird:['DUCK!', 'squat down low', '#7fe6ff'], zone:['ARMS OUT!', 'sparkle zone — hold your wings out', '#7fe6ff'] }[it.type];
        const y = H * 0.36, pul = 1 + 0.06 * Math.sin(sceneT * 10), cl = it.type === 'zone' ? 1 : clamp(1 - d / 7, 0, 1);
        ctx.save(); ctx.translate(W / 2, y); ctx.scale(pul, pul); bbText(map[0], 0, 0, H * 0.07, ['#ffffff', map[2]]); ctx.restore();
        rText(map[1], W / 2, y + H * 0.05, Math.round(H * 0.026), '#ffffff', 'center', 800);
        if (it.type !== 'zone') { ctx.strokeStyle = map[2]; ctx.lineWidth = H * 0.008; ctx.beginPath(); ctx.arc(W / 2, y + H * 0.105, H * 0.025, -Math.PI / 2, -Math.PI / 2 + TAU * cl); ctx.stroke(); }
      }
      if (this.levelsDone === 0 && this.lvTime < 8 && this.arms < 0.4) rText('Tip: hold your arms out wide like wings — you\'ll wobble much less', W / 2, H * 0.31, Math.round(H * 0.026), '#bfefff', 'center', 800);
    }
    // banners
    for (const f of this.fx) if (f.k === 'banner') {
      const t = f.max - f.life, a = Math.min(1, f.life * 2.5, t * 6), sc = t < 0.15 ? 0.6 + t / 0.15 * 0.5 : 1.1 - Math.min(0.1, (t - 0.15) * 0.3), y = H * 0.48;
      ctx.globalAlpha = a; const bw = Math.min(W * 0.8, H * 1.4); rGlass(W / 2 - bw / 2, y - H * 0.07, bw, H * 0.15, H * 0.04, f.red ? 'rgba(80,10,20,0.6)' : 'rgba(16,14,40,0.6)');
      ctx.save(); ctx.translate(W / 2, y - H * 0.015); ctx.scale(sc, sc); bbText(f.text, 0, 0, H * 0.06 * fk, f.gold ? ['#fffbe0', '#ffd23f', '#ff8a1a'] : f.red ? ['#ffffff', '#ff5a6e'] : ['#ffffff', '#ffb86a']); ctx.restore();
      rText(f.sub, W / 2, y + H * 0.045, Math.round(H * 0.026), '#ffffff', 'center', 800); ctx.globalAlpha = 1;
    }
    if (this.state === 'ready') {
      rGlass(W * 0.18, H * 0.28, W * 0.64, H * 0.4, H * 0.04, tint);
      bbText('Stand tall, arms down', W / 2, H * 0.35, H * 0.06 * fk, ['#ffffff', '#ffb86a']);
      rText('When the walker tips one way, lean your body the OTHER way', W / 2, H * 0.43, Math.round(H * 0.028), '#ffffff', 'center', 800);
      rText('Arms out wide = steadier · watch for gust arrows', W / 2, H * 0.48, Math.round(H * 0.028), '#bfefff', 'center', 800);
      if (this.mode === 'classic') rText('Reach up for lanterns · lift a knee over knots · squat under birds', W / 2, H * 0.53, Math.round(H * 0.026), '#ffe68a', 'center', 800);
      const k = clamp(this.stateT / 3.4, 0, 1); roundRect(W * 0.35, H * 0.6, W * 0.3, H * 0.014, H * 0.007); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fill(); roundRect(W * 0.35, H * 0.6, W * 0.3 * k, H * 0.014, H * 0.007); ctx.fillStyle = this.M.col; ctx.fill();
    }
  },
  draw(now){
    ctx.save();
    if (this.shake > 0) ctx.translate(rand(-1, 1) * this.shake * H * 0.012, rand(-1, 1) * this.shake * H * 0.012);
    this.drawWorld();
    this.drawGust();
    if (this.state !== 'pick') this.drawWalker();
    this.drawFx();
    ctx.restore();
    if (this.flash > 0) { ctx.fillStyle = `rgba(${this.flashCol},${this.flash * 0.35})`; ctx.fillRect(0, 0, W, H); }
    if (this.state === 'walk' && Math.abs(this.th) > TR_DANGER) { ctx.globalAlpha = clamp((Math.abs(this.th) - TR_DANGER) / 0.3, 0, 1) * 0.5; ctx.drawImage(rVignette(true), 0, 0); ctx.globalAlpha = 1; }
    if (this.state === 'pick') {
      ctx.fillStyle = 'rgba(8,6,24,0.35)'; ctx.fillRect(0, 0, W, H);
      bbText('TIGHTROPE', W / 2, H * 0.12, H * 0.1, ['#ffffff', '#ffd23f', '#ff8a5a']);
      rText('Lean to balance · arms out like wings · cross five sky-high ropes', W / 2, H * 0.19, Math.round(H * 0.03), '#ffffff', 'center', 700);
      drawButtons(this.pickButtons); drawCursors(); drawMotionBadge(); return;
    }
    this.drawHud();
    drawMotionBadge();
  },
});
