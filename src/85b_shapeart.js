/* =====================================================================
   SHAPE FIT — ART, EFFECTS & SOUND (v13). Rules stay in 85_shape.js.
   A neon tunnel, glossy walls that shatter when you fit through, a body outline that turns green as you match.
   ===================================================================== */
const sSnd = {
  approach(){ zNoiseBurst(1.6, 0.05, 'bandpass', 180, { to:900, q:1.5, att:1.2 }); zTone(70, 1.4, 'sawtooth', 0.02, { to:110, att:1.0, filt:['lowpass', 300, 1] }); },
  lock(){ zTone(1047, 0.25, 'sine', 0.06, { att:0.003 }); zTone(1568, 0.3, 'sine', 0.045, { att:0.003, delay:0.04 }); zNoiseBurst(0.1, 0.03, 'highpass', 7000, { att:0.005 }); },
  pass(perfect){
    zTone(90, 0.3, 'sine', 0.25, { to:40, att:0.002 }); zNoiseBurst(0.5, 0.15, 'bandpass', 600, { to:3000, att:0.02 });   // whoosh through the hole
    zNoiseBurst(0.6, 0.12, 'highpass', 3500, { att:0.002, delay:0.03 }); for (let k = 0; k < 9; k++) zTone(rand(2500, 7000), 0.15, 'sine', 0.018, { delay:0.03 + k * 0.03, to:rand(1500, 4000), pan:rand(-0.8, 0.8) });   // shattering wall
    if (perfect) [0, 4, 7, 12, 16].forEach((s, i) => zTone(1047 * Math.pow(2, s / 12), 0.3, 'triangle', 0.04, { delay:0.12 + i * 0.05, att:0.003 }));
  },
  fail(){ zTone(60, 0.5, 'sine', 0.4, { to:30, att:0.002 }); zNoiseBurst(0.5, 0.35, 'lowpass', 500, { att:0.002 }); zNoiseBurst(0.15, 0.12, 'bandpass', 2000, { att:0.002 }); zTone(196, 0.22, 'square', 0.04, { delay:0.12, filt:['lowpass', 1500, 1] }); zTone(147, 0.4, 'square', 0.04, { delay:0.32, filt:['lowpass', 1500, 1] }); },
  combo(n){ [0, 4, 7, 12].forEach((s, i) => zTone(659 * Math.pow(2, (s + Math.min(n, 12)) / 12), 0.2, 'triangle', 0.04, { delay:i * 0.05, att:0.003 })); },
  wave(){ [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.38]].forEach(([f, d]) => zTone(f, 0.7, 'sawtooth', 0.03, { delay:d, att:0.01, filt:['lowpass', 2500, 1] })); zNoiseBurst(1.5, 0.06, 'bandpass', 1300, { q:0.5, att:0.2, delay:0.3 }); },
  count(n){ zTone(n === 1 ? 880 : 587, 0.18, 'triangle', 0.08, { att:0.003 }); zTone(n === 1 ? 1760 : 1175, 0.12, 'sine', 0.03, { att:0.003 }); },
  go(){ [523, 784, 1047].forEach(f => zTone(f, 0.5, 'sawtooth', 0.025, { att:0.01, filt:['lowpass', 3000, 1] })); zNoiseBurst(0.6, 0.08, 'bandpass', 500, { to:3500, att:0.02 }); },
};
const SHAPE_NEON = ['91,140,255', '255,90,170', '63,230,160', '255,170,60', '180,110,255'];

// glossier wall textures: bevelled panel, inner glow grid, glowing rim round the hole
function shapeTexture2(pose, idx){
  const key = 'v13' + pose.id + (idx % SHAPE_WALLS.length);
  if (shapeTexCache[key]) return shapeTexCache[key];
  const c = document.createElement('canvas'); c.width = SHAPE_TW; c.height = SHAPE_TH; const g = c.getContext('2d');
  const [c1, c2] = SHAPE_WALLS[idx % SHAPE_WALLS.length], neon = SHAPE_NEON[idx % SHAPE_NEON.length];
  roundRect2(g, 0, 0, SHAPE_TW, SHAPE_TH, 30); g.fillStyle = pGrad(g, 0, 0, 0, SHAPE_TH, [[0, c1], [1, c2]]); g.fill();
  g.save(); roundRect2(g, 0, 0, SHAPE_TW, SHAPE_TH, 30); g.clip();
  // hex panel pattern
  g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 2; const hr = 36;
  for (let y = 0, row = 0; y < SHAPE_TH + hr; y += hr * 1.5, row++) for (let x = (row % 2) * hr * 0.866; x < SHAPE_TW + hr; x += hr * 1.732) { g.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; g.lineTo(x + Math.cos(a) * hr, y + Math.sin(a) * hr); } g.closePath(); g.stroke(); }
  g.fillStyle = pGrad(g, 0, 0, SHAPE_TW, SHAPE_TH, [[0, 'rgba(255,255,255,0.18)'], [0.4, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.25)']]); g.fillRect(0, 0, SHAPE_TW, SHAPE_TH);
  // hazard stripes along the bottom
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, SHAPE_TH - 34, SHAPE_TW, 34); g.fillStyle = 'rgba(255,210,60,0.75)'; for (let x = -40; x < SHAPE_TW; x += 60) { g.beginPath(); g.moveTo(x, SHAPE_TH); g.lineTo(x + 30, SHAPE_TH); g.lineTo(x + 60, SHAPE_TH - 34); g.lineTo(x + 30, SHAPE_TH - 34); g.closePath(); g.fill(); }
  g.restore();
  // bevel + neon edge
  g.lineWidth = 14; g.strokeStyle = 'rgba(0,0,0,0.35)'; roundRect2(g, 7, 7, SHAPE_TW - 14, SHAPE_TH - 14, 26); g.stroke();
  g.lineWidth = 6; g.strokeStyle = `rgba(${neon},1)`; g.shadowColor = `rgba(${neon},1)`; g.shadowBlur = 18; roundRect2(g, 12, 12, SHAPE_TW - 24, SHAPE_TH - 24, 22); g.stroke(); g.shadowBlur = 0;
  g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.5)'; roundRect2(g, 3, 3, SHAPE_TW - 6, SHAPE_TH - 6, 28); g.stroke();
  // the hole: glowing rim, then cut out
  const fy = SHAPE_TH * 0.94, h = SHAPE_TH * 0.8;
  g.shadowColor = 'rgba(255,255,255,0.9)'; g.shadowBlur = 24; drawSil(g, SHAPE_TW / 2, fy, h, pose.P, 'rgba(255,255,255,0.95)', 26); g.shadowBlur = 0;
  drawSil(g, SHAPE_TW / 2, fy, h, pose.P, `rgba(${neon},1)`, 14);
  g.globalCompositeOperation = 'destination-out'; drawSil(g, SHAPE_TW / 2, fy, h, pose.P, '#000', 0); g.globalCompositeOperation = 'source-over';
  shapeTexCache[key] = c; return c;
}
// the hole on its own (for the green "you fit!" glow)
const shapeHoleCache = {};
function shapeHole(pose){
  if (shapeHoleCache[pose.id]) return shapeHoleCache[pose.id];
  const c = document.createElement('canvas'); c.width = SHAPE_TW / 2; c.height = SHAPE_TH / 2; const g = c.getContext('2d'); g.scale(0.5, 0.5);
  drawSil(g, SHAPE_TW / 2, SHAPE_TH * 0.94, SHAPE_TH * 0.8, pose.P, '#ffffff', 10);
  return (shapeHoleCache[pose.id] = c);
}

Object.assign(scenes.shape, {
  sfInit(){ if (!this.fx) this.fx = []; },
  stepSf(dt){
    if (!this.fx) this.fx = [];
    for (const f of this.fx) { f.life -= dt; if (f.vx !== undefined) { f.x += f.vx * dt; f.y += f.vy * dt; if (f.g) f.vy += f.g * dt; } if (f.vr) f.rot += f.vr * dt; }
    this.fx = this.fx.filter(f => f.life > 0);
    this.mS = (this.mS || 0) + (((this.cur && this.cur.matching) ? 1 : (this.cur && this.cur.z < 34 ? this.matchS || 0 : 0)) - (this.mS || 0)) * Math.min(1, dt * 10);
  },
  wallRect(w){
    const s = w.z >= 0 ? 1 / (1 + w.z * 0.09) : 1 + (-w.z) * 0.09, HOR = H * 0.4;
    const fk = Math.min(1, W * 0.96 / (H * 0.86 * SHAPE_TW / SHAPE_TH)), bh = H * 0.86 * s * fk, bw = bh * SHAPE_TW / SHAPE_TH, bottom = w.z >= 0 ? HOR + (H * 0.97 - HOR) * s : H * 0.97 + (-w.z) * H * 0.05;
    return { x:W / 2 - bw / 2, y:bottom - bh, w:bw, h:bh, s, bottom };
  },
  shatter(w, good){
    const r = this.wallRect(w), [c1, c2] = SHAPE_WALLS[w.tex % SHAPE_WALLS.length], n = good ? 26 : 14;
    for (let k = 0; k < n; k++) {
      const x = r.x + Math.random() * r.w, y = r.y + Math.random() * r.h, sz = r.h * rand(0.05, 0.13), pts = []; for (let j = 0; j < 3 + (k % 3); j++) { const a = j / (3 + (k % 3)) * TAU + rand(-0.3, 0.3); pts.push([Math.cos(a) * sz * rand(0.5, 1), Math.sin(a) * sz * rand(0.5, 1)]); }
      const dx = x - W / 2, dy = y - H * 0.5, d = Math.hypot(dx, dy) || 1, sp = good ? H * rand(1.2, 2.4) : H * rand(0.2, 0.6);
      this.fx.push({ k:'shard', x, y, vx:dx / d * sp, vy:dy / d * sp - (good ? H * 0.3 : 0), g:H * (good ? 1.2 : 2.2), rot:rand(0, TAU), vr:rand(-9, 9), pts, c:Math.random() < 0.5 ? c1 : c2, life:good ? 0.9 : 1.1, max:1.1, grow:good ? 1.5 : 1 });
    }
    if (good) { this.fx.push({ k:'burst', x:W / 2, y:H * 0.5, life:0.45, max:0.45 }); for (let k = 0; k < 24; k++) { const a = rand(0, TAU), v = H * rand(0.6, 1.6); this.fx.push({ k:'spark', x:W / 2 + rand(-0.15, 0.15) * W, y:H * rand(0.3, 0.7), vx:Math.cos(a) * v, vy:Math.sin(a) * v, life:rand(0.3, 0.6), max:0.6, c:pick(['#ffffff', '#7fe6ff', '#ffe14a', '#4fd27a']) }); } }
    else this.fx.push({ k:'crack', x:W / 2, y:H * 0.45, life:1.0, max:1.0, seed:Math.floor(Math.random() * 999) });
  },
  drawBG(){
    const HOR = H * 0.4, t = this.t || sceneT, neon = SHAPE_NEON[((this.wave || 1) - 1) % SHAPE_NEON.length];
    ctx.drawImage(cachedLayer('shapebg2', g => {
      g.fillStyle = pGrad(g, 0, 0, 0, H, [[0, '#05061a'], [0.4, '#141a4a'], [0.41, '#0d1138'], [1, '#03040f']]); g.fillRect(0, 0, W, H);
      g.fillStyle = pRad(g, W / 2, HOR, 0, W / 2, HOR, W * 0.6, [[0, 'rgba(170,190,255,0.45)'], [0.3, 'rgba(120,140,255,0.12)'], [1, 'rgba(120,140,255,0)']]); g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(150,170,255,0.2)'; g.lineWidth = 2;
      for (let i = -9; i <= 9; i++) { g.beginPath(); g.moveTo(W / 2 + i * W * 0.012, HOR); g.lineTo(W / 2 + i * W * 0.22, H); g.stroke(); g.beginPath(); g.moveTo(W / 2 + i * W * 0.012, HOR); g.lineTo(W / 2 + i * W * 0.22, 0); g.stroke(); }
      g.fillStyle = pRad(g, W / 2, H * 0.5, H * 0.4, W / 2, H * 0.5, Math.hypot(W, H) * 0.6, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.6)']]); g.fillRect(0, 0, W, H);
    }), 0, 0);
    const dist = this.dist || sceneT * 6;
    // portal frames rushing past
    ctx.lineWidth = 2;
    for (let k = 0; k < 9; k++) {
      const z = ((k * 6 - dist % 6) + 6) % 54, s = 1 / (1 + z * 0.09), a = Math.min(1, s * 1.6) * (z < 2 ? z / 2 : 1);
      const hw = W * 0.62 * s, hh = (H * 0.97 - HOR) * s, cy = HOR, x0 = W / 2 - hw, x1 = W / 2 + hw, yB = cy + hh, yT = cy - hh * 1.05;
      ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${neon},${0.55 * a})`; ctx.lineWidth = Math.max(1.5, 5 * s); ctx.beginPath(); ctx.moveTo(x0, yB); ctx.lineTo(x0, yT); ctx.lineTo(x1, yT); ctx.lineTo(x1, yB); ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${0.35 * a})`; ctx.lineWidth = Math.max(1, 1.5 * s); ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
    }
    // floor grid
    ctx.strokeStyle = `rgba(${neon},0.35)`; ctx.lineWidth = 2;
    for (let k = 0; k < 14; k++) { const z = ((k * 4 - dist % 4) + 4) % 56, s = 1 / (1 + z * 0.09), y = HOR + (H * 0.97 - HOR) * s; ctx.globalAlpha = Math.min(1, s * 1.4); ctx.beginPath(); ctx.moveTo(W / 2 - W * 0.8 * s, y); ctx.lineTo(W / 2 + W * 0.8 * s, y); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // particles streaming from the vanishing point
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(200,220,255,0.6)'; ctx.lineWidth = Math.max(1, H * 0.002);
    for (let n = 0; n < 30; n++) { const an = rHash(n + 7) * TAU, ph = (t * 0.6 + rHash(n + 31)) % 1, r1 = H * (0.05 + ph * ph * 0.9), r2 = r1 * 1.12; ctx.globalAlpha = ph * 0.7; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(an) * r1 * 1.5, HOR + Math.sin(an) * r1); ctx.lineTo(W / 2 + Math.cos(an) * r2 * 1.5, HOR + Math.sin(an) * r2); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  },
  drawWall(w){
    const r = this.wallRect(w);
    let a = 1; if (w.done) a = w.done === 'pass' ? 0 : clamp(1 - w.fade / 0.7, 0, 1); else if (w.z > 40) a = clamp((50 - w.z) / 10, 0, 1);
    if (a <= 0) return;
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(W / 2, r.bottom, r.w * 0.5, r.h * 0.03, 0, 0, TAU); ctx.fill();
    // a little depth: a darker copy behind the wall
    const d = r.h * 0.025; ctx.globalAlpha = a * 0.6; ctx.drawImage(shapeTexture2(w.pose, w.tex), r.x + d, r.y - d, r.w, r.h); ctx.globalAlpha = a;
    ctx.drawImage(shapeTexture2(w.pose, w.tex), r.x, r.y, r.w, r.h);
    if (!w.done && w === this.cur && w.z < 34) {
      const m = this.mS || 0, pulse = 0.6 + 0.4 * Math.sin(sceneT * 12);
      if (m > 0.05) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * (w.matching ? 0.55 * pulse + 0.2 : m * 0.35); ctx.drawImage(shapeHole(w.pose), r.x, r.y, r.w, r.h); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a; }
      ctx.lineWidth = Math.max(3, 9 * r.s); ctx.strokeStyle = w.matching ? `rgba(79,210,122,${0.7 + 0.3 * pulse})` : `rgba(255,255,255,${0.25 + 0.4 * m})`; roundRect(r.x, r.y, r.w, r.h, 30 * r.s); ctx.stroke();
    }
    if (w.done === 'fail') { ctx.fillStyle = 'rgba(255,60,80,0.4)'; roundRect(r.x, r.y, r.w, r.h, 30 * r.s); ctx.fill(); }
    ctx.globalAlpha = 1;
  },
  drawSfFx(){
    for (const f of this.fx || []) {
      const u = clamp(f.life / f.max, 0, 1), k = 1 - u;
      if (f.k === 'shard') { ctx.globalAlpha = Math.min(1, u * 2); ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.scale(1 + k * (f.grow - 1), 1 + k * (f.grow - 1)); ctx.beginPath(); f.pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = f.c; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); }
      else if (f.k === 'spark') { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u; ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(f.x, f.y, H * 0.006, 0, TAU); ctx.fill(); rStamp(rGlowSpr('220,240,255'), f.x, f.y, H * 0.04, u * 0.5); ctx.globalCompositeOperation = 'source-over'; }
      else if (f.k === 'burst') { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u; ctx.fillStyle = pRad(ctx, f.x, f.y, 0, f.x, f.y, H * (0.2 + k * 0.8), [[0, 'rgba(255,255,255,0.8)'], [0.4, 'rgba(120,255,180,0.35)'], [1, 'rgba(120,255,180,0)']]); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
      else if (f.k === 'crack') { const R = mulberry32(f.seed); ctx.globalAlpha = Math.min(1, u * 2) * 0.9; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = H * 0.004; for (let i = 0; i < 11; i++) { let x = f.x, y = f.y, an = R() * TAU; ctx.beginPath(); ctx.moveTo(x, y); for (let j = 0; j < 5; j++) { an += (R() - 0.5) * 0.8; const l = H * (0.04 + R() * 0.09); x += Math.cos(an) * l; y += Math.sin(an) * l; ctx.lineTo(x, y); } ctx.stroke(); } }
      else if (f.k === 'stamp') { const sc = k < 0.12 ? 1.7 - k / 0.12 * 0.7 : 1; ctx.globalAlpha = Math.min(1, u * 3); ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(-0.06); ctx.scale(sc, sc); rText(f.txt, 0, 0, Math.min(H * 0.08, W * 0.08), f.col, 'center', 900); ctx.restore(); }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  },
  draw(){
    ctx.save();
    if (this.shake > 0) ctx.translate(rand(-1, 1) * this.shake * H * 0.012, rand(-1, 1) * this.shake * H * 0.012);
    this.drawBG();
    if (this.state === 'check') this.drawCheck();
    else if (this.state === 'cal') this.drawCal();
    else {
      for (const w of [...this.walls].sort((a, b) => b.z - a.z)) this.drawWall(w);
      const fk = Math.min(1, W * 0.96 / (H * 0.86 * SHAPE_TW / SHAPE_TH)), bh = H * 0.86 * fk, box = [W / 2 - bh / 1.03 / 2, H * 0.97 - bh, bh / 1.03, bh];
      const m = this.mS || 0, col = this.cur && this.cur.matching ? '#4fd27a' : m > 0.6 ? '#ffe14a' : m > 0.3 ? '#ff9a3f' : '#ff5d6c';
      drawGhostNeon(box, this.cur && this.cur.z < 34 ? col : '#7ab8ff', 0.95);
      if (!(motionLive() && I.present)) text(motionLive() ? 'I can’t see you' : 'Keyboard mode: tap SPACE to hold the pose', W / 2, H * 0.55, H * 0.03, '#ffc24a', 'center', 700);
      this.drawSfFx();
      this.drawHUD();
    }
    drawParts(this.parts); drawPops(this.pops);
    ctx.restore();
    if (this.red) { ctx.fillStyle = pRad(ctx, W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.7, [[0, 'rgba(255,0,0,0)'], [1, `rgba(200,0,0,${0.55 * this.red})`]]); ctx.fillRect(0, 0, W, H); }
    if (this.flash) { ctx.fillStyle = `rgba(255,255,255,${this.flash * 0.3})`; ctx.fillRect(0, 0, W, H); }
    if (this.state === 'check') drawButtons(this.buttons);
    if (this.state === 'play' && !this.vs) drawButtons([this.quit]);
    if (this.state === 'count') {
      const n = Math.max(1, 3 - Math.floor(this.stateT)), k = 1 - (this.stateT % 1), R = H * 0.13;
      ctx.lineWidth = H * 0.014; ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.arc(W / 2, H * 0.5, R, 0, TAU); ctx.stroke();
      ctx.strokeStyle = '#7fe6ff'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(W / 2, H * 0.5, R, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();
      text(String(n), W / 2, H * 0.5, H * (0.15 + 0.05 * k), '#fff'); rText('Get ready to pose!', W / 2, H * 0.27, H * 0.05, '#ffe14a', 'center', 900);
    }
  },
  drawHUD(){
    const fk = Math.min(1, W / (H * 1.25)), pw = Math.min(W * 0.3, H * 0.42);
    rGlass(W * 0.025, H * 0.03, pw, H * 0.2, H * 0.025);
    rText('SCORE', W * 0.045, H * 0.06, H * 0.02, 'rgba(255,255,255,0.7)', 'left', 800);
    text(String(this.score), W * 0.045, H * 0.1, H * 0.055 * fk, '#fff', 'left');
    rText('Best ' + Math.max(this.best, this.score), W * 0.025 + pw - H * 0.02, H * 0.06, H * 0.02, '#c9d2ff', 'right', 700);
    rText(`WAVE ${this.wave}`, W * 0.045, H * 0.155, H * 0.024, '#ffe14a', 'left', 900);
    for (let i = 0; i < 5; i++) { const x = W * 0.045 + H * (0.12 + i * 0.035), y = H * 0.155; ctx.beginPath(); ctx.arc(x, y, H * 0.011, 0, TAU); ctx.fillStyle = i < this.waveWalls ? '#4fd27a' : 'rgba(255,255,255,0.2)'; ctx.fill(); }
    if (this.combo >= 2) { ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,140,40'), W * 0.045 + H * 0.08, H * 0.2, H * 0.2, 0.35); ctx.globalCompositeOperation = 'source-over'; rText(`🔥 ${this.combo} in a row`, W * 0.045, H * 0.2, H * 0.026, '#ff9a3f', 'left', 900); }
    for (let i = 0; i < 3; i++) { const on = i < this.lives, x = W - H * (0.06 + (2 - i) * 0.075), y = H * 0.07; if (on) { ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,60,100'), x, y, H * 0.1, 0.3); ctx.globalCompositeOperation = 'source-over'; } rStamp(rHeartSpr(on), x, y, H * 0.12); }
    const c = this.cur;
    if (c && c.z < 40) {
      const bw = Math.min(W * 0.5, H * 0.75), bx = W / 2 - bw / 2, m = this.mS || 0;
      rGlass(bx, H * 0.025, bw, H * 0.135, H * 0.03, c.matching ? 'rgba(20,90,50,0.55)' : 'rgba(16,22,52,0.5)');
      text(c.pose.name, W / 2, H * 0.065, Math.min(H * 0.05, bw / 13), c.matching ? '#4fd27a' : '#fff');
      const mw = bw * 0.8, mx = W / 2 - mw / 2, my = H * 0.1; roundRect(mx, my, mw, H * 0.02, H * 0.01); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill();
      roundRect(mx, my, Math.max(H * 0.02, mw * m), H * 0.02, H * 0.01); ctx.fillStyle = pGrad(ctx, mx, 0, mx + mw, 0, [[0, '#ff5d6c'], [0.5, '#ffe14a'], [1, '#4fd27a']]); ctx.fill();
      rText(c.matching ? (c.hold >= 0.2 ? 'LOCKED IN — hold it!' : 'Yes! Hold…') : `match ${Math.round(m * 100)}%`, W / 2, H * 0.142, H * 0.022, '#ffffff', 'center', 800);
    }
    if (this.msg) { ctx.globalAlpha = clamp(1.8 - this.msg.age, 0, 1); rGlass(W * 0.2, H * 0.89, W * 0.6, H * 0.07, H * 0.03, 'rgba(120,10,30,0.55)'); text(this.msg.text, W / 2, H * 0.925, Math.min(H * 0.036, W * 0.04), '#ffd0d0', 'center', 800); ctx.globalAlpha = 1; }
    if (this.msgBig) { ctx.globalAlpha = clamp(2.4 - this.msgBig.age, 0, 1); const sc = this.msgBig.age < 0.15 ? 1.5 - this.msgBig.age / 0.15 * 0.5 : 1; ctx.save(); ctx.translate(W / 2, H * 0.3); ctx.scale(sc, sc); text(this.msgBig.text, 0, 0, Math.min(H * 0.055, W * 0.055), '#4fd27a', 'center', 900); ctx.restore(); ctx.globalAlpha = 1; }
  },
});
// sound + effect hooks around the rules
(function(){
  const S = scenes.shape, baseUpdate = S.update, baseJudge = S.judge, baseSpawn = S.spawn;
  S.update = function(dt){
    this.stepSf(dt);
    const st = this.state, c0 = this.count, ding = this.cur && this.cur.ding;
    baseUpdate.call(this, dt);
    if (st === 'count' && this.state === 'count' && this.count !== c0) sSnd.count(this.count);
    if (st === 'count' && this.state === 'play') sSnd.go();
    if (this.cur && this.cur.ding && !ding) sSnd.lock();
  };
  S.judge = function(w){
    const combo0 = this.combo, wave0 = this.wave;
    baseJudge.call(this, w);
    const pass = w.done === 'pass', perfect = pass && w.maxHold >= 0.9;
    this.shatter(w, pass);
    if (pass) { sSnd.pass(perfect); if (this.combo >= 3 && this.combo % 3 === 0) sSnd.combo(this.combo); }
    else sSnd.fail();
    if (this.wave !== wave0) sSnd.wave();
  };
  S.spawn = function(){ baseSpawn.call(this); sSnd.approach(); const w = this.walls[this.walls.length - 1]; if (w && (!this.vs || this.vs.pl === 0)) setTimeout(() => Voice.say(w.pose.name.replace('—', ','), false), 600); };
  const baseEnter = S.enter; S.enter = function(d){ this.fx = []; this.mS = 0; baseEnter.call(this, d); };
  const baseExit = S.exit; S.exit = function(){ Voice.stop(); baseExit.call(this); };
})();
