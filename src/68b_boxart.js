/* =====================================================================
   BOXING DOJO — ART, EFFECTS & SOUND (v13). Replaces the dojo's flat drawing; the rules live in 68_boxing.js.
   Uses the sprite helpers from 51_rart.js (rSpr / rStamp / rGlowSpr) and the synth voices from 69b_zenv.js.
   ===================================================================== */
const BX_SKIN = '#e9b98f', BX_SKIN_D = '#b9845e';
// glossy boxing glove, knuckles towards the viewer. col = [main, dark, light]
const BX_GLOVES = { red:['#e8323f', '#8e0f1c', '#ff8a92'], blue:['#2f7cf6', '#123f99', '#9cc4ff'], sensei:['#d8262f', '#7a0b14', '#ff9aa0'] };
function bxGloveSpr(kind){
  const [c0, c1, c2] = BX_GLOVES[kind];
  return rSpr('bxglove' + kind, 0.6, 0.66, 0.3, 0.33, (g, u) => {
    // cuff
    g.fillStyle = pGrad(g, -u * 0.17, 0, u * 0.17, 0, [[0, '#cfd3dc'], [0.5, '#ffffff'], [1, '#aeb3bf']]); roundRect(-u * 0.17, u * 0.1, u * 0.34, u * 0.2, u * 0.05, g); g.fill();
    g.fillStyle = c0; g.fillRect(-u * 0.17, u * 0.17, u * 0.34, u * 0.04);
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = u * 0.01; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-u * 0.06, u * (0.12 + k * 0.045)); g.lineTo(u * 0.06, u * (0.14 + k * 0.045)); g.stroke(); }
    // fist body + thumb
    const body = () => { g.beginPath(); g.moveTo(-u * 0.2, u * 0.12); g.bezierCurveTo(-u * 0.29, -u * 0.05, -u * 0.27, -u * 0.27, -u * 0.08, -u * 0.29); g.bezierCurveTo(u * 0.12, -u * 0.31, u * 0.28, -u * 0.22, u * 0.27, -u * 0.02); g.bezierCurveTo(u * 0.26, u * 0.09, u * 0.2, u * 0.13, u * 0.17, u * 0.13); g.closePath(); };
    body(); g.fillStyle = pRad(g, -u * 0.08, -u * 0.14, u * 0.02, 0, -u * 0.06, u * 0.32, [[0, c2], [0.35, c0], [1, c1]]); g.fill();
    g.lineWidth = u * 0.014; g.strokeStyle = 'rgba(40,0,0,0.5)'; g.stroke();
    g.fillStyle = pRad(g, -u * 0.2, u * 0.0, u * 0.01, -u * 0.18, u * 0.02, u * 0.1, [[0, c2], [0.5, c0], [1, c1]]); g.beginPath(); g.ellipse(-u * 0.18, u * 0.03, u * 0.08, u * 0.11, -0.4, 0, TAU); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = u * 0.012; g.beginPath(); g.moveTo(-u * 0.12, -u * 0.12); g.quadraticCurveTo(u * 0.05, -u * 0.06, u * 0.22, -u * 0.12); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(-u * 0.06, -u * 0.2, u * 0.1, u * 0.045, -0.3, 0, TAU); g.fill();
  });
}
// focus mitt target
const bxPadSpr = () => rSpr('bxpad', 0.7, 0.7, 0.35, 0.35, (g, u) => {
  g.fillStyle = pRad(g, -u * 0.08, -u * 0.1, u * 0.02, 0, 0, u * 0.32, [[0, '#4a4f60'], [0.7, '#22252f'], [1, '#0d0f14']]); g.beginPath(); g.arc(0, 0, u * 0.32, 0, TAU); g.fill();
  g.setLineDash([u * 0.02, u * 0.018]); g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = u * 0.008; g.beginPath(); g.arc(0, 0, u * 0.29, 0, TAU); g.stroke(); g.setLineDash([]);
  g.fillStyle = pRad(g, -u * 0.05, -u * 0.06, u * 0.01, 0, 0, u * 0.23, [[0, '#fff6b0'], [0.6, '#ffc21a'], [1, '#d98a00']]); g.beginPath(); g.arc(0, 0, u * 0.23, 0, TAU); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, u * 0.15, 0, TAU); g.fill();
  g.fillStyle = pRad(g, -u * 0.03, -u * 0.03, 0, 0, 0, u * 0.09, [[0, '#ff7a7a'], [1, '#c4101e']]); g.beginPath(); g.arc(0, 0, u * 0.09, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(-u * 0.12, -u * 0.17, u * 0.12, u * 0.05, -0.6, 0, TAU); g.fill();
});
// comic impact stamp
const BX_WORDS = ['POW!', 'BAM!', 'WHAM!', 'SMASH!', 'BOOM!'];
const bxBoomSpr = (i) => rSpr('bxboom' + i, 1.4, 1.0, 0.7, 0.5, (g, u) => {
  const R = mulberry32(90 + i); g.beginPath(); for (let k = 0; k < 22; k++) { const a = k / 22 * TAU, r = (k % 2 ? 0.3 : 0.5 + R() * 0.15) * u; g.lineTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 0.9); } g.closePath();
  g.fillStyle = pRad(g, 0, 0, 0, 0, 0, u * 0.6, [[0, '#ffffff'], [0.35, '#fff27a'], [1, '#ff9a1a']]); g.fill(); g.lineWidth = u * 0.03; g.strokeStyle = '#c43a00'; g.stroke();
  g.font = `900 ${u * 0.22}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = u * 0.05; g.strokeStyle = '#7a1200'; g.lineJoin = 'round'; g.strokeText(BX_WORDS[i], 0, u * 0.01); g.fillStyle = '#ff2e3e'; g.fillText(BX_WORDS[i], 0, u * 0.01);
});
// a soft paper lantern
const bxLanternSpr = () => rSpr('bxlantern', 0.6, 0.9, 0.3, 0.1, (g, u) => {
  g.strokeStyle = '#2a1b12'; g.lineWidth = u * 0.015; g.beginPath(); g.moveTo(0, -u * 0.1); g.lineTo(0, u * 0.05); g.stroke();
  g.fillStyle = '#2a1b12'; g.fillRect(-u * 0.1, u * 0.04, u * 0.2, u * 0.04); g.fillRect(-u * 0.1, u * 0.66, u * 0.2, u * 0.04);
  g.fillStyle = pRad(g, -u * 0.05, u * 0.32, u * 0.02, 0, u * 0.37, u * 0.26, [[0, '#fff1c0'], [0.4, '#ff9a3a'], [1, '#c4231a']]); g.beginPath(); g.ellipse(0, u * 0.37, u * 0.22, u * 0.3, 0, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(90,20,10,0.4)'; g.lineWidth = u * 0.008; for (let k = 1; k < 6; k++) { const y = u * (0.1 + k * 0.09); const w = Math.sqrt(Math.max(0, 1 - Math.pow((y - u * 0.37) / (u * 0.3), 2))) * u * 0.22; g.beginPath(); g.moveTo(-w, y); g.lineTo(w, y); g.stroke(); }
  g.font = `900 ${u * 0.16}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(40,0,0,0.75)'; g.fillText('祭', 0, u * 0.38);
});

/* ---------------- sound ---------------- */
const bSnd = {
  hit(combo, k){
    const up = 1 + Math.min(10, combo) * 0.03, p = k ? 0.25 : -0.25;
    zTone(130 * up, 0.18, 'sine', 0.3, { to:48, att:0.002, pan:p }); zNoiseBurst(0.09, 0.35, 'bandpass', 1700 * up, { q:1.1, att:0.001, pan:p });
    zNoiseBurst(0.14, 0.25, 'lowpass', 700, { att:0.002, pan:p }); zNoiseBurst(0.03, 0.12, 'highpass', 5000, { att:0.001, pan:p });
    if (combo >= 3) zTone(660 * up, 0.12, 'triangle', 0.04, { delay:0.02, att:0.002, pan:p });
  },
  whiff(k){ zNoiseBurst(0.18, 0.08, 'bandpass', 700, { to:2600, q:1.4, att:0.02, pan:k ? 0.3 : -0.3 }); },
  pad(l){ zTone(1400 + l * 200, 0.08, 'sine', 0.03, { to:1800 + l * 200, att:0.003, pan:(l - 1) * 0.5 }); },
  bell(n = 1){ for (let k = 0; k < n; k++) { const d = k * 0.32; for (const [r, v] of [[1, 0.09], [2.76, 0.045], [5.4, 0.025], [8.9, 0.012]]) zTone(1180 * r, 1.4 - r * 0.1, 'sine', v, { delay:d, att:0.002 }); } },
  taiko(d = 0, v = 1){ zTone(90, 0.45, 'sine', 0.35 * v, { to:42, delay:d, att:0.003 }); zNoiseBurst(0.15, 0.18 * v, 'lowpass', 400, { delay:d, att:0.002 }); zNoiseBurst(0.04, 0.08 * v, 'bandpass', 1800, { delay:d, att:0.001 }); },
  roundStart(r){ this.bell(2); this.taiko(0.7, 0.9); this.taiko(0.95, 0.9); this.taiko(1.2, 1.2); this.kiai(1.25, 1.1); this.cheer(0.7); },
  kiai(d = 0, v = 1){ zVoice(200, 0.28, 0.09 * v, { to:150, delay:d, a1:820, b1:700, a2:1250, b2:1150, vr:5, vd:0.02, att:0.02 }); zNoiseBurst(0.12, 0.04 * v, 'bandpass', 2500, { delay:d, att:0.01 }); },
  warn(kind){ this.kiai(0, 0.8); zTone(kind === 'high' ? 520 : 440, 0.16, 'square', 0.025, { to:kind === 'high' ? 380 : 470, filt:['lowpass', 2200, 1], att:0.005, delay:0.05 }); },
  strike(){ zNoiseBurst(0.3, 0.12, 'bandpass', 500, { to:2200, q:1.2, att:0.05 }); },
  block(half){ zTone(1250, 0.25, 'triangle', 0.06, { att:0.002 }); zTone(1870, 0.18, 'sine', 0.04, { att:0.002 }); zNoiseBurst(0.1, 0.25, 'lowpass', 900, { att:0.001 }); zNoiseBurst(0.05, 0.1, 'highpass', 4000, { att:0.001 }); if (!half) this.cheer(0.5); },
  dodge(){ zNoiseBurst(0.45, 0.16, 'bandpass', 380, { to:2400, q:1.2, att:0.04 }); zTone(300, 0.4, 'sine', 0.05, { to:120 }); this.ooh(); },
  feint(fooled){ zVoice(fooled ? 260 : 180, 0.22, 0.06, { to:fooled ? 330 : 140, a1:650, b1:600, a2:1100, b2:1000, att:0.02 }); },
  hurt(){ zTone(100, 0.3, 'sine', 0.35, { to:40, att:0.002 }); zNoiseBurst(0.2, 0.35, 'lowpass', 600, { att:0.002 }); zNoiseBurst(0.06, 0.12, 'bandpass', 2500, { att:0.001 }); zVoice(310, 0.25, 0.06, { to:210, a1:700, b1:550, a2:1250, b2:1050, att:0.01, delay:0.03 }); this.ooh(); },
  ooh(){ zNoiseBurst(1.0, 0.05, 'bandpass', 500, { to:350, q:2, att:0.2 }); zVoice(170, 0.9, 0.02, { to:130, a1:500, b1:480, a2:900, b2:850, att:0.2 }); },
  cheer(v){ zNoiseBurst(1.4, 0.07 * v, 'bandpass', 1300, { q:0.5, att:0.15 }); zNoiseBurst(1.0, 0.04 * v, 'bandpass', 2400, { q:0.7, att:0.1, delay:0.15 }); for (let k = 0; k < 4 * v; k++) zNoiseBurst(0.05, 0.04 * v, 'bandpass', rand(1200, 2800), { delay:rand(0.1, 1), q:1.5, att:0.002, pan:rand(-0.8, 0.8) }); },
  ko(){ zTone(70, 0.8, 'sine', 0.45, { to:30, att:0.002 }); zNoiseBurst(0.6, 0.4, 'lowpass', 350, { att:0.002 }); for (let k = 0; k < 5; k++) for (const [r, v] of [[1, 0.08], [2.76, 0.04]]) zTone(1180 * r, 0.5, 'sine', v, { delay:0.5 + k * 0.13, att:0.002 }); zNoiseBurst(3, 0.12, 'bandpass', 1300, { q:0.4, att:0.3, delay:0.3 }); },
  heart(){ zTone(70, 0.12, 'sine', 0.2, { to:45, att:0.004 }); zTone(65, 0.12, 'sine', 0.15, { to:42, att:0.004, delay:0.17 }); },
};

/* ---------------- scene art ---------------- */
Object.assign(scenes.boxing, {
  bxInit(){ Object.assign(this, { fx:[], hpTrail:100, ehpTrail:100, eHurt:0, zoom:0, beatT:0, gloveP:[null, null], motes:Array.from({ length:24 }, () => ({ x:Math.random(), y:Math.random(), v:0.3 + Math.random() * 0.7, ph:Math.random() * TAU })) }); },
  stepBx(dt){
    this.eHurt = Math.max(0, this.eHurt - dt * 2.5); this.zoom = Math.max(0, this.zoom - dt * 6);
    this.hpTrail += (this.hp - this.hpTrail) * Math.min(1, dt * (this.hpTrail > this.hp ? 1.6 : 8)); this.ehpTrail += (this.ehp - this.ehpTrail) * Math.min(1, dt * (this.ehpTrail > this.ehp ? 1.6 : 8));
    if (this.state === 'fight' && this.hp < 35) { this.beatT -= dt; if (this.beatT <= 0) { this.beatT = 0.85; bSnd.heart(); } }
    const out = [];
    for (const f of this.fx) { f.life -= dt; if (f.life <= 0) continue; if (f.vx !== undefined) { f.x += f.vx * dt; f.y += f.vy * dt; if (f.g) f.vy += f.g * dt; if (f.drag) { f.vx *= 1 - f.drag * dt; f.vy *= 1 - f.drag * dt; } } if (f.rot !== undefined) f.rot += (f.vr || 0) * dt; out.push(f); }
    this.fx = out.length > 400 ? out.slice(-400) : out;
  },
  onAttackStart(a){ bSnd.warn(a.kind); this.atkN = (this.atkN || 0) + 1; },
  onBlock(a, half){ bSnd.block(half); const x = W / 2, y = H * 0.66; this.fx.push({ k:'shieldflash', x, y, life:0.45, max:0.45 }); this.sparks(x, y - H * 0.08, 18, ['#bff6ff', '#7fe6ff', '#ffffff'], 1.2); this.fx.push({ k:'stamp', txt:half ? 'HALF BLOCK' : 'BLOCKED!  +40', col:'#7fe6ff', x, y:H * 0.5, life:0.9, max:0.9 }); },
  onDodge(a){ bSnd.dodge(); this.fx.push({ k:'overhead', x:W / 2, y:H * 0.12, life:0.45, max:0.45, side:a.side }); this.fx.push({ k:'stamp', txt:'DODGED!  +60', col:'#4fd27a', x:W / 2, y:H * 0.5, life:0.9, max:0.9 }); },
  onFeint(fooled){ bSnd.feint(fooled); },
  sparks(x, y, n, cols, sp = 1){ for (let k = 0; k < n; k++) { const a = rand(0, TAU), v = H * rand(0.3, 0.9) * sp; this.fx.push({ k:'spark', x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, life:rand(0.25, 0.5), max:0.5, c:pick(cols), r:H * rand(0.004, 0.008), g:H * 0.8, drag:2 }); } },
  hitFx(p, k){
    this.eHurt = 1; this.zoom = 1;
    this.fx.push({ k:'boom', i:Math.floor(Math.random() * BX_WORDS.length), x:p.x + rand(-0.02, 0.02) * W, y:p.y - H * 0.02, rot:rand(-0.3, 0.3), life:0.4, max:0.4 });
    this.fx.push({ k:'ring', x:p.x, y:p.y, life:0.35, max:0.35, r0:H * 0.05, r1:H * 0.22, c:'255,230,120' });
    this.sparks(p.x, p.y, 20, ['#fff6b0', '#ffd23f', '#ff8a3a', '#ffffff'], 1.3);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + rand(-0.2, 0.2); this.fx.push({ k:'streak', x:p.x, y:p.y, a, life:0.18, max:0.18, len:H * rand(0.1, 0.18) }); }
  },
  hurtFx(label){ this.fx.push({ k:'crack', x:W * rand(0.35, 0.65), y:H * rand(0.3, 0.6), life:0.9, max:0.9, seed:Math.floor(Math.random() * 1000) }); this.sparks(W / 2, H * 0.4, 14, ['#ff6b6b', '#ffffff', '#ffd23f'], 1.5); },
  koFx(){ for (let k = 0; k < 90; k++) this.fx.push({ k:'conf', x:rand(0, W), y:-rand(0, H * 0.4), vx:rand(-0.05, 0.05) * W, vy:rand(0.2, 0.4) * H, life:rand(2, 3), max:3, c:pick(['#ffe14a', '#ff5a5a', '#4fd27a', '#7fe6ff', '#ffffff', '#ff7ad9']), rot:rand(0, TAU), vr:rand(-8, 8), w:H * rand(0.008, 0.016), h:H * rand(0.004, 0.009) }); this.sparks(W / 2, H * 0.35, 40, ['#fff6b0', '#ffd23f', '#ffffff'], 2); },

  background(){
    ctx.drawImage(cachedLayer('dojo2', g => {
      // back wall: dark timber frame with glowing shoji screens
      g.fillStyle = pGrad(g, 0, 0, 0, H * 0.62, [[0, '#2a1610'], [1, '#4a2817']]); g.fillRect(0, 0, W, H * 0.62);
      const panels = 6, pw = W / panels;
      for (let i = 0; i < panels; i++) {
        const x = i * pw + pw * 0.08, y = H * 0.1, w = pw * 0.84, h = H * 0.42;
        g.fillStyle = pGrad(g, 0, y, 0, y + h, [[0, '#f6dfb0'], [0.6, '#e8b978'], [1, '#c98a4a']]); g.fillRect(x, y, w, h);
        g.fillStyle = pRad(g, x + w / 2, y + h * 0.4, 0, x + w / 2, y + h * 0.4, w * 0.8, [[0, 'rgba(255,240,200,0.5)'], [1, 'rgba(255,240,200,0)']]); g.fillRect(x, y, w, h);
        g.strokeStyle = '#3a2214'; g.lineWidth = Math.max(2, W * 0.003); for (let c = 1; c < 3; c++) { g.beginPath(); g.moveTo(x + w * c / 3, y); g.lineTo(x + w * c / 3, y + h); g.stroke(); } for (let r = 1; r < 5; r++) { g.beginPath(); g.moveTo(x, y + h * r / 5); g.lineTo(x + w, y + h * r / 5); g.stroke(); }
        // silhouettes of bamboo behind the paper
        g.strokeStyle = 'rgba(80,50,20,0.25)'; g.lineWidth = w * 0.03; const R = mulberry32(i + 3); for (let b = 0; b < 2; b++) { const bx = x + w * (0.2 + R() * 0.6); g.beginPath(); g.moveTo(bx, y + h); g.quadraticCurveTo(bx + w * 0.1, y + h * 0.5, bx + w * (R() - 0.5) * 0.3, y); g.stroke(); }
      }
      g.fillStyle = pGrad(g, 0, 0, 0, H * 0.1, [[0, '#1c0e08'], [1, '#3a2014']]); g.fillRect(0, 0, W, H * 0.1);
      for (let i = 0; i <= panels; i++) { g.fillStyle = pGrad(g, i * pw - pw * 0.08, 0, i * pw + pw * 0.08, 0, [[0, '#1c0e08'], [0.5, '#5a321c'], [1, '#1c0e08']]); g.fillRect(i * pw - pw * 0.08, 0, pw * 0.16, H * 0.62); }
      g.fillStyle = '#2a160e'; g.fillRect(0, H * 0.52, W, H * 0.03);
      // god rays from the screens
      g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x = W * (0.12 + i * 0.19); g.fillStyle = pGrad(g, 0, H * 0.1, 0, H, [[0, 'rgba(255,220,160,0.12)'], [1, 'rgba(255,220,160,0)']]); g.beginPath(); g.moveTo(x, H * 0.1); g.lineTo(x + W * 0.06, H * 0.1); g.lineTo(x + W * 0.2, H); g.lineTo(x + W * 0.04, H); g.closePath(); g.fill(); } g.restore();
      // hanging scroll with 道 and two red banners
      g.fillStyle = '#1a0f0a'; g.fillRect(W * 0.455, H * 0.11, W * 0.09, H * 0.008); g.fillStyle = pGrad(g, 0, H * 0.12, 0, H * 0.44, [[0, '#f5ead2'], [1, '#e2d0a8']]); g.fillRect(W * 0.465, H * 0.12, W * 0.07, H * 0.32); g.fillStyle = '#1a0f0a'; g.fillRect(W * 0.455, H * 0.44, W * 0.09, H * 0.012);
      g.font = `900 ${H * 0.1}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1a0f0a'; g.fillText('道', W * 0.5, H * 0.26); g.fillStyle = '#c4101e'; g.fillRect(W * 0.49, H * 0.38, W * 0.02, H * 0.03);
      for (const [bx, a, b] of [[0.085, '力', '武'], [0.915, '心', '技']]) { g.fillStyle = pGrad(g, W * (bx - 0.035), 0, W * (bx + 0.035), 0, [[0, '#8a0f18'], [0.5, '#d42535'], [1, '#8a0f18']]); g.beginPath(); g.moveTo(W * (bx - 0.035), H * 0.12); g.lineTo(W * (bx + 0.035), H * 0.12); g.lineTo(W * (bx + 0.035), H * 0.47); g.lineTo(W * bx, H * 0.44); g.lineTo(W * (bx - 0.035), H * 0.47); g.closePath(); g.fill(); g.fillStyle = '#ffd98a'; g.font = `900 ${H * 0.07}px serif`; g.fillText(a, W * bx, H * 0.21); g.fillText(b, W * bx, H * 0.33); }
      // tatami floor in perspective with a red-edged ring
      const fy = H * 0.6; g.fillStyle = pGrad(g, 0, fy, 0, H, [[0, '#a68a52'], [1, '#d6bb7a']]); g.fillRect(0, fy, W, H - fy);
      g.strokeStyle = 'rgba(70,50,20,0.45)'; g.lineWidth = 2; const vx = W / 2, vy = H * 0.2;
      for (let i = -8; i <= 8; i++) { const x = W / 2 + i * W * 0.12; g.beginPath(); g.moveTo(vx + (x - vx) * ((fy - vy) / (H - vy)), fy); g.lineTo(x, H); g.stroke(); }
      for (let k = 0; k < 7; k++) { const t = k / 7, y = fy + (H - fy) * t * t; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.fillStyle = 'rgba(255,240,200,0.06)'; for (let i = 0; i < 160; i++) g.fillRect(Math.random() * W, fy + Math.random() * (H - fy), W * 0.02, 1);
      g.strokeStyle = '#a3141f'; g.lineWidth = H * 0.012; g.beginPath(); g.moveTo(W * 0.2, H * 0.98); g.lineTo(W * 0.32, H * 0.66); g.lineTo(W * 0.68, H * 0.66); g.lineTo(W * 0.8, H * 0.98); g.stroke();
      g.fillStyle = pGrad(g, 0, fy - H * 0.02, 0, fy + H * 0.05, [[0, 'rgba(0,0,0,0.45)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(0, fy - H * 0.02, W, H * 0.07);
      // vignette
      g.fillStyle = pRad(g, W / 2, H * 0.5, H * 0.35, W / 2, H * 0.5, Math.hypot(W, H) * 0.6, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.55)']]); g.fillRect(0, 0, W, H);
    }), 0, 0);
    // swaying lanterns with live glow
    for (const [lx, ph] of [[0.25, 0], [0.75, 1.7], [0.5, 3.1]]) {
      const sw = Math.sin(sceneT * 1.2 + ph) * 0.05, x = W * lx, y = H * 0.02, fl = 0.85 + 0.15 * Math.sin(sceneT * 9 + ph * 3) * Math.sin(sceneT * 5.3 + ph);
      ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,170,80'), x + Math.sin(sw) * H * 0.12, y + H * 0.13, H * 0.6, 0.45 * fl); ctx.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.translate(x, y); ctx.rotate(sw); rStamp(bxLanternSpr(), 0, 0, H * 0.28); ctx.restore();
    }
    // dust floating in the light
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,230,180,0.5)';
    for (const m of this.motes) { const x = ((m.x + sceneT * 0.008 * m.v) % 1) * W, y = H * (0.1 + 0.55 * ((m.y + sceneT * 0.004 * m.v) % 1)) + Math.sin(sceneT * m.v + m.ph) * H * 0.01; ctx.globalAlpha = 0.3 + 0.3 * Math.sin(sceneT * 2 * m.v + m.ph); ctx.beginPath(); ctx.arc(x, y, H * 0.0025, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    // the crowd on benches along the back, jumping and waving when they cheer
    for (const c of this.crowdFig) {
      const jump = Math.max(0, Math.sin(sceneT * 9 + c.ph)) * this.crowd * H * 0.03, x = c.x * W, y = H * (0.6 + c.row * 0.035) - jump, s = H * 0.055 * c.h;
      ctx.fillStyle = c.c;
      if (this.crowd > 0.3) { ctx.strokeStyle = c.c; ctx.lineWidth = s * 0.14; ctx.lineCap = 'round'; const wv = Math.sin(sceneT * 12 + c.ph) * s * 0.15; ctx.beginPath(); ctx.moveTo(x - s * 0.3, y - s * 0.5); ctx.lineTo(x - s * 0.55 + wv, y - s * 1.15 - jump * 0.3); ctx.moveTo(x + s * 0.3, y - s * 0.5); ctx.lineTo(x + s * 0.55 - wv, y - s * 1.15 - jump * 0.3); ctx.stroke(); }
      roundRect(x - s * 0.38, y - s * 0.62, s * 0.76, s * 0.8, s * 0.25); ctx.fill(); ctx.beginPath(); ctx.arc(x, y - s * 0.86, s * 0.27, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,190,120,0.22)'; ctx.beginPath(); ctx.arc(x, y - s * 0.88, s * 0.27, Math.PI * 1.1, Math.PI * 1.9); ctx.fill(); roundRect(x - s * 0.38, y - s * 0.62, s * 0.76, s * 0.1, s * 0.05); ctx.fill();
    }
    ctx.fillStyle = '#3a2014'; ctx.fillRect(0, H * 0.635, W, H * 0.02); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(0, H * 0.655, W, H * 0.01);
  },

  /* the sensei: hakama, gi, black belt, headband, gloves; breathes, winds up, recoils, falls on a KO */
  drawSensei(cx, base, s, a, p){
    const t = sceneT, ko = this.state === 'outro' && this.outroKind === 'ko', kt = ko ? Math.min(1, this.stateT * 1.6) : 0;
    const breathe = Math.sin(t * 2.6) * s * 0.008, sway = Math.sin(t * 1.7) * s * 0.02, hurt = this.eHurt;
    const angry = a && !a.feint && p > 0.05, shout = a && p > 0.05 && p < 1.05;
    ctx.save(); ctx.translate(cx + sway, base);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, s * 0.02, s * 0.42, s * 0.06, 0, 0, TAU); ctx.fill();
    if (ko) { ctx.rotate(-kt * 0.5); ctx.translate(-kt * s * 0.1, kt * s * 0.15); }
    // hakama (wide pleated trousers)
    ctx.fillStyle = pGrad(ctx, -s * 0.36, 0, s * 0.36, 0, [[0, '#0f1530'], [0.5, '#25305e'], [1, '#121838']]);
    ctx.beginPath(); ctx.moveTo(-s * 0.27, -s * 0.55); ctx.lineTo(s * 0.27, -s * 0.55); ctx.lineTo(s * 0.37, -s * 0.03); ctx.quadraticCurveTo(s * 0.2, s * 0.01, s * 0.03, -s * 0.03); ctx.lineTo(0, -s * 0.3); ctx.lineTo(-s * 0.03, -s * 0.03); ctx.quadraticCurveTo(-s * 0.2, s * 0.01, -s * 0.37, -s * 0.03); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = s * 0.008; for (const k of [-0.22, -0.12, 0.12, 0.22]) { ctx.beginPath(); ctx.moveTo(k * s * 0.9, -s * 0.52); ctx.lineTo(k * s * 1.25, -s * 0.05); ctx.stroke(); }
    ctx.fillStyle = BX_SKIN; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * s * 0.2, -s * 0.01, s * 0.08, s * 0.025, 0, 0, TAU); ctx.fill(); }
    // upper body leans back when hit
    ctx.save(); ctx.translate(0, -s * 0.55); ctx.rotate(-hurt * 0.08); ctx.translate(0, s * 0.55 + breathe);
    // gi top
    ctx.fillStyle = pGrad(ctx, -s * 0.34, -s * 1.0, s * 0.34, -s * 0.5, [[0, '#ffffff'], [0.6, '#eef0f6'], [1, '#c9cdd9']]);
    ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.52); ctx.lineTo(-s * 0.34, -s * 0.88); ctx.quadraticCurveTo(-s * 0.33, -s * 1.02, -s * 0.18, -s * 1.03); ctx.lineTo(s * 0.18, -s * 1.03); ctx.quadraticCurveTo(s * 0.33, -s * 1.02, s * 0.34, -s * 0.88); ctx.lineTo(s * 0.3, -s * 0.52); ctx.closePath(); ctx.fill();
    ctx.fillStyle = BX_SKIN_D; ctx.beginPath(); ctx.moveTo(-s * 0.09, -s * 1.02); ctx.lineTo(s * 0.09, -s * 1.02); ctx.lineTo(0, -s * 0.8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#a7adbd'; ctx.lineWidth = s * 0.03; ctx.beginPath(); ctx.moveTo(-s * 0.12, -s * 1.03); ctx.lineTo(s * 0.1, -s * 0.56); ctx.moveTo(s * 0.12, -s * 1.03); ctx.lineTo(-s * 0.02, -s * 0.78); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,130,150,0.35)'; ctx.lineWidth = s * 0.006; for (const k of [-0.2, 0.22]) { ctx.beginPath(); ctx.moveTo(k * s, -s * 0.95); ctx.quadraticCurveTo(k * s * 1.1, -s * 0.75, k * s * 0.9, -s * 0.58); ctx.stroke(); }
    // black belt with knot and swinging tails
    ctx.fillStyle = '#121218'; ctx.fillRect(-s * 0.31, -s * 0.58, s * 0.62, s * 0.075); ctx.fillStyle = '#2a2a34'; ctx.fillRect(-s * 0.31, -s * 0.58, s * 0.62, s * 0.015);
    ctx.fillStyle = '#121218'; ctx.beginPath(); ctx.ellipse(0, -s * 0.545, s * 0.05, s * 0.04, 0, 0, TAU); ctx.fill();
    for (const sd of [-1, 1]) { const sw2 = Math.sin(t * 3 + sd) * s * 0.02; ctx.beginPath(); ctx.moveTo(sd * s * 0.02, -s * 0.52); ctx.lineTo(sd * s * 0.08 + sw2, -s * 0.36); ctx.lineTo(sd * s * 0.13 + sw2, -s * 0.37); ctx.lineTo(sd * s * 0.06, -s * 0.53); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#d4a017'; ctx.fillRect(sd * s * 0.08 + sw2 - s * 0.01, -s * 0.4, s * 0.05, s * 0.012); ctx.fillStyle = '#121218'; }
    // head
    const hy = -s * 1.2, hr = s * 0.15;
    ctx.fillStyle = BX_SKIN; ctx.fillRect(-s * 0.05, -s * 1.08, s * 0.1, s * 0.07);
    ctx.save(); ctx.translate(-hurt * s * 0.03, -hurt * s * 0.02); ctx.rotate(-hurt * 0.12);
    ctx.fillStyle = BX_SKIN; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * hr * 0.98, hy + hr * 0.05, hr * 0.15, hr * 0.22, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = pRad(ctx, -hr * 0.3, hy - hr * 0.3, hr * 0.1, 0, hy, hr * 1.1, [[0, '#f8d0aa'], [0.7, BX_SKIN], [1, BX_SKIN_D]]); ctx.beginPath(); ctx.ellipse(0, hy, hr * 0.95, hr * 1.05, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1b1b22'; ctx.beginPath(); ctx.arc(0, hy - hr * 0.15, hr * 1.0, Math.PI * 1.05, Math.PI * 1.95); ctx.fill(); ctx.fillStyle = '#9aa0ad'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * hr * 0.88, hy - hr * 0.15, hr * 0.14, hr * 0.32, 0, 0, TAU); ctx.fill(); }
    // headband with flowing tails
    ctx.fillStyle = pGrad(ctx, 0, hy - hr * 0.55, 0, hy - hr * 0.3, [[0, '#ff4a55'], [1, '#a3101c']]); ctx.beginPath(); ctx.ellipse(0, hy - hr * 0.42, hr * 1.0, hr * 0.16, 0, Math.PI, 0); ctx.lineTo(hr * 0.98, hy - hr * 0.3); ctx.ellipse(0, hy - hr * 0.3, hr * 0.98, hr * 0.12, 0, 0, Math.PI); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, hy - hr * 0.4, hr * 0.12, 0, TAU); ctx.fill(); ctx.fillStyle = '#c4101e'; ctx.beginPath(); ctx.arc(0, hy - hr * 0.4, hr * 0.07, 0, TAU); ctx.fill();
    ctx.fillStyle = '#c4101e'; for (const k of [0, 1]) { const w = Math.sin(t * 6 + k * 1.3) * hr * 0.25; ctx.beginPath(); ctx.moveTo(hr * 0.9, hy - hr * 0.4); ctx.quadraticCurveTo(hr * 1.4, hy - hr * (0.3 - k * 0.1) + w, hr * (1.9 - k * 0.2), hy - hr * (0.1 - k * 0.3) + w * 1.5); ctx.lineTo(hr * (1.85 - k * 0.2), hy + hr * (0.02 + k * 0.3) + w * 1.5); ctx.quadraticCurveTo(hr * 1.35, hy - hr * (0.15 - k * 0.1) + w, hr * 0.9, hy - hr * 0.28); ctx.closePath(); ctx.fill(); }
    // face
    const browY = hy - hr * 0.08, eyeY = hy + hr * 0.08;
    ctx.strokeStyle = '#1b1b22'; ctx.lineCap = 'round'; ctx.lineWidth = hr * 0.11;
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * hr * 0.6, browY - (angry ? hr * 0.12 : 0)); ctx.lineTo(sd * hr * 0.15, browY + (angry ? hr * 0.08 : 0)); ctx.stroke(); }
    if (ko) { ctx.lineWidth = hr * 0.05; for (const sd of [-1, 1]) { ctx.beginPath(); for (let k = 0; k < 20; k++) { const an = k * 0.6 + t * 8, r = k / 20 * hr * 0.18; ctx.lineTo(sd * hr * 0.38 + Math.cos(an) * r, eyeY + Math.sin(an) * r); } ctx.stroke(); } }
    else if (hurt > 0.3) { ctx.lineWidth = hr * 0.07; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * hr * 0.52, eyeY - hr * 0.06); ctx.lineTo(sd * hr * 0.25, eyeY + hr * 0.02); ctx.lineTo(sd * hr * 0.52, eyeY + hr * 0.08); ctx.stroke(); } }
    else { for (const sd of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(sd * hr * 0.38, eyeY, hr * 0.16, hr * 0.1, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#1b1b22'; ctx.beginPath(); ctx.arc(sd * hr * 0.36, eyeY + hr * 0.01, hr * 0.065, 0, TAU); ctx.fill(); } }
    ctx.fillStyle = BX_SKIN_D; ctx.beginPath(); ctx.moveTo(0, eyeY + hr * 0.05); ctx.lineTo(-hr * 0.08, eyeY + hr * 0.3); ctx.lineTo(hr * 0.06, eyeY + hr * 0.3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d6d9e0'; ctx.beginPath(); ctx.moveTo(-hr * 0.42, eyeY + hr * 0.42); ctx.quadraticCurveTo(0, eyeY + hr * 0.28, hr * 0.42, eyeY + hr * 0.42); ctx.quadraticCurveTo(hr * 0.2, eyeY + hr * 0.52, 0, eyeY + hr * 0.44); ctx.quadraticCurveTo(-hr * 0.2, eyeY + hr * 0.52, -hr * 0.42, eyeY + hr * 0.42); ctx.fill();   // grey moustache
    if (shout || ko) { ctx.fillStyle = '#5a1018'; ctx.beginPath(); ctx.ellipse(0, eyeY + hr * 0.62, hr * 0.17, hr * (ko ? 0.08 : 0.14), 0, 0, TAU); ctx.fill(); }
    else { ctx.strokeStyle = '#6a3020'; ctx.lineWidth = hr * 0.05; ctx.beginPath(); ctx.moveTo(-hr * 0.15, eyeY + hr * 0.6); ctx.lineTo(hr * 0.15, eyeY + hr * 0.6); ctx.stroke(); }
    if (hurt > 0.2) { ctx.fillStyle = 'rgba(140,200,255,0.85)'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * hr * (1.2 + (1 - hurt) * 0.6), hy - hr * (0.4 - (1 - hurt) * 0.5), hr * 0.07, hr * 0.12, sd * 0.4, 0, TAU); ctx.fill(); } }
    if (ko) { for (let k = 0; k < 4; k++) { const an = t * 4 + k * TAU / 4; drawStar(Math.cos(an) * hr * 1.4, hy - hr * 1.3 + Math.sin(an) * hr * 0.35, hr * 0.22, '#ffe14a'); } }
    ctx.restore();
    // arms and gloves: guard, or the attacking arm cocked back
    for (const sd of [-1, 1]) {
      const shx = sd * s * 0.31, shy = -s * 0.96, att = a && sd === a.side && p > 0.0;
      let gx = sd * s * 0.2, gy = -s * 1.08 + Math.sin(t * 3 + sd) * s * 0.01, gs = 1;
      if (att && a.t - a.wind > 0.3) { /* back on guard */ } else if (att) { const cock = clamp(p / 0.35, 0, 1), e = cock * cock * (3 - 2 * cock); if (p < 0.35 || (a.feint && p > 0.75)) { gx = lerp(gx, sd * s * 0.5, e); gy = lerp(gy, a.kind === 'high' ? -s * 1.42 : -s * 0.95, e); gs = 1 - 0.15 * e; } else continue; }
      if (hurt > 0.3 && !att) { gx += sd * s * 0.06 * hurt; gy -= s * 0.04 * hurt; }
      const ex = lerp(shx, gx, 0.5) + sd * s * 0.12, ey = lerp(shy, gy, 0.5) + s * 0.12;
      ctx.strokeStyle = '#e7e9f0'; ctx.lineCap = 'round'; ctx.lineWidth = s * 0.12; ctx.beginPath(); ctx.moveTo(shx, shy); ctx.quadraticCurveTo(ex, ey, gx, gy + s * 0.04); ctx.stroke();
      ctx.strokeStyle = 'rgba(150,155,170,0.5)'; ctx.lineWidth = s * 0.03; ctx.beginPath(); ctx.moveTo(shx + sd * s * 0.03, shy + s * 0.04); ctx.quadraticCurveTo(ex + sd * s * 0.03, ey + s * 0.03, gx, gy + s * 0.07); ctx.stroke();
      if (att && p < 0.35) { ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr(a.kind === 'high' ? '255,90,60' : '255,170,60'), gx, gy, s * 0.7 * (0.6 + 0.4 * Math.sin(t * 25)), 0.8); ctx.globalCompositeOperation = 'source-over'; }
      rStamp(bxGloveSpr('sensei'), gx, gy, s * 0.42 * gs);
    }
    ctx.restore(); ctx.restore();
  },
  drawMaster(){
    const cx = W * 0.5, base = H * 0.88, s = H * 0.5, a = this.atk, p = a ? clamp(a.t / a.wind, 0, 1) : 0;
    const lunge = a && !a.feint && p > 0.55 ? (p - 0.55) * s * 0.25 : 0;
    this.drawSensei(cx, base - lunge * 0.3, s * (1 + lunge / s * 0.15), a, p);
    if (a) this.drawAttack(a, p, cx, base, s);
  },
  // the warning: a big icon with a closing ring that hits zero exactly when the punch lands
  drawAttack(a, p, cx, base, s){
    const high = a.kind === 'high', strikeP = 0.35;
    const over = Math.max(0, a.t - a.wind), back = clamp(1 - over / 0.35, 0, 1);   // after it lands it pulls back
    if (p >= strikeP && !(a.feint && p > 0.75) && back > 0) {   // the glove flying at you
      const k0 = clamp((p - strikeP) / (1 - strikeP), 0, 1), k = (a.feint ? Math.min(0.5, k0) * (p > 0.6 ? Math.max(0, 1 - (p - 0.6) / 0.15) : 1) : k0 * k0) * back;
      const sx = cx + a.side * s * 0.5, sy = base - (high ? s * 1.42 : s * 0.95), tx = W * 0.5 - a.side * W * 0.03, ty = high ? H * 0.1 : H * 0.6;
      const x = lerp(sx, tx, k), y = lerp(sy, ty, k), size = s * (0.36 + 0.95 * k);
      ctx.strokeStyle = '#e7e9f0'; ctx.lineCap = 'round'; ctx.lineWidth = s * (0.12 + 0.5 * k); ctx.beginPath(); ctx.moveTo(cx + a.side * s * 0.31, base - s * 0.96); ctx.lineTo(x, y + size * 0.15); ctx.stroke();
      ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,70,60'), x, y, size * 2.2, a.feint ? 0.3 : 0.4 + 0.5 * k); ctx.globalCompositeOperation = 'source-over';
      if (k > 0.2) { ctx.strokeStyle = `rgba(255,255,255,${0.35 * k})`; ctx.lineWidth = H * 0.004; for (let i = 0; i < 6; i++) { const an = i / 6 * TAU; ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * size * 0.45, y + Math.sin(an) * size * 0.45); ctx.lineTo(x + Math.cos(an) * size * 0.75, y + Math.sin(an) * size * 0.75); ctx.stroke(); } }
      rStamp(bxGloveSpr('sensei'), x, y, size);
    }
    if (p < 1.02 && !(a.feint && p > 0.75)) {
      const ix = W * (0.5 - a.side * 0.31), iy = H * 0.29, R = H * 0.075, left = Math.max(0, a.wind * (1 - p)), urgent = left < 0.6;   // beside him, away from the punching arm
      ctx.globalAlpha = clamp(p * 8, 0, 1);
      ctx.fillStyle = urgent ? 'rgba(160,10,20,0.75)' : 'rgba(10,20,50,0.7)'; ctx.beginPath(); ctx.arc(ix, iy, R, 0, TAU); ctx.fill();
      ctx.lineWidth = H * 0.008; ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.stroke();
      // closing ring: shrinks to the icon edge at impact
      ctx.strokeStyle = urgent ? '#ff5a5a' : high ? '#4fd27a' : '#7fe6ff'; ctx.lineWidth = H * 0.012; ctx.beginPath(); ctx.arc(ix, iy, R * (1 + 1.6 * (1 - p)), 0, TAU); ctx.stroke();
      ctx.lineWidth = H * 0.014; ctx.beginPath(); ctx.arc(ix, iy, R * 1.12, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - p)); ctx.stroke();
      if (high) {   // DUCK: chevrons pointing down
        ctx.fillStyle = '#4fd27a'; for (let k = 0; k < 2; k++) { const yy = iy - R * 0.35 + k * R * 0.38 + Math.sin(sceneT * 10) * R * 0.05; ctx.beginPath(); ctx.moveTo(ix - R * 0.45, yy); ctx.lineTo(ix, yy + R * 0.32); ctx.lineTo(ix + R * 0.45, yy); ctx.lineTo(ix + R * 0.45, yy + R * 0.14); ctx.lineTo(ix, yy + R * 0.46); ctx.lineTo(ix - R * 0.45, yy + R * 0.14); ctx.closePath(); ctx.fill(); }
      } else {      // BLOCK: a shield
        ctx.fillStyle = pGrad(ctx, 0, iy - R * 0.55, 0, iy + R * 0.6, [[0, '#bff6ff'], [1, '#2fa8d6']]); ctx.beginPath(); ctx.moveTo(ix, iy - R * 0.58); ctx.lineTo(ix + R * 0.46, iy - R * 0.4); ctx.quadraticCurveTo(ix + R * 0.46, iy + R * 0.25, ix, iy + R * 0.6); ctx.quadraticCurveTo(ix - R * 0.46, iy + R * 0.25, ix - R * 0.46, iy - R * 0.4); ctx.closePath(); ctx.fill(); ctx.lineWidth = H * 0.006; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      }
      rText(high ? 'DUCK!' : 'BLOCK!', ix, iy - R * 1.5, H * 0.055, high ? '#4fd27a' : '#7fe6ff', 'center', 900);
      if ((this.atkN || 0) <= 3) rText(high ? 'squat down' : 'hands up at your face', ix, iy + R * 1.45, H * 0.024, '#ffffff', 'center', 700);
      ctx.globalAlpha = 1;
      if (urgent && !a.feint) { const pu = 1 - left / 0.6; ctx.lineWidth = H * 0.03 * pu; ctx.strokeStyle = `rgba(255,40,40,${0.5 * pu})`; ctx.strokeRect(0, 0, W, H); }
    }
  },
  drawPad(p){
    const r = H * 0.075, life = clamp(1 - p.age / p.life, 0, 1), pop = clamp(p.age / 0.22, 0, 1), el = pop < 1 ? 1 + Math.sin(pop * Math.PI) * 0.25 - (1 - pop) * 0.6 : 1;
    const x = p.x, y = p.y + Math.sin(sceneT * 5 + p.ph) * H * 0.006;
    if (p.hit) { const f = (p.fade || 0) / 0.25; ctx.globalAlpha = Math.max(0, 1 - f); rStamp(bxPadSpr(), x, y, r / 0.32 * (1 + f * 0.6)); ctx.globalAlpha = 1; return; }
    ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,200,70'), x, y, r * 4.2, 0.35 + 0.15 * Math.sin(sceneT * 8 + p.ph)); ctx.globalCompositeOperation = 'source-over';
    rStamp(bxPadSpr(), x, y, r / 0.32 * el);
    ctx.lineCap = 'round'; ctx.lineWidth = r * 0.14; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(x, y, r * 1.28, 0, TAU); ctx.stroke();
    ctx.strokeStyle = life > 0.35 ? '#ffffff' : '#ff5a5a'; ctx.beginPath(); ctx.arc(x, y, r * 1.28, -Math.PI / 2, -Math.PI / 2 + TAU * life); ctx.stroke();
  },
  drawGloves(){
    const now = performance.now();
    if (this.blocking) {   // energy shield in front of you
      const x = W / 2, y = H * 0.82, R = H * 0.32, pu = 0.8 + 0.2 * Math.sin(sceneT * 12);
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = pRad(ctx, x, y, R * 0.6, x, y, R, [[0, 'rgba(80,200,255,0)'], [0.85, `rgba(110,220,255,${0.2 * pu})`], [1, 'rgba(110,220,255,0)']]); ctx.beginPath(); ctx.arc(x, y, R, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = `rgba(160,240,255,${0.6 * pu})`; ctx.lineWidth = H * 0.008; ctx.beginPath(); ctx.arc(x, y, R * 0.97, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.strokeStyle = `rgba(160,240,255,${0.18 * pu})`; ctx.lineWidth = 1.5; for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.arc(x, y, R * k / 6, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); }
      ctx.globalCompositeOperation = 'source-over';
      rText('BLOCKING', W / 2, H * 0.6, H * 0.035, '#7fe6ff', 'center', 900);
    }
    if (this.ducking) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, W, H * 0.06); ctx.fillRect(0, H * 0.94, W, H * 0.06); rText('DUCKING', W / 2, H * 0.6, H * 0.035, '#4fd27a', 'center', 900); }
    I.hands.forEach((hd, k) => {
      if (!handLive(hd, now)) { this.gloveP[k] = null; return; }
      const ext = this.f && this.f.length > 21 ? this.f[18 + k] : 0.8, sw = this.swing && this.swing.k === k ? this.swing.t / 0.18 : 0, sc = (1 + clamp(ext - 0.8, 0, 0.6) * 0.5) * (1 + sw * 0.35);
      const prev = this.gloveP[k];
      if (sw > 0 && prev) { ctx.globalAlpha = 0.25 * sw; for (let i = 1; i <= 3; i++) rStamp(bxGloveSpr(k ? 'blue' : 'red'), lerp(hd.x, prev.x, i * 0.3), lerp(hd.y, prev.y, i * 0.3), H * 0.2 * sc); ctx.globalAlpha = 1; }
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(hd.x + H * 0.01, hd.y + H * 0.05 * sc, H * 0.045 * sc, H * 0.015, 0, 0, TAU); ctx.fill();
      rStamp(bxGloveSpr(k ? 'blue' : 'red'), hd.x, hd.y, H * 0.2 * sc);
      if (!prev || Math.hypot(hd.x - prev.x, hd.y - prev.y) > 1) this.gloveP[k] = { x:hd.x, y:hd.y };
    });
  },
  drawFx(){
    for (const f of this.fx) {
      const u = clamp(f.life / f.max, 0, 1);
      switch (f.k) {
        case 'spark': ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u; ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.fill(); rStamp(rGlowSpr('255,220,150'), f.x, f.y, f.r * 6, u * 0.5); ctx.globalCompositeOperation = 'source-over'; break;
        case 'ring': ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u; ctx.strokeStyle = `rgba(${f.c},1)`; ctx.lineWidth = H * 0.012 * u; ctx.beginPath(); ctx.arc(f.x, f.y, lerp(f.r1, f.r0, u), 0, TAU); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; break;
        case 'streak': { const d0 = H * 0.07 + (1 - u) * f.len, d1 = d0 + f.len * u; ctx.globalAlpha = u; ctx.strokeStyle = '#fff6c0'; ctx.lineWidth = H * 0.008 * u; ctx.beginPath(); ctx.moveTo(f.x + Math.cos(f.a) * d0, f.y + Math.sin(f.a) * d0); ctx.lineTo(f.x + Math.cos(f.a) * d1, f.y + Math.sin(f.a) * d1); ctx.stroke(); break; }
        case 'boom': { const k = 1 - u, sc = k < 0.25 ? 0.5 + k / 0.25 * 0.7 : 1.2 - (k - 0.25) * 0.3; ctx.globalAlpha = Math.min(1, u * 2.5); ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); rStamp(bxBoomSpr(f.i), 0, 0, H * 0.28 * sc); ctx.restore(); break; }
        case 'stamp': { const k = 1 - u, sc = k < 0.15 ? 1.6 - k / 0.15 * 0.6 : 1; ctx.globalAlpha = Math.min(1, u * 3); ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(-0.08); ctx.scale(sc, sc); rText(f.txt, 0, 0, H * 0.085, f.col, 'center', 900); ctx.restore(); break; }
        case 'shieldflash': ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u; ctx.fillStyle = pRad(ctx, f.x, f.y + H * 0.16, H * 0.1, f.x, f.y + H * 0.16, H * 0.4, [[0, 'rgba(160,240,255,0.7)'], [1, 'rgba(160,240,255,0)']]); ctx.beginPath(); ctx.arc(f.x, f.y + H * 0.16, H * 0.4, Math.PI, 0); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; break;
        case 'overhead': { const k = 1 - u, x = W * (0.5 + f.side * (0.6 - k * 1.2)); ctx.globalAlpha = u; rStamp(bxGloveSpr('sensei'), x, f.y, H * 0.6); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = H * 0.006; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x + f.side * H * (0.15 + i * 0.05), f.y - H * 0.06 + i * H * 0.03); ctx.lineTo(x + f.side * H * (0.45 + i * 0.05), f.y - H * 0.06 + i * H * 0.03); ctx.stroke(); } break; }
        case 'crack': { const R = mulberry32(f.seed); ctx.globalAlpha = Math.min(1, u * 2) * 0.85; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = H * 0.004; for (let i = 0; i < 9; i++) { let x = f.x, y = f.y, an = R() * TAU; ctx.beginPath(); ctx.moveTo(x, y); for (let j = 0; j < 4; j++) { an += (R() - 0.5) * 0.8; const l = H * (0.04 + R() * 0.08); x += Math.cos(an) * l; y += Math.sin(an) * l; ctx.lineTo(x, y); } ctx.stroke(); } break; }
        case 'conf': ctx.globalAlpha = Math.min(1, u * 2); ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.scale(1, Math.cos(f.rot * 1.7)); ctx.fillStyle = f.c; ctx.fillRect(-f.w / 2, -f.h / 2, f.w, f.h); ctx.restore(); break;
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  },
  draw(now){
    ctx.save();
    if (this.shake > 0) ctx.translate(rand(-1, 1) * this.shake * H * 0.012, rand(-1, 1) * this.shake * H * 0.012);
    if (this.zoom > 0) { const z = 1 + this.zoom * 0.018; ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); }
    this.background(); this.drawMaster();
    for (const p of this.pads) this.drawPad(p);
    drawParts(this.parts); this.drawFx(); drawPops(this.pops); this.drawGloves();
    ctx.restore();
    if (this.flash > 0) { ctx.fillStyle = `rgba(${this.flashCol},${this.flash * 0.4})`; ctx.fillRect(0, 0, W, H); }
    if (this.hurtT > 0 || (this.state === 'fight' && this.hp < 35)) { const k = this.hurtT > 0 ? this.hurtT * 2 : 0.35 + 0.25 * Math.max(0, Math.sin(sceneT * 7.4)); ctx.fillStyle = pRad(ctx, W / 2, H / 2, H * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.6, [[0, 'rgba(255,0,0,0)'], [1, `rgba(220,20,30,${Math.min(0.75, k * 0.6)})`]]); ctx.fillRect(0, 0, W, H); }
    this.drawHud();
    if (this.state === 'ready') {
      rGlass(W * 0.2, H * 0.05, W * 0.6, H * 0.36, H * 0.04);
      rText('BOXING DOJO', W / 2, H * 0.12, H * 0.08, '#ffe14a', 'center', 900);
      text(String(Math.max(1, Math.ceil(3.2 - this.stateT))), W / 2, H * 0.24, H * 0.11, '#fff');
      rText('PUNCH the glowing pads  ·  hands up at your face = BLOCK  ·  squat = DUCK', W / 2, H * 0.34, H * 0.026, '#fff', 'center', 700);
    }
    if (this.msg && (this.state === 'intro' || this.state === 'outro' || this.state === 'lost')) {
      const big = this.state === 'intro' && this.msg.t > 0.8 ? this.msg.sub : this.msg.text, age = this.state === 'intro' && this.msg.t > 0.8 ? this.msg.t - 0.8 : this.msg.t, sc = age < 0.15 ? 1.8 - age / 0.15 * 0.8 : 1;
      ctx.save(); ctx.translate(W / 2, H * 0.33); ctx.scale(sc, sc); ctx.rotate(-0.04);
      text(big, 0, 0, H * 0.12, this.state === 'lost' ? '#ff5a5a' : big === 'FIGHT!' || big === 'KNOCKOUT!' ? '#ffe14a' : '#fff'); ctx.restore();
      if (this.state !== 'intro' && this.msg.sub) text(this.msg.sub, W / 2, H * 0.43, H * 0.04, '#ffe9a8', 'center', 700);
    }
  },
  drawHud(){
    const fk = Math.min(1, W / (H * 1.3)), bw = W * 0.32, by = H * 0.045, bh = H * 0.04;
    const bar = (x, k, kt, col, label, right) => {
      rGlass(x - H * 0.01, by - H * 0.012, bw + H * 0.02, bh + H * 0.024, H * 0.02, 'rgba(10,8,20,0.5)');
      const w = bw * clamp(k, 0, 1), wt = bw * clamp(kt, 0, 1);
      if (wt > w) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; roundRect(right ? x + bw - wt : x, by, Math.max(bh, wt), bh, bh / 2); ctx.fill(); }
      if (k > 0) { roundRect(right ? x + bw - Math.max(bh, w) : x, by, Math.max(bh, w), bh, bh / 2); ctx.fillStyle = pGrad(ctx, 0, by, 0, by + bh, [[0, col[0]], [1, col[1]]]); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.3)'; roundRect(right ? x + bw - Math.max(bh, w) + bh * 0.3 : x + bh * 0.3, by + bh * 0.12, Math.max(0, Math.max(bh, w) - bh * 0.6), bh * 0.25, bh * 0.12); ctx.fill(); }
      rText(label, right ? x + bw : x, by + bh + H * 0.032, H * 0.026 * fk, '#fff', right ? 'right' : 'left', 800);
    };
    const low = this.hp <= 35;
    bar(W * 0.03, this.hp / 100, this.hpTrail / 100, low ? ['#ff8a8a', '#c4101e'] : ['#8dffb0', '#1f9a55'], 'YOU', false);
    bar(W * 0.65, this.ehp / this.emax, this.ehpTrail / this.emax, ['#ffd27a', '#e07000'], 'SENSEI', true);
    rStamp(bxGloveSpr('red'), W * 0.03 - H * 0.005, by + bh / 2, H * 0.11); rStamp(bxGloveSpr('sensei'), W * 0.97 + H * 0.005, by + bh / 2, H * 0.11);
    // round badge with a time ring
    const cx = W / 2, cy = H * 0.085, R = H * 0.06, left = Math.max(0, this.roundLen - this.roundT), fight = this.state === 'fight' || this.state === 'intro';
    ctx.fillStyle = 'rgba(10,8,20,0.65)'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
    ctx.lineWidth = H * 0.008; ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.stroke();
    if (fight) { ctx.strokeStyle = left < 10 ? '#ff5a5a' : '#ffe14a'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + TAU * left / this.roundLen); ctx.stroke(); text(String(Math.ceil(left)), cx, cy + R * 0.05, R * 0.85, left < 10 ? '#ff8a8a' : '#fff'); }
    rText(`ROUND ${this.round}`, cx, cy + R * 1.45, H * 0.024 * fk, '#ffe9a8', 'center', 800);
    text(`${this.score} pts  ·  ● ${this.coinN}`, cx, cy + R * 2.0, H * 0.026 * fk, '#ffffff', 'center', 700);
    if (this.combo >= 2) {
      const mult = 1 + Math.floor(this.combo / 4), pulse = 1 + 0.06 * Math.sin(sceneT * 12);
      ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,140,40'), W / 2, H * 0.925, H * 0.5, 0.4); ctx.globalCompositeOperation = 'source-over';
      text(`${this.combo} HIT COMBO  ×${mult}`, W * 0.5, H * 0.925, H * 0.05 * fk * pulse, '#ffe14a');
      const k = clamp(this.comboT / 1.5, 0, 1), cw = W * 0.2; ctx.fillStyle = 'rgba(0,0,0,0.35)'; roundRect(W / 2 - cw / 2, H * 0.958, cw, H * 0.012, H * 0.006); ctx.fill(); ctx.fillStyle = '#ffe14a'; roundRect(W / 2 - cw / 2, H * 0.958, Math.max(H * 0.012, cw * k), H * 0.012, H * 0.006); ctx.fill();
      if (this.hist.length) text(this.hist.join(' – '), W * 0.5, H * 0.88, H * 0.03 * fk, '#fff', 'center', 800);
    }
    if (!(motionLive() && I.present) && this.state !== 'lost') text(motionLive() ? 'Step back into view' : 'Keyboard: A / S / D punch · B block · ↓ duck', W / 2, H * 0.985, H * 0.024, '#ffc24a', 'center', 700);
  },
});
(function(){ const base = scenes.boxing.update; scenes.boxing.update = function(dt){ this.stepBx(dt); base.call(this, dt); }; })();
