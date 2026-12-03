/* =====================================================================
   FRUIT SLASH — EFFECTS, BLADES, HUD & SOUND (v14). Rules stay in 40_fruit.js.
   ===================================================================== */
const frSnd = {
  swoosh(sp, x){ const v = clamp(sp / (SLICE_SPEED * 2.5), 0.4, 1), p = clamp(x / W * 2 - 1, -0.9, 0.9); zNoiseBurst(0.2, 0.09 * v, 'bandpass', 600, { to:2600, q:1.3, att:0.015, pan:p }); zNoiseBurst(0.12, 0.03 * v, 'highpass', 6000, { att:0.01, delay:0.03, pan:p }); },
  slice(n, r, x){
    const p = clamp(x / W * 2 - 1, -0.9, 0.9), big = clamp(r / (H * 0.06), 0.7, 2.5), up = 1 + Math.min(8, n - 1) * 0.06;
    zNoiseBurst(0.035, 0.12, 'highpass', 3500, { att:0.001, pan:p });                                               // the blade bites
    zNoiseBurst(0.16, 0.22, 'bandpass', 1400 * up / big, { to:420 / big, q:2.2, att:0.003, pan:p });               // wet squelch
    zNoiseBurst(0.3, 0.12, 'lowpass', 900, { att:0.01, delay:0.03, pan:p });                                       // juice splash
    zTone(260 * up / Math.sqrt(big), 0.09, 'sine', 0.07, { to:120, att:0.002, pan:p });
    for (let k = 0; k < 3; k++) zNoiseBurst(0.04, 0.04, 'bandpass', rand(2500, 5000), { q:3, delay:0.06 + k * 0.05 + rand(0, 0.03), att:0.002, pan:p });   // droplets pattering
  },
  launch(x, bomb, giant){ const p = clamp(x / W * 2 - 1, -0.9, 0.9); zTone(giant ? 70 : 130, 0.14, 'sine', giant ? 0.14 : 0.06, { to:giant ? 40 : 70, att:0.003, pan:p }); zNoiseBurst(0.3, 0.035, 'bandpass', 300, { to:1300, q:1, att:0.05, pan:p }); if (bomb) zNoiseBurst(1.0, 0.035, 'highpass', 5500, { att:0.05, pan:p }); },
  bomb(){ zTone(65, 0.9, 'sine', 0.5, { to:25, att:0.002 }); zNoiseBurst(1.0, 0.5, 'lowpass', 600, { to:120, att:0.002 }); zNoiseBurst(0.25, 0.2, 'bandpass', 1800, { att:0.002 }); for (let k = 0; k < 8; k++) zNoiseBurst(0.04, 0.08, 'bandpass', rand(1500, 5000), { q:2, delay:0.1 + k * rand(0.04, 0.09), att:0.002, pan:rand(-0.8, 0.8) }); zTone(3300, 1.4, 'sine', 0.012, { att:0.05, delay:0.15 }); },
  miss(){ zTone(95, 0.22, 'sine', 0.18, { to:48, att:0.002 }); zTone(220, 0.25, 'triangle', 0.05, { to:140, delay:0.04 }); },
  combo(n){ const base = 523 * Math.pow(2, Math.min(n, 10) / 24); [0, 4, 7, 12, 16, 19].slice(0, Math.min(6, n + 1)).forEach((s, i) => zTone(base * Math.pow(2, s / 12), 0.3, 'triangle', 0.05, { delay:i * 0.055, att:0.003 })); zNoiseBurst(0.5, 0.05, 'bandpass', 500, { to:4000, att:0.04 }); },
  streak(){ [[659, 0], [784, 0.09], [1047, 0.18], [1319, 0.3]].forEach(([f, d]) => { zTone(f, 0.45, 'sawtooth', 0.025, { delay:d, att:0.01, filt:['lowpass', 2800, 1] }); zTone(f * 2, 0.3, 'sine', 0.015, { delay:d }); }); },
  gold(){ [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => zTone(1047 * Math.pow(2, s / 12), 0.35, 'sine', 0.04, { delay:i * 0.04, att:0.002 })); zNoiseBurst(0.6, 0.04, 'highpass', 7000, { att:0.02 }); },
  ice(){ [2093, 2637, 3136, 4186].forEach((f, i) => zTone(f * rand(0.98, 1.02), 1.2, 'sine', 0.025, { delay:i * 0.03, att:0.002, vib:[f * 0.004, 6] })); zNoiseBurst(0.2, 0.15, 'highpass', 4000, { att:0.001 }); zTone(1200, 0.8, 'sine', 0.04, { to:300, att:0.01 }); },
  heart(){ [523, 659, 784, 1047].forEach((f, i) => zTone(f, 0.7, 'sine', 0.05, { delay:i * 0.06, att:0.01 })); zNoiseBurst(0.4, 0.03, 'highpass', 7000, { att:0.02, delay:0.2 }); },
  frenzy(){ zTone(110, 0.9, 'sawtooth', 0.05, { to:880, att:0.05, filt:['lowpass', 2400, 1] }); for (const d of [0, 0.18, 0.36]) { zTone(90, 0.4, 'sine', 0.3, { to:42, delay:d, att:0.003 }); zNoiseBurst(0.12, 0.12, 'lowpass', 500, { delay:d, att:0.002 }); } zNoiseBurst(0.4, 0.1, 'bandpass', 3000, { q:4, att:0.005, delay:0.5 }); [523, 659, 784, 1047].forEach((f, i) => zTone(f, 0.6, 'square', 0.02, { delay:0.6 + i * 0.07, filt:['lowpass', 3000, 1] })); },
  giant(){ zTone(70, 0.6, 'sine', 0.4, { to:30, att:0.002 }); zNoiseBurst(0.9, 0.35, 'bandpass', 900, { to:200, q:1.2, att:0.005 }); zNoiseBurst(1.2, 0.15, 'lowpass', 700, { att:0.05, delay:0.1 }); [392, 494, 587, 784].forEach((f, i) => zTone(f, 0.8, 'triangle', 0.04, { delay:0.15 + i * 0.07 })); },
  giantHit(){ zTone(110, 0.25, 'sine', 0.3, { to:50, att:0.002 }); zNoiseBurst(0.18, 0.25, 'bandpass', 900, { to:300, q:2, att:0.002 }); zNoiseBurst(0.05, 0.1, 'highpass', 4000, { att:0.001 }); },
  tick(){ zTone(820, 0.08, 'triangle', 0.1, { att:0.001 }); zNoiseBurst(0.03, 0.06, 'bandpass', 2500, { att:0.001 }); },
  gong(v = 1){ for (const [r, a, d] of [[1, 0.12, 2.4], [1.48, 0.06, 1.8], [2.03, 0.05, 1.5], [2.7, 0.03, 1.2], [3.9, 0.02, 0.9]]) zTone(110 * r, d, 'sine', a * v, { att:0.005, vib:[r * 0.6, 4] }); zNoiseBurst(0.4, 0.08 * v, 'lowpass', 900, { att:0.002 }); },
  go(){ this.gong(1); zNoiseBurst(0.5, 0.1, 'bandpass', 500, { to:3500, att:0.02 }); },
  amb(stage){
    const p = rand(-0.9, 0.9);
    if (stage === 0) { const f = pick([1568, 1760, 2093, 2349, 2637]); for (let k = 0; k < 3; k++) zTone(f * pick([1, 1.25, 1.5]), 1.5, 'sine', 0.008, { delay:k * rand(0.15, 0.3), att:0.003, pan:p }); }   // wind chimes
    else if (stage === 1) rSnd.amb(0); else rSnd.amb(3);
  },
};

Object.assign(scenes.fruit, {
  frInit(){ Object.assign(this, { fx:[], fast:[false, false, false], ambS:rand(3, 6) }); },
  // juice: droplets along the cut, a mist puff, pulp chunks and (for melons) seeds
  juiceFx(it, ang, k = 1){
    const f = it.f, col = f.inner, rgb = hexRgb(col), nx = -Math.sin(ang), ny = Math.cos(ang), tx = Math.cos(ang), ty = Math.sin(ang);
    for (let i = 0; i < Math.round(26 * k); i++) { const side = Math.random() < 0.5 ? 1 : -1, sp = H * rand(0.4, 1.3) * Math.sqrt(k); this.fx.push({ k:'drop', x:it.x, y:it.y, vx:(nx * side * rand(0.4, 1) + tx * rand(-0.8, 0.8)) * sp + it.vx * 0.3, vy:(ny * side * rand(0.4, 1) + ty * rand(-0.8, 0.8)) * sp - H * 0.2, r:it.r * rand(0.06, 0.16), c:col, life:rand(0.5, 0.9), max:0.9, g:H * 1.6 }); }
    this.fx.push({ k:'mist', x:it.x, y:it.y, r0:it.r * 0.6, r1:it.r * 2.6 * Math.sqrt(k), rgb, life:0.45, max:0.45 });
    for (let i = 0; i < Math.round(6 * k); i++) this.fx.push({ k:'chunk', x:it.x + rand(-0.4, 0.4) * it.r, y:it.y + rand(-0.4, 0.4) * it.r, vx:rand(-1, 1) * H * 0.6, vy:-rand(0.2, 0.9) * H, w:it.r * rand(0.12, 0.25), c:col, c2:f.outer, rot:rand(0, TAU), vr:rand(-10, 10), life:1.0, max:1.0, g:H * 2 });
    if (f.seed) for (let i = 0; i < 6; i++) this.fx.push({ k:'seed', x:it.x, y:it.y, vx:rand(-1, 1) * H * 0.7, vy:-rand(0.2, 0.8) * H, r:it.r * 0.06, rot:rand(0, TAU), vr:rand(-12, 12), life:0.9, max:0.9, g:H * 2, c:f.seed });
    this.fx.push({ k:'glint', x:it.x, y:it.y, s:it.r * 3.2, life:0.25, max:0.25 });
  },
  sliceFx(it, ang){
    const sp = it.f.special;
    this.juiceFx(it, ang, sp === 'giant' ? 2.6 : 1);
    if (sp === 'gold') { for (let i = 0; i < 26; i++) { const a = rand(0, TAU), v = H * rand(0.3, 1.0); this.fx.push({ k:'star', x:it.x, y:it.y, vx:Math.cos(a) * v, vy:Math.sin(a) * v - H * 0.2, s:H * rand(0.03, 0.07), life:rand(0.6, 1.1), max:1.1, g:H * 0.6 }); } this.fx.push({ k:'ring', x:it.x, y:it.y, r0:it.r, r1:H * 0.35, rgb:'255,215,80', life:0.5, max:0.5 }); }
    if (sp === 'ice') { for (let i = 0; i < 20; i++) { const a = rand(0, TAU), v = H * rand(0.4, 1.2); this.fx.push({ k:'shard', x:it.x, y:it.y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, w:it.r * rand(0.15, 0.35), rot:rand(0, TAU), vr:rand(-10, 10), life:0.8, max:0.8, g:H * 1.2 }); } this.fx.push({ k:'ring', x:it.x, y:it.y, r0:it.r, r1:H * 0.6, rgb:'160,230,255', life:0.6, max:0.6 }); }
    if (sp === 'heart') for (let i = 0; i < 10; i++) this.fx.push({ k:'heart', x:it.x + rand(-1, 1) * it.r, y:it.y, vx:rand(-0.1, 0.1) * H, vy:-rand(0.2, 0.45) * H, s:H * rand(0.04, 0.07), life:rand(0.9, 1.4), max:1.4 });
    if (sp === 'frenzy') { this.fx.push({ k:'ring', x:it.x, y:it.y, r0:it.r, r1:H * 0.8, rgb:'190,130,255', life:0.6, max:0.6 }); for (let i = 0; i < 6; i++) this.fx.push({ k:'bolt', x:it.x, y:it.y, a:rand(0, TAU), l:H * rand(0.2, 0.4), life:0.3, max:0.3, seed:Math.floor(Math.random() * 999) }); }
    if (sp === 'giant') this.fx.push({ k:'ring', x:it.x, y:it.y, r0:it.r, r1:H * 0.7, rgb:'255,120,140', life:0.6, max:0.6 });
  },
  boomFx(it){
    this.fx.push({ k:'fireball', x:it.x, y:it.y, r:H * 0.38, life:0.55, max:0.55 });
    this.fx.push({ k:'ring', x:it.x, y:it.y, r0:it.r, r1:H * 0.9, rgb:'255,240,220', life:0.45, max:0.45 });
    for (let i = 0; i < 14; i++) this.fx.push({ k:'smoke', x:it.x + rand(-1, 1) * it.r, y:it.y + rand(-1, 1) * it.r, vx:rand(-0.15, 0.15) * H, vy:-rand(0.05, 0.25) * H, r:it.r * rand(0.8, 1.6), life:rand(1.0, 1.8), max:1.8 });
    for (let i = 0; i < 18; i++) { const a = rand(0, TAU), v = H * rand(0.6, 1.6); this.fx.push({ k:'debris', x:it.x, y:it.y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, w:it.r * rand(0.1, 0.3), rot:rand(0, TAU), vr:rand(-14, 14), life:rand(0.6, 1.0), max:1.0, g:H * 1.4 }); }
    for (let i = 0; i < 30; i++) { const a = rand(0, TAU), v = H * rand(0.5, 1.5); this.fx.push({ k:'ember', x:it.x, y:it.y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, life:rand(0.3, 0.7), max:0.7, g:H * 0.8 }); }
    this.splats.push({ x:it.x, y:it.y, r:it.r * 2.2, c:'#000000', life:1, rot:0, scorch:true });
  },
  missFx(it){ this.fx.push({ k:'missx', x:clamp(it.x, 60, W - 60), y:H * 0.93, life:0.8, max:0.8 }); },
  comboFx(n, x, y){ this.fx.push({ k:'combo', n, x:clamp(x, W * 0.2, W * 0.8), y:clamp(y - H * 0.1, H * 0.2, H * 0.75), life:1.3, max:1.3 }); },
  stepFruitFx(dt){
    if (!this.fx) this.frInit();
    for (const f of this.fx) { f.life -= dt; if (f.vx !== undefined) { f.x += f.vx * dt; f.y += f.vy * dt; if (f.g) f.vy += f.g * dt; if (f.k === 'smoke') { f.vx *= 1 - dt; f.r *= 1 + dt * 0.8; } } if (f.vr) f.rot += f.vr * dt; }
    this.fx = this.fx.filter(f => f.life > 0 && f.y < H + 80); if (this.fx.length > 500) this.fx = this.fx.slice(-500);
    // fizzing fuses
    for (const it of this.items) if (it.bomb && Math.random() < 0.7) this.fx.push({ k:'ember', x:it.x + it.r * 0.62, y:it.y - it.r * 1.38, vx:rand(-0.15, 0.15) * H, vy:-rand(0.05, 0.25) * H, life:rand(0.15, 0.35), max:0.35, g:H * 0.5 });
    // blade swooshes (with a little hysteresis per hand)
    for (const c of cursors()) { const fast = c.hd.speed > SLICE_SPEED; if (fast && !this.fast[c.k]) frSnd.swoosh(c.hd.speed, c.x); this.fast[c.k] = c.hd.speed > SLICE_SPEED * 0.7 ? (this.fast[c.k] || fast) : false; }
    if (this.state === 'play') { this.ambS -= dt; if (this.ambS <= 0) { this.ambS = rand(5, 10); frSnd.amb(this.stage); } }
  },
  drawFruitFx(){
    for (const f of this.fx) {
      const u = clamp(f.life / f.max, 0, 1), k = 1 - u;
      switch (f.k) {
        case 'drop': { ctx.globalAlpha = Math.min(1, u * 1.6); ctx.strokeStyle = f.c; ctx.fillStyle = f.c; ctx.lineCap = 'round'; ctx.lineWidth = f.r * 1.1; ctx.beginPath(); ctx.moveTo(f.x - f.vx * 0.012, f.y - f.vy * 0.012); ctx.lineTo(f.x, f.y); ctx.stroke(); ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(f.x - f.r * 0.3, f.y - f.r * 0.3, f.r * 0.35, 0, TAU); ctx.fill(); break; }
        case 'mist': ctx.globalAlpha = u * 0.5; rStamp(rGlowSpr(f.rgb), f.x, f.y, lerp(f.r1, f.r0, u) * 2); break;
        case 'chunk': case 'debris': case 'shard': { ctx.globalAlpha = Math.min(1, u * 2); ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.beginPath(); ctx.moveTo(-f.w, -f.w * 0.6); ctx.lineTo(f.w * 0.9, -f.w * 0.3); ctx.lineTo(f.w * 0.4, f.w * 0.7); ctx.lineTo(-f.w * 0.7, f.w * 0.5); ctx.closePath();
          ctx.fillStyle = f.k === 'debris' ? '#2a2c35' : f.k === 'shard' ? 'rgba(220,245,255,0.9)' : f.c; ctx.fill(); ctx.lineWidth = f.w * 0.25; ctx.strokeStyle = f.k === 'debris' ? '#ff8a3a' : f.k === 'shard' ? '#ffffff' : f.c2; ctx.stroke(); ctx.restore(); break; }
        case 'seed': ctx.globalAlpha = u; ctx.fillStyle = f.c; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.beginPath(); ctx.ellipse(0, 0, f.r * 0.7, f.r * 1.2, 0, 0, TAU); ctx.fill(); ctx.restore(); break;
        case 'glint': ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u; rStamp(rStarSpr(), f.x, f.y, f.s * (0.6 + k * 0.6)); ctx.globalCompositeOperation = 'source-over'; break;
        case 'star': ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u; rStamp(rStarSpr(), f.x, f.y, f.s); rStamp(rGlowSpr('255,210,80'), f.x, f.y, f.s * 1.5, 0.5); ctx.globalCompositeOperation = 'source-over'; break;
        case 'ring': ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u; ctx.strokeStyle = `rgba(${f.rgb},1)`; ctx.lineWidth = H * 0.014 * u; ctx.beginPath(); ctx.arc(f.x, f.y, lerp(f.r1, f.r0, u), 0, TAU); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; break;
        case 'heart': ctx.globalAlpha = Math.min(1, u * 2); rStamp(rHeartSpr(true), f.x + Math.sin(f.life * 6) * H * 0.01, f.y, f.s * 2.2); break;
        case 'bolt': { const R = mulberry32(f.seed); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u; ctx.strokeStyle = '#d6a8ff'; ctx.lineWidth = H * 0.006; ctx.beginPath(); let x = f.x, y = f.y; ctx.moveTo(x, y); for (let j = 0; j < 6; j++) { x += Math.cos(f.a + (R() - 0.5) * 1.2) * f.l / 6; y += Math.sin(f.a + (R() - 0.5) * 1.2) * f.l / 6; ctx.lineTo(x, y); } ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; break; }
        case 'fireball': { const r = f.r * (0.25 + 0.75 * Math.sqrt(k)); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u; ctx.fillStyle = pRad(ctx, f.x, f.y, 0, f.x, f.y, r, [[0, 'rgba(255,255,230,1)'], [0.3, 'rgba(255,200,80,0.9)'], [0.65, 'rgba(255,90,20,0.5)'], [1, 'rgba(200,30,0,0)']]); ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; break; }
        case 'smoke': ctx.globalAlpha = 0.45 * Math.min(1, u * 1.5); ctx.fillStyle = pRad(ctx, f.x, f.y, 0, f.x, f.y, f.r, [[0, 'rgba(40,36,34,0.9)'], [1, 'rgba(40,36,34,0)']]); ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.fill(); break;
        case 'ember': ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u; ctx.fillStyle = '#ffcf6a'; ctx.beginPath(); ctx.arc(f.x, f.y, H * 0.004, 0, TAU); ctx.fill(); rStamp(rGlowSpr('255,150,50'), f.x, f.y, H * 0.03, 0.6); ctx.globalCompositeOperation = 'source-over'; break;
        case 'missx': { ctx.globalAlpha = Math.min(1, u * 2); ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,40,60'), f.x, f.y, H * 0.2, 0.6); ctx.globalCompositeOperation = 'source-over'; rStamp(frXSpr(true), f.x, f.y - k * H * 0.05, H * 0.2 * (1 + Math.max(0, 0.2 - k) * 2)); break; }
        case 'combo': {
          const sc = k < 0.12 ? 0.4 + k / 0.12 * 0.9 : 1.3 - Math.min(0.3, (k - 0.12) * 1.5);
          ctx.globalAlpha = Math.min(1, u * 3);
          ctx.save(); ctx.translate(f.x, f.y); ctx.globalCompositeOperation = 'lighter'; ctx.rotate(sceneT * 0.8);
          for (let i = 0; i < 10; i++) { ctx.rotate(TAU / 10); ctx.fillStyle = pGrad(ctx, 0, 0, H * 0.3, 0, [[0, 'rgba(255,220,100,0.35)'], [1, 'rgba(255,220,100,0)']]); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(H * 0.3, -H * 0.03); ctx.lineTo(H * 0.3, H * 0.03); ctx.closePath(); ctx.fill(); }
          ctx.restore(); ctx.save(); ctx.translate(f.x, f.y); ctx.scale(sc, sc); ctx.rotate(-0.06);
          text(`${f.n} FRUIT COMBO!`, 0, 0, H * 0.075, pGrad(ctx, 0, -H * 0.04, 0, H * 0.04, [[0, '#fffbe0'], [0.5, '#ffd23f'], [1, '#ff8a1a']]));
          rText(`+${f.n}`, 0, H * 0.07, H * 0.045, '#ffffff', 'center', 900); ctx.restore(); break;
        }
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  },
  // a tapered, glowing ribbon for each blade
  ribbon(trail, color, now, life = 0.24){
    while (trail.length && now - trail[0].t > life * 1000) trail.shift();
    if (trail.length > 40) trail.splice(0, trail.length - 40);
    const n = trail.length; if (n < 2) return;
    const L = [], Rr = [];
    for (let i = 0; i < n; i++) {
      const p = trail[i], a = trail[Math.max(0, i - 1)], b = trail[Math.min(n - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = clamp(1 - (now - p.t) / (life * 1000), 0, 1), w = H * 0.026 * f * f * (p.fast ? 1 : 0.5) * (i / (n - 1) * 0.8 + 0.2);
      L.push([p.x - dy / d * w, p.y + dx / d * w]); Rr.push([p.x + dy / d * w, p.y - dx / d * w]);
    }
    const poly = sc => { ctx.beginPath(); for (let i = 0; i < n; i++) { const p = trail[i]; ctx.lineTo(p.x + (L[i][0] - p.x) * sc, p.y + (L[i][1] - p.y) * sc); } for (let i = n - 1; i >= 0; i--) { const p = trail[i]; ctx.lineTo(p.x + (Rr[i][0] - p.x) * sc, p.y + (Rr[i][1] - p.y) * sc); } ctx.closePath(); };
    const fast = trail[n - 1].fast;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = color; ctx.globalAlpha = fast ? 0.35 : 0.15; poly(2.6); ctx.fill();
    ctx.globalAlpha = fast ? 0.7 : 0.35; poly(1.4); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.globalAlpha = fast ? 0.95 : 0.5; poly(0.45); ctx.fill();
    ctx.restore();
  },
  draw(now){
    ctx.save();
    if (this.shake) ctx.translate(rand(-1, 1) * this.shake * 18, rand(-1, 1) * this.shake * 18);
    ctx.drawImage(frBoard(this.stage), 0, 0);
    if (FSTAGES[this.stage].lanterns) { ctx.globalCompositeOperation = 'lighter'; for (const lx of [0.12, 0.3, 0.5, 0.7, 0.88]) rStamp(rGlowSpr('255,150,60'), W * lx, H * (0.095 + 0.03 * Math.sin(lx * 20)), H * 0.4, 0.4 + 0.1 * Math.sin(sceneT * 7 + lx * 30)); ctx.globalCompositeOperation = 'source-over'; }
    for (const p of this.amb) {
      if (p.kind === 'petal') { ctx.fillStyle = '#ffb7d0'; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(1, Math.cos(p.a * 2)); ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      else if (p.kind === 'fly') { ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,233,138'), p.x, p.y, p.r * 8, 0.35 + 0.35 * Math.sin(p.a * 3)); ctx.globalCompositeOperation = 'source-over'; }
      else { ctx.globalAlpha = 0.18 + 0.12 * Math.sin(p.a); ctx.fillStyle = '#ffe9c9'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    }
    for (const s of this.splats) {
      if (s.scorch) rStamp(frScorchSpr(), s.x, s.y, s.r, 0.8 * s.life);
      else rStamp(frSplatSpr(s.c), s.x, s.y + (1 - s.life) * H * 0.04, s.r / 0.5, 0.6 * s.life);
    }
    drawGhost(0.12);
    // soft shadows cast on the board
    for (const o of [...this.halves, ...this.items]) rStamp(rGlowSpr('0,0,0'), o.x + o.r * 0.35, o.y + o.r * 0.5, o.r * 3.2, 0.32);
    for (const h of this.halves) { ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.rot); rStamp(frHalf(h.f, h.side), 0, 0, h.r / frSize(h.f)); ctx.restore(); }
    for (const it of this.items) {
      ctx.save(); ctx.translate(it.x, it.y);
      if (it.bomb) {
        const pu = 0.5 + 0.5 * Math.sin(this.t * 12);
        ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,40,40'), 0, 0, it.r * 3.4, 0.35 + 0.3 * pu); rStamp(rGlowSpr('255,200,90'), it.r * 0.62, -it.r * 1.38, it.r * 1.4, 0.9); ctx.globalCompositeOperation = 'source-over';
        rStamp(frBombSpr(), 0, 0, it.r / 0.5);
        ctx.strokeStyle = `rgba(255,60,60,${0.3 + 0.5 * pu})`; ctx.lineWidth = it.r * 0.1; ctx.beginPath(); ctx.arc(0, 0, it.r * 1.08, 0, TAU); ctx.stroke();
      } else {
        const sp = it.f.special;
        if (sp) { const c = { ice:'143,220,255', gold:'255,210,63', heart:'255,80,120', frenzy:'180,110,255', giant:'255,220,90' }[sp]; ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr(c), 0, 0, it.r * 3.6, 0.45 + 0.2 * Math.sin(this.t * 8)); ctx.globalCompositeOperation = 'source-over'; }
        ctx.rotate(it.rot); rStamp(frWhole(it.f), 0, 0, it.r / frSize(it.f));
        if (sp === 'giant') { ctx.rotate(-it.rot); ctx.lineWidth = Math.max(3, it.r * 0.05); ctx.strokeStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(0, 0, it.r * 1.06, 0, TAU); ctx.stroke(); for (let i = 0; i < 3; i++) { ctx.fillStyle = i < it.hp ? '#ffd23f' : 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.arc((i - 1) * it.r * 0.3, -it.r * 1.25, it.r * 0.08, 0, TAU); ctx.fill(); } if (it.flash > 0) { it.flash -= 1 / 60; ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(0, 0, it.r, 0, TAU); ctx.fill(); } }
        if (sp === 'frenzy' && Math.random() < 0.5) { const a = rand(0, TAU); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = '#e0c0ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * it.r, Math.sin(a) * it.r); ctx.lineTo(Math.cos(a + 0.3) * it.r * 1.5, Math.sin(a + 0.3) * it.r * 1.5); ctx.lineTo(Math.cos(a + 0.1) * it.r * 1.9, Math.sin(a + 0.1) * it.r * 1.9); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
      }
      ctx.restore();
    }
    drawParts(this.parts);
    this.drawFruitFx();
    for (const s of this.slashes) {   // a bright slash through each cut fruit
      const k = 1 - s.t / 0.2, dx = Math.cos(s.ang) * s.len / 2 * (0.6 + 0.4 * (1 - k)), dy = Math.sin(s.ang) * s.len / 2 * (0.6 + 0.4 * (1 - k));
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      ctx.globalAlpha = k * 0.5; ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = H * 0.03 * k; ctx.beginPath(); ctx.moveTo(s.x - dx, s.y - dy); ctx.lineTo(s.x + dx, s.y + dy); ctx.stroke();
      ctx.globalAlpha = k; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = H * 0.009 * k; ctx.stroke(); ctx.restore();
    }
    I.hands.forEach((hd, k) => this.ribbon(hd.trail, HAND_COLORS[k], now));
    this.ribbon(I.mouse.trail, '#ffffff', now);
    for (const c of cursors()) {
      const fast = c.hd.speed > SLICE_SPEED;
      ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr(hexRgb(HAND_COLORS[c.k].length === 7 ? HAND_COLORS[c.k] : '#ffffff')), c.x, c.y, H * (fast ? 0.12 : 0.08), fast ? 0.9 : 0.5); ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath(); ctx.arc(c.x, c.y, H * 0.011, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
    }
    drawPops(this.pops);
    ctx.restore();
    if (this.slow > 0) { ctx.globalAlpha = Math.min(1, this.slow); ctx.drawImage(frFrost(), 0, 0); ctx.globalAlpha = 1; }
    if (this.flash) { ctx.fillStyle = `rgba(${this.flashCol},${this.flash * 0.55})`; ctx.fillRect(0, 0, W, H); }
    if (this.frenzy > 0) {
      ctx.fillStyle = pRad(ctx, W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.65, [[0, 'rgba(166,91,255,0)'], [1, `rgba(166,91,255,${0.28 + 0.12 * Math.sin(this.t * 12)})`]]); ctx.fillRect(0, 0, W, H);
      if (Math.random() < 0.35) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(220,180,255,0.8)'; ctx.lineWidth = H * 0.004; const side = Math.floor(Math.random() * 4); let x = side % 2 ? (side === 1 ? W : 0) : rand(0, W), y = side % 2 ? rand(0, H) : (side === 0 ? 0 : H); ctx.beginPath(); ctx.moveTo(x, y); for (let j = 0; j < 7; j++) { x += (W / 2 - x) * 0.08 + rand(-1, 1) * H * 0.04; y += (H / 2 - y) * 0.08 + rand(-1, 1) * H * 0.04; ctx.lineTo(x, y); } ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
      const bw = W * 0.3; rGlass(W / 2 - bw / 2 - H * 0.01, H * 0.025, bw + H * 0.02, H * 0.08, H * 0.02, 'rgba(60,20,110,0.55)');
      roundRect(W / 2 - bw / 2, H * 0.035, bw, H * 0.022, H * 0.011); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fill();
      roundRect(W / 2 - bw / 2, H * 0.035, Math.max(H * 0.022, bw * this.frenzy / 7), H * 0.022, H * 0.011); ctx.fillStyle = pGrad(ctx, W / 2 - bw / 2, 0, W / 2 + bw / 2, 0, [[0, '#7a3fff'], [1, '#e0b0ff']]); ctx.fill();
      rText('FRENZY ×2', W / 2, H * 0.08, H * 0.032, '#f0e0ff', 'center', 900);
    }
    if (this.stageBanner.t < 3 && this.state === 'play') { const bt = this.stageBanner.t, a = Math.min(1, (3 - bt) * 1.5, bt * 3), bw = Math.min(W * 0.5, H * 0.8); ctx.globalAlpha = a; rGlass(W / 2 - bw / 2, H * 0.12, bw, H * 0.085, H * 0.03); text(this.stageBanner.text, W / 2, H * 0.163, H * 0.05, '#fff'); ctx.globalAlpha = 1; }
    if (this.stageBanner2) { const b = this.stageBanner2; b.t += 1 / 60; if (b.t < 2) { ctx.globalAlpha = Math.min(1, (2 - b.t) * 2); const sc = 0.85 + 0.15 * Math.min(1, b.t * 5) + (b.t < 0.15 ? (0.15 - b.t) * 3 : 0); ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('180,110,255'), W / 2, H * 0.4, H * 0.9, 0.5); ctx.globalCompositeOperation = 'source-over'; text(b.text, W / 2, H * 0.4, H * 0.09 * sc, b.color); ctx.globalAlpha = 1; } }
    // HUD
    const pw = Math.min(W * 0.3, H * 0.5);
    rGlass(W * 0.025, H * 0.025, pw, H * 0.17, H * 0.025, 'rgba(30,14,6,0.5)');
    rText('SCORE', W * 0.045, H * 0.055, H * 0.02, 'rgba(255,240,210,0.75)', 'left', 800);
    text(String(this.score), W * 0.045, H * 0.1, H * 0.065, pGrad(ctx, 0, H * 0.07, 0, H * 0.13, [[0, '#fffbe0'], [1, '#ffc21a']]), 'left');
    if (this.mult > 1) { const mx = W * 0.025 + pw - H * 0.06, my = H * 0.095, ms = 1 + this.multPulse * 0.5; ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,140,40'), mx, my, H * 0.16 * ms, 0.5); ctx.globalCompositeOperation = 'source-over'; text('×' + this.mult, mx, my, H * 0.05 * ms, '#ff9a3f'); }
    rText('Best ' + Math.max(this.best, this.score), W * 0.045, H * 0.15, H * 0.024, '#ffe9c9', 'left', 700);
    const sk = this.mult >= 4 ? 1 : (this.streak % 10) / 10, sbw = pw - H * 0.04; roundRect(W * 0.045, H * 0.172, sbw, H * 0.01, H * 0.005); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill(); roundRect(W * 0.045, H * 0.172, Math.max(H * 0.01, sbw * sk), H * 0.01, H * 0.005); ctx.fillStyle = '#ff9a3f'; ctx.fill();
    for (let i = 0; i < 3; i++) { const lost = i < 3 - this.lives, s = lost && i === 2 - this.lives && this.lifeLost ? 1 + this.lifeLost : 1; rStamp(frXSpr(lost), W - H * (0.06 + (2 - i) * 0.075), H * 0.07, H * 0.13 * s); }
    if (this.state === 'ready') {
      rGlass(W * 0.18, H * 0.27, W * 0.64, H * 0.42, H * 0.04, 'rgba(30,14,6,0.55)');
      text('Get your hands ready!', W / 2, H * 0.34, H * 0.065);
      const k = this.readyT % 1, cx = W / 2, cy = H * 0.48, R = H * 0.07; ctx.lineWidth = H * 0.01; ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#ffe14a'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();
      text(String(Math.ceil(this.readyT)), cx, cy, H * 0.09, '#ffe14a');
      rText('Swipe fast · avoid bombs · ❄ slows time · ★ 5 pts · ♥ extra life · ⚡ frenzy · giant melon = 3 cuts', W / 2, H * 0.63, H * 0.026, '#ffe9c9', 'center', 700);
    }
    drawMotionBadge();
  },
});
(function(){ const S = scenes.fruit, bu = S.update, be = S.enter; S.enter = function(d){ be.call(this, d); this.frInit(); }; S.update = function(dt){ this.stepFruitFx(dt); bu.call(this, dt); }; })();
