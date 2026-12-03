/* =====================================================================
   BALLOON BURST — ART, EFFECTS, HUD & SOUND (v15). The rules stay in 65_balloon.js.
   A carnival in the sky: glossy latex balloons, a fairground with a turning ferris wheel,
   hot-air balloons, birds, lanterns and fireworks, rubber-shred pops, confetti and a musical chain.
   ===================================================================== */
const BB_R = 0.45;   // balloon radius inside its sprite, in sprite units (1 unit = RU px)
const BBART = [
  { top:'#2f8fff', mid:'#78c3ff', bot:'#e4f5ff', sun:[0.84, 0.15], sunR:0.065, glow:'255,246,205', cloud:'day', rays:true,
    hillFar:['#9fd6c4', '#7fc0ad'], hill:['#76c95f', '#3f9a4c'], tent:['#ff4d5e', '#ffffff'], str:'rgba(255,255,255,0.8)', haze:'220,240,255', bird:'rgba(40,50,80,0.75)' },
  { top:'#3b2470', mid:'#ff6a7d', bot:'#ffc98c', sun:[0.3, 0.76], sunR:0.11, glow:'255,150,90', cloud:'dusk',
    hillFar:['#a2507e', '#874270'], hill:['#4d2350', '#2c1236'], tent:['#a8304a', '#e8b8a8'], str:'rgba(255,225,215,0.8)', haze:'255,170,140', bird:'rgba(50,20,50,0.85)' },
  { top:'#050822', mid:'#191a58', bot:'#463888', moon:true, sun:[0.8, 0.17], sunR:0.05, glow:'170,185,255', cloud:'night', stars:true,
    hillFar:['#26245a', '#1c1a48'], hill:['#12122e', '#08081a'], tent:['#6a1a3a', '#4a4070'], str:'rgba(220,225,255,0.7)', haze:'90,80,170', bird:'rgba(0,0,0,0)' },
];
const BB_CONF = ['#ff5a6e', '#ffb02e', '#4fd27a', '#4db8ff', '#b46bff', '#ff7ad9', '#ffe14a', '#ffffff'];

/* ---------------- balloon sprites ---------------- */
function bbPath(g, r){
  g.beginPath(); g.moveTo(0, -r * 1.12);
  g.bezierCurveTo(r * 0.62, -r * 1.12, r * 1.04, -r * 0.7, r * 1.0, -r * 0.05);
  g.bezierCurveTo(r * 0.97, r * 0.55, r * 0.45, r * 0.98, 0, r * 1.1);
  g.bezierCurveTo(-r * 0.45, r * 0.98, -r * 0.97, r * 0.55, -r * 1.0, -r * 0.05);
  g.bezierCurveTo(-r * 1.04, -r * 0.7, -r * 0.62, -r * 1.12, 0, -r * 1.12);
  g.closePath();
}
// a print that wraps around the curved surface (squashed towards the edge)
function bbWrap(g, r, x, y, fn){ const d = Math.hypot(x / r, y / (r * 1.1)); if (d > 0.98) return; const k = Math.sqrt(1 - d * d); g.save(); g.translate(x, y); g.rotate(Math.atan2(y, x)); g.scale(0.3 + 0.7 * k, 1); g.rotate(-Math.atan2(y, x)); fn(); g.restore(); }
function bbStar(g, x, y, ro, ri, n = 5, rot = -Math.PI / 2){ g.beginPath(); for (let k = 0; k < n * 2; k++) { const a = rot + k * Math.PI / n, q = k % 2 ? ri : ro; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
function bbKnot(g, r, c, d){
  g.fillStyle = d; g.beginPath(); g.moveTo(-r * 0.05, r * 1.06); g.lineTo(r * 0.05, r * 1.06); g.lineTo(r * 0.14, r * 1.24); g.quadraticCurveTo(0, r * 1.29, -r * 0.14, r * 1.24); g.closePath(); g.fill();
  g.fillStyle = c; g.beginPath(); g.ellipse(0, r * 1.1, r * 0.07, r * 0.045, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(-r * 0.05, r * 1.17, r * 0.025, r * 0.04, 0.4, 0, TAU); g.fill();
}
function bbGloss(g, r, k = 1){
  g.fillStyle = pRad(g, -r * 0.4, -r * 0.55, 0, -r * 0.4, -r * 0.55, r * 0.42, [[0, `rgba(255,255,255,${0.9 * k})`], [0.5, `rgba(255,255,255,${0.35 * k})`], [1, 'rgba(255,255,255,0)']]);
  g.save(); g.translate(-r * 0.4, -r * 0.52); g.rotate(-0.55); g.scale(0.55, 1); g.beginPath(); g.arc(0, 0, r * 0.42, 0, TAU); g.restore(); g.fill();
  g.fillStyle = `rgba(255,255,255,${0.95 * k})`; g.beginPath(); g.ellipse(-r * 0.47, -r * 0.6, r * 0.07, r * 0.15, -0.55, 0, TAU); g.fill();
  g.beginPath(); g.arc(-r * 0.2, -r * 0.84, r * 0.045, 0, TAU); g.fill();
  g.fillStyle = `rgba(255,255,255,${0.18 * k})`; g.beginPath(); g.ellipse(r * 0.45, r * 0.2, r * 0.12, r * 0.38, 0.25, 0, TAU); g.fill();
}
// v: 0 plain · 1 polka dots · 2 stripes · 3 stars
function bbBalloonSpr(col, v){
  return rSpr('bb' + col + v, 1.3, 1.3, 0.65, 0.6, (g, u) => {
    const r = u * BB_R, L = lighten(col, 0.6), D = shade(col, 0.55), DD = shade(col, 0.32), rgbL = lighten(col, 0.75).match(/\d+/g).join(',');
    bbPath(g, r); g.save(); g.clip();
    g.fillStyle = pRad(g, -r * 0.35, -r * 0.45, r * 0.05, 0, 0, r * 1.25, [[0, L], [0.42, col], [0.82, D], [1, DD]]); g.fillRect(-r * 1.2, -r * 1.3, r * 2.4, r * 2.6);
    g.fillStyle = 'rgba(255,255,255,0.62)';
    if (v === 1) { for (let yy = -1; yy <= 1.01; yy += 0.5) for (let xx = -1; xx <= 1.01; xx += 0.5) { const x = (xx + (Math.round(yy * 2) % 2 ? 0.25 : 0)) * r, y = yy * r; bbWrap(g, r, x, y, () => { g.beginPath(); g.arc(0, 0, r * 0.12, 0, TAU); g.fill(); }); } }
    if (v === 2) { g.beginPath(); g.ellipse(0, 0, r * 0.42, r * 1.2, 0, 0, TAU); g.ellipse(0, 0, r * 0.18, r * 1.2, 0, 0, TAU); g.ellipse(0, 0, r * 0.88, r * 1.2, 0, 0, TAU); g.ellipse(0, 0, r * 0.68, r * 1.2, 0, 0, TAU); g.fill('evenodd'); }
    if (v === 3) for (const [x, y, s] of [[0, -0.1, 0.3], [-0.55, 0.35, 0.18], [0.5, -0.55, 0.16], [0.55, 0.45, 0.16], [-0.5, -0.6, 0.14]]) bbWrap(g, r, x * r, y * r, () => { bbStar(g, 0, 0, s * r, s * r * 0.45); g.fill(); });
    // latex is translucent: light glows through the lower-right side
    g.fillStyle = pRad(g, r * 0.35, r * 0.6, 0, r * 0.35, r * 0.6, r * 0.85, [[0, `rgba(${rgbL},0.55)`], [1, `rgba(${rgbL},0)`]]); g.fillRect(-r * 1.2, -r * 1.3, r * 2.4, r * 2.6);
    g.fillStyle = pRad(g, -r * 0.1, -r * 0.15, r * 0.7, 0, 0, r * 1.2, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.3)']]); g.fillRect(-r * 1.2, -r * 1.3, r * 2.4, r * 2.6);
    g.restore();
    g.lineWidth = r * 0.035; g.strokeStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.arc(0, -r * 0.05, r * 0.93, -0.5, 0.9); g.stroke();
    bbGloss(g, r);
    bbKnot(g, r, col, D);
  });
}
function bbGoldSpr(){
  return rSpr('bbgold', 1.3, 1.3, 0.65, 0.6, (g, u) => {
    const r = u * BB_R;
    bbPath(g, r); g.save(); g.clip();
    g.fillStyle = pGrad(g, -r, -r, r, r * 1.1, [[0, '#fff7c4'], [0.18, '#ffd84a'], [0.36, '#c98a00'], [0.5, '#ffe98a'], [0.66, '#e0a000'], [0.84, '#8a5600'], [1, '#d9a21a']]); g.fillRect(-r * 1.2, -r * 1.3, r * 2.4, r * 2.6);
    g.fillStyle = pRad(g, -r * 0.3, -r * 0.4, 0, 0, 0, r * 1.2, [[0, 'rgba(255,255,230,0.55)'], [0.6, 'rgba(255,220,120,0)'], [1, 'rgba(90,50,0,0.45)']]); g.fillRect(-r * 1.2, -r * 1.3, r * 2.4, r * 2.6);
    // embossed star
    bbStar(g, r * 0.04, r * 0.06, r * 0.52, r * 0.22); g.fillStyle = 'rgba(110,60,0,0.45)'; g.fill();
    bbStar(g, 0, 0, r * 0.52, r * 0.22); g.fillStyle = pGrad(g, 0, -r * 0.5, 0, r * 0.5, [[0, '#fffbe0'], [0.5, '#ffd23f'], [1, '#e89a00']]); g.fill();
    g.lineWidth = r * 0.03; g.strokeStyle = 'rgba(255,255,255,0.8)'; g.stroke();
    g.restore();
    g.lineWidth = r * 0.04; g.strokeStyle = 'rgba(255,250,200,0.7)'; bbPath(g, r * 0.985); g.stroke();
    bbGloss(g, r, 1.1);
    bbKnot(g, r, '#ffd23f', '#a86d05');
  });
}
function bbSpikeSpr(){
  return rSpr('bbspike', 1.6, 1.6, 0.8, 0.78, (g, u) => {
    const r = u * BB_R, n = 12;
    for (let i = 0; i < n; i++) {   // steel spikes
      const a = i / n * TAU, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca, b0 = r * 0.85, tip = r * 1.5, w = r * 0.17;
      const bx = ca * b0, by = sa * b0 * 1.08, tx = ca * tip, ty = sa * tip * 1.08;
      g.fillStyle = pGrad(g, bx + px * w, by + py * w, bx - px * w, by - py * w, [[0, '#3a3c48'], [0.45, '#e8ecf5'], [0.6, '#a8aebd'], [1, '#2a2c35']]);
      g.beginPath(); g.moveTo(bx + px * w, by + py * w); g.lineTo(tx, ty); g.lineTo(bx - px * w, by - py * w); g.closePath(); g.fill();
      g.lineWidth = r * 0.025; g.strokeStyle = 'rgba(20,10,20,0.6)'; g.stroke();
    }
    bbPath(g, r); g.save(); g.clip();
    g.fillStyle = pRad(g, -r * 0.35, -r * 0.45, r * 0.05, 0, 0, r * 1.25, [[0, '#c45a8e'], [0.4, '#7a1f56'], [0.85, '#3a0c2c'], [1, '#1c0416']]); g.fillRect(-r * 1.2, -r * 1.3, r * 2.4, r * 2.6);
    g.fillStyle = pRad(g, 0, r * 0.65, 0, 0, r * 0.65, r * 0.8, [[0, 'rgba(255,60,90,0.45)'], [1, 'rgba(255,60,90,0)']]); g.fillRect(-r * 1.2, -r * 1.3, r * 2.4, r * 2.6);
    g.restore();
    // angry face
    g.lineCap = 'round'; g.strokeStyle = '#1a0412'; g.lineWidth = r * 0.13;
    g.beginPath(); g.moveTo(-r * 0.58, -r * 0.38); g.lineTo(-r * 0.12, -r * 0.14); g.moveTo(r * 0.58, -r * 0.38); g.lineTo(r * 0.12, -r * 0.14); g.stroke();
    for (const s of [-1, 1]) {
      g.fillStyle = pRad(g, s * r * 0.3, r * 0.02, 0, s * r * 0.3, r * 0.02, r * 0.2, [[0, '#fff6a0'], [0.4, '#ffb020'], [1, '#ff2a2a']]); g.beginPath(); g.ellipse(s * r * 0.3, r * 0.03, r * 0.17, r * 0.12, s * 0.25, 0, TAU); g.fill();
      g.fillStyle = '#1a0412'; g.beginPath(); g.arc(s * r * 0.26, r * 0.05, r * 0.055, 0, TAU); g.fill();
    }
    g.fillStyle = '#1a0412'; g.beginPath(); g.moveTo(-r * 0.42, r * 0.45); g.quadraticCurveTo(0, r * 0.3, r * 0.42, r * 0.45); g.quadraticCurveTo(0, r * 0.72, -r * 0.42, r * 0.45); g.fill();
    g.fillStyle = '#fff'; for (let k = 0; k < 5; k++) { const x = -r * 0.3 + k * r * 0.15; g.beginPath(); g.moveTo(x - r * 0.06, r * 0.42); g.lineTo(x + r * 0.06, r * 0.42); g.lineTo(x, r * 0.53); g.closePath(); g.fill(); }
    bbGloss(g, r, 0.6);
    bbKnot(g, r, '#7a1f56', '#3a0c2c');
  });
}
// comic "POP!" starburst
function bbBurstSpr(style){
  return rSpr('bbburst' + style, 1, 1, 0.5, 0.5, (g, u) => {
    const [fill, edge] = style === 'gold' ? ['#fff3a0', '#ff9a1a'] : style === 'bad' ? ['#3a0c2c', '#ff3b5c'] : ['#ffffff', '#ff4f8a'];
    g.beginPath(); for (let k = 0; k < 28; k++) { const a = k / 28 * TAU, q = (k % 2 ? 0.3 : 0.46) * u * (0.92 + 0.08 * Math.sin(k * 2.7)); g.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.8); } g.closePath();
    g.fillStyle = edge; g.fill(); g.save(); g.scale(0.84, 0.84); g.fillStyle = fill; g.fill(); g.restore();
  });
}
function bbHotAirSpr(v, night){
  return rSpr('bbhab' + v + night, 1.0, 1.45, 0.5, 0.5, (g, u) => {
    const r = u * 0.4, cols = [['#ff5a5a', '#ffd23f'], ['#4db8ff', '#ffffff'], ['#b46bff', '#ff9ad9'], ['#4fd27a', '#ffb02e']][v % 4];
    const env = () => { g.beginPath(); g.moveTo(0, -r); g.bezierCurveTo(r * 1.35, -r, r * 1.2, r * 0.55, r * 0.32, r * 1.05); g.lineTo(-r * 0.32, r * 1.05); g.bezierCurveTo(-r * 1.2, r * 0.55, -r * 1.35, -r, 0, -r); g.closePath(); };
    env(); g.save(); g.clip();
    for (let k = -4; k < 4; k++) { g.fillStyle = cols[(k + 8) % 2]; g.beginPath(); g.ellipse(0, 0, Math.abs(k + 1) * r * 0.3, r * 1.4, 0, 0, TAU); g.ellipse(0, 0, Math.abs(k) * r * 0.3, r * 1.4, 0, 0, TAU); g.fill('evenodd'); }
    g.fillStyle = pRad(g, -r * 0.4, -r * 0.4, r * 0.1, 0, 0, r * 1.4, [[0, 'rgba(255,255,255,0.35)'], [0.6, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.45)']]); g.fillRect(-r * 1.5, -r * 1.2, r * 3, r * 2.4);
    if (night) { g.fillStyle = 'rgba(10,10,40,0.55)'; g.fillRect(-r * 1.5, -r * 1.2, r * 3, r * 2.4); g.fillStyle = pRad(g, 0, r * 1.1, 0, 0, r * 1.1, r * 1.2, [[0, 'rgba(255,170,60,0.85)'], [1, 'rgba(255,120,40,0)']]); g.fillRect(-r * 1.5, -r * 1.2, r * 3, r * 2.4); }
    g.restore();
    g.strokeStyle = 'rgba(60,40,30,0.8)'; g.lineWidth = r * 0.03; g.beginPath(); g.moveTo(-r * 0.3, r * 1.05); g.lineTo(-r * 0.16, r * 1.45); g.moveTo(r * 0.3, r * 1.05); g.lineTo(r * 0.16, r * 1.45); g.stroke();
    g.fillStyle = pGrad(g, -r * 0.18, 0, r * 0.18, 0, [[0, '#6a4220'], [0.5, '#b5793a'], [1, '#5a361a']]); g.beginPath(); g.roundRect ? g.roundRect(-r * 0.18, r * 1.42, r * 0.36, r * 0.26, r * 0.04) : g.rect(-r * 0.18, r * 1.42, r * 0.36, r * 0.26); g.fill();
  });
}
function bbWheelSpr(night){
  return rSpr('bbwheel' + night, 1.3, 1.3, 0.65, 0.65, (g, u) => {
    const R = u * 0.6, steel = night ? '#9aa0d0' : '#ffffff', edge = night ? '#3a3a70' : '#6a7a9a';
    g.lineCap = 'round';
    for (const [rr, w] of [[R, 0.035], [R * 0.86, 0.018], [R * 0.3, 0.03]]) { g.strokeStyle = edge; g.lineWidth = u * w * 1.6; g.beginPath(); g.arc(0, 0, rr, 0, TAU); g.stroke(); g.strokeStyle = steel; g.lineWidth = u * w; g.stroke(); }
    for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; g.strokeStyle = steel; g.lineWidth = u * 0.008; g.beginPath(); g.moveTo(Math.cos(a) * R * 0.1, Math.sin(a) * R * 0.1); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); g.stroke(); }
    for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, b = (k + 1) / 16 * TAU; g.strokeStyle = steel; g.lineWidth = u * 0.006; g.beginPath(); g.moveTo(Math.cos(a) * R * 0.86, Math.sin(a) * R * 0.86); g.lineTo(Math.cos(b) * R, Math.sin(b) * R); g.stroke(); }
    for (let k = 0; k < 32; k++) { const a = k / 32 * TAU; g.fillStyle = night ? ['#ffe14a', '#ff7ad9', '#7fe6ff'][k % 3] : '#ffd23f'; g.beginPath(); g.arc(Math.cos(a) * R, Math.sin(a) * R, u * 0.012, 0, TAU); g.fill(); }
    g.fillStyle = pRad(g, -u * 0.01, -u * 0.01, 0, 0, 0, u * 0.06, [[0, '#ffffff'], [1, night ? '#5a5aa0' : '#ff5a6e']]); g.beginPath(); g.arc(0, 0, u * 0.06, 0, TAU); g.fill();
  });
}

/* ---------------- the sky + fairground backdrop (baked once per sky) ---------------- */
function bbRidge(R, w, base, amp, n){ const ph = [R() * TAU, R() * TAU, R() * TAU]; return x => base - amp * (0.55 * Math.sin(x / w * TAU * 1.3 + ph[0]) + 0.3 * Math.sin(x / w * TAU * 3.1 + ph[1]) + 0.15 * Math.sin(x / w * TAU * n + ph[2])); }
function bbSky(i){
  return rLayer('bbsky' + i, W, H, (g, w, h) => {
    const A = BBART[i], R = mulberry32(900 + i * 17);
    g.fillStyle = pGrad(g, 0, 0, 0, h, [[0, A.top], [0.55, A.mid], [1, A.bot]]); g.fillRect(0, 0, w, h);
    if (A.stars) {
      g.save(); g.translate(w * 0.45, h * 0.35); g.rotate(-0.4); g.fillStyle = pGrad(g, 0, -h * 0.16, 0, h * 0.16, [[0, 'rgba(150,120,255,0)'], [0.5, 'rgba(180,160,255,0.16)'], [1, 'rgba(150,120,255,0)']]); g.fillRect(-w, -h * 0.16, w * 2, h * 0.32); g.restore();
      for (let n = 0; n < 320; n++) { const y = R() * h * 0.8; g.globalAlpha = (0.2 + R() * 0.8) * (1 - y / h); g.fillStyle = R() < 0.15 ? '#ffd9b0' : R() < 0.3 ? '#bcd3ff' : '#fff'; g.beginPath(); g.arc(R() * w, y, 0.5 + R() * 1.4, 0, TAU); g.fill(); }
      g.globalAlpha = 1;
    }
    const sx = A.sun[0] * w, sy = A.sun[1] * h, sr = h * A.sunR;
    g.fillStyle = pRad(g, sx, sy, sr * 0.5, sx, sy, sr * 9, [[0, `rgba(${A.glow},0.7)`], [0.25, `rgba(${A.glow},0.22)`], [1, `rgba(${A.glow},0)`]]); g.fillRect(0, 0, w, h);
    if (A.rays) { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(sx, sy); for (let k = 0; k < 16; k++) { g.rotate(TAU / 16 + (k % 3) * 0.04); g.fillStyle = pGrad(g, 0, 0, h * 0.75, 0, [[0, 'rgba(255,252,230,0.11)'], [1, 'rgba(255,252,230,0)']]); g.beginPath(); g.moveTo(0, 0); g.lineTo(h * 0.75, -h * (0.02 + (k % 4) * 0.012)); g.lineTo(h * 0.75, h * (0.02 + (k % 4) * 0.012)); g.closePath(); g.fill(); } g.restore(); }
    if (A.moon) {
      g.fillStyle = pRad(g, sx - sr * 0.3, sy - sr * 0.3, sr * 0.1, sx, sy, sr, [[0, '#ffffff'], [0.7, '#e3e9fb'], [1, '#b9c4e6']]); g.beginPath(); g.arc(sx, sy, sr, 0, TAU); g.fill();
      g.fillStyle = 'rgba(140,150,190,0.35)'; for (const [cx, cy, cr] of [[-0.3, -0.2, 0.22], [0.25, 0.1, 0.16], [-0.05, 0.4, 0.12], [0.35, -0.35, 0.09]]) { g.beginPath(); g.arc(sx + cx * sr, sy + cy * sr, cr * sr, 0, TAU); g.fill(); }
    } else {
      g.fillStyle = pRad(g, sx, sy, 0, sx, sy, sr, [[0, '#ffffff'], [0.55, i === 1 ? '#ffe2a0' : '#fffbe6'], [1, `rgba(${A.glow},0.9)`]]); g.beginPath(); g.arc(sx, sy, sr, 0, TAU); g.fill();
      if (i === 1) { g.fillStyle = 'rgba(255,110,90,0.4)'; for (let k = 0; k < 4; k++) g.fillRect(sx - sr, sy + sr * (0.15 + k * 0.2), sr * 2, sr * 0.05 * (k + 1)); }
    }
    // thin haze streaks low in the sky
    for (let k = 0; k < 6; k++) { const y = h * (0.55 + R() * 0.2); g.fillStyle = `rgba(${A.haze},${0.08 + R() * 0.1})`; g.beginPath(); g.ellipse(R() * w, y, w * (0.15 + R() * 0.2), h * 0.012, 0, 0, TAU); g.fill(); }
    // far hills with tiny trees
    const far = bbRidge(R, w, h * 0.8, h * 0.045, 7);
    g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += w / 80) g.lineTo(x, far(x)); g.lineTo(w, h); g.closePath(); g.fillStyle = pGrad(g, 0, h * 0.74, 0, h, [[0, A.hillFar[0]], [1, A.hillFar[1]]]); g.fill();
    for (let k = 0; k < 50; k++) { const x = R() * w, y = far(x) + h * 0.004; g.fillStyle = A.hillFar[1]; g.beginPath(); g.arc(x, y - h * 0.008, h * (0.007 + R() * 0.008), 0, TAU); g.fill(); }
    g.fillStyle = pGrad(g, 0, h * 0.72, 0, h * 0.86, [[0, `rgba(${A.haze},0)`], [1, `rgba(${A.haze},0.35)`]]); g.fillRect(0, h * 0.72, w, h * 0.14);
    // fairground: ferris-wheel legs, tents, stalls, bunting
    const near = bbRidge(R, w, h * 0.905, h * 0.02, 5), night = i === 2;
    const wx = w * 0.16, wy = h * 0.765, WR = h * 0.135;
    g.strokeStyle = night ? '#2a2a55' : i === 1 ? '#5a3050' : '#8794b0'; g.lineWidth = h * 0.009; g.lineCap = 'round';
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx + s * WR * 0.55, near(wx) + h * 0.01); g.stroke(); }
    g.lineWidth = h * 0.004; g.beginPath(); g.moveTo(wx - WR * 0.3, wy + WR * 0.5); g.lineTo(wx + WR * 0.3, wy + WR * 0.5); g.stroke();
    const tent = (cx, bw, bh, stripes) => {
      const base = near(cx) + h * 0.01, top = base - bh, [c1, c2] = A.tent;
      g.save(); g.beginPath(); g.moveTo(cx - bw / 2, base); g.lineTo(cx - bw / 2, top + bh * 0.42); g.lineTo(cx, top); g.lineTo(cx + bw / 2, top + bh * 0.42); g.lineTo(cx + bw / 2, base); g.closePath(); g.clip();
      for (let k = 0; k < stripes; k++) { g.fillStyle = k % 2 ? c2 : c1; g.beginPath(); g.moveTo(cx, top); g.lineTo(cx - bw / 2 + k * bw / stripes, base); g.lineTo(cx - bw / 2 + (k + 1) * bw / stripes, base); g.closePath(); g.fill(); }
      g.fillStyle = pGrad(g, cx - bw / 2, 0, cx + bw / 2, 0, [[0, 'rgba(0,0,0,0.3)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.35)']]); g.fillRect(cx - bw / 2, top, bw, bh);
      if (night) { g.fillStyle = 'rgba(10,10,40,0.45)'; g.fillRect(cx - bw / 2, top, bw, bh); }
      g.restore();
      g.fillStyle = c1; for (let k = 0; k < 8; k++) { const x = cx - bw / 2 + (k + 0.5) * bw / 8, y = top + bh * 0.42 + Math.abs(x - cx) / (bw / 2) * 0 ; g.beginPath(); g.arc(x, top + bh * 0.42 - (1 - Math.abs(x - cx) / (bw / 2)) * bh * 0.42 + bh * 0.02, bw / 16, 0, Math.PI); g.fill(); }
      g.fillStyle = night ? '#1a0a1a' : '#3a1a1a'; g.beginPath(); g.moveTo(cx - bw * 0.08, base); g.lineTo(cx, base - bh * 0.32); g.lineTo(cx + bw * 0.08, base); g.closePath(); g.fill();
      g.strokeStyle = night ? '#8a8ab0' : '#5a5a6a'; g.lineWidth = h * 0.003; g.beginPath(); g.moveTo(cx, top); g.lineTo(cx, top - bh * 0.18); g.stroke();
      g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(cx, top - bh * 0.18); g.lineTo(cx + bh * 0.12, top - bh * 0.14); g.lineTo(cx, top - bh * 0.1); g.fill();
      if (night) { g.save(); g.shadowColor = '#ffcf6a'; g.shadowBlur = h * 0.01; g.fillStyle = '#fff1b0'; for (let k = 0; k <= 10; k++) { const t = k / 10; g.beginPath(); g.arc(cx - bw / 2 + t * bw, top + bh * 0.42 - (1 - Math.abs(t - 0.5) * 2) * bh * 0.42, h * 0.0035, 0, TAU); g.fill(); } g.restore(); }
    };
    tent(w * 0.72, h * 0.3, h * 0.17, 10); tent(w * 0.9, h * 0.18, h * 0.11, 8); tent(w * 0.44, h * 0.13, h * 0.08, 6);
    for (let k = 0; k < 4; k++) {   // little food stalls
      const cx = w * (0.28 + k * 0.05), base = near(cx) + h * 0.01, bw = h * 0.06, bh = h * 0.05;
      g.fillStyle = night ? '#2a2550' : '#f4ead8'; g.fillRect(cx - bw / 2, base - bh, bw, bh);
      if (night) { g.fillStyle = 'rgba(255,200,110,0.85)'; g.fillRect(cx - bw * 0.35, base - bh * 0.75, bw * 0.7, bh * 0.35); }
      for (let s = 0; s < 5; s++) { g.fillStyle = s % 2 ? (night ? '#6a5a90' : '#ffffff') : BCOLORS[(k + 1) % 6]; g.beginPath(); g.moveTo(cx - bw * 0.6 + s * bw * 0.24, base - bh); g.lineTo(cx - bw * 0.6 + (s + 1) * bw * 0.24, base - bh); g.lineTo(cx - bw * 0.6 + (s + 1) * bw * 0.24, base - bh * 0.82); g.arc(cx - bw * 0.48 + s * bw * 0.24, base - bh * 0.82, bw * 0.12, 0, Math.PI); g.closePath(); g.fill(); }
    }
    // near ground with tree clumps
    g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += w / 80) g.lineTo(x, near(x)); g.lineTo(w, h); g.closePath(); g.fillStyle = pGrad(g, 0, h * 0.87, 0, h, [[0, A.hill[0]], [1, A.hill[1]]]); g.fill();
    for (const tx of [0.03, 0.07, 0.33, 0.58, 0.97]) { const x = w * tx, y = near(x); for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? A.hill[1] : A.hill[0]; g.beginPath(); g.arc(x + (k - 1.5) * h * 0.018, y - h * (0.02 + (k % 2) * 0.012), h * 0.024, 0, TAU); g.fill(); } }
    // bunting strung across the fair
    const poles = [0.3, 0.5, 0.62, 0.84].map(t => w * t);
    for (const x of poles) { g.strokeStyle = night ? '#3a3a6a' : '#6a5a5a'; g.lineWidth = h * 0.004; g.beginPath(); g.moveTo(x, near(x)); g.lineTo(x, near(x) - h * 0.1); g.stroke(); }
    for (let p = 0; p < poles.length - 1; p++) {
      const x0 = poles[p], x1 = poles[p + 1], y0 = near(x0) - h * 0.1, y1 = near(x1) - h * 0.1, sag = h * 0.03, P = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag];
      g.strokeStyle = A.str; g.lineWidth = h * 0.0018; g.beginPath(); for (let t = 0; t <= 1.001; t += 0.05) g.lineTo(...P(t)); g.stroke();
      const nF = Math.round((x1 - x0) / (h * 0.025));
      for (let k = 1; k < nF; k++) { const [x, y] = P(k / nF); if (night) { g.save(); g.shadowColor = BB_CONF[k % 7]; g.shadowBlur = h * 0.012; g.fillStyle = BB_CONF[k % 7]; g.beginPath(); g.arc(x, y + h * 0.004, h * 0.004, 0, TAU); g.fill(); g.restore(); } else { g.fillStyle = BB_CONF[k % 7]; g.globalAlpha = i === 1 ? 0.7 : 1; g.beginPath(); g.moveTo(x - h * 0.008, y); g.lineTo(x + h * 0.008, y); g.lineTo(x, y + h * 0.02); g.closePath(); g.fill(); g.globalAlpha = 1; } }
    }
    g.fillStyle = pGrad(g, 0, h * 0.85, 0, h, [[0, 'rgba(0,0,0,0)'], [1, night ? 'rgba(0,0,10,0.5)' : 'rgba(0,20,10,0.25)']]); g.fillRect(0, h * 0.85, w, h * 0.15);
  });
}

// cached text with a vertical gradient fill (big HUD numbers and banners change rarely — text is slow on TV browsers)
const BBTXT = new Map();
function bbText(str, x, y, size, stops, align = 'center'){
  size = Math.round(size); const key = str + '|' + size + '|' + stops.join();
  let c = BBTXT.get(key);
  if (!c) {
    if (BBTXT.size > 80) BBTXT.clear();
    const f = `900 ${size}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`; ctx.font = f;
    const w = Math.ceil(ctx.measureText(str).width + size * 0.4), h = Math.ceil(size * 1.5); c = pCanvas(w, h); const g = c.getContext('2d');
    g.font = f; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = Math.max(3, size / 7); g.strokeStyle = 'rgba(0,0,0,0.45)'; g.strokeText(str, w / 2, h / 2);
    g.fillStyle = stops.length > 1 ? pGrad(g, 0, h / 2 - size / 2, 0, h / 2 + size / 2, stops.map((col, i) => [i / (stops.length - 1), col])) : stops[0]; g.fillText(str, w / 2, h / 2);
    BBTXT.set(key, c);
  }
  const dx = align === 'left' ? x - size * 0.2 : align === 'right' ? x - c.width + size * 0.2 : x - c.width / 2;
  ctx.drawImage(c, dx, y - c.height / 2);
}

/* ---------------- sound ---------------- */
const BB_SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31];
const bbSnd = {
  P(x){ return clamp(x / W * 2 - 1, -0.85, 0.85); },
  // a real balloon pop: a sharp crack, a rubbery body, a low thump, a little flap, and a musical note that climbs with the chain
  pop(b, chain){
    const p = this.P(b.x), big = clamp(b.rad / (H * 0.08), 0.75, 1.3);
    zNoiseBurst(0.03, 0.24, 'highpass', 1600, { att:0.0005, pan:p });
    zNoiseBurst(0.1, 0.18, 'bandpass', 1100 / big, { to:260, q:1.1, att:0.001, pan:p });
    zTone(150 / big, 0.09, 'sine', 0.13, { to:55, att:0.001, pan:p });
    zNoiseBurst(0.14, 0.05, 'bandpass', 2800, { to:700, q:3, att:0.003, delay:0.02, pan:p });
    if (chain > 0) {
      const idx = chain <= BB_SCALE.length ? chain - 1 : 9 + (chain - 1) % 5, f = 523 * Math.pow(2, BB_SCALE[idx] / 12);
      zTone(f, 0.22, 'triangle', 0.05, { att:0.002, delay:0.015, pan:p }); zTone(f * 2, 0.12, 'sine', 0.02, { att:0.002, delay:0.015, pan:p });
    }
  },
  gold(b){
    const p = this.P(b.x); Music.duck(0.45, 1.0);
    [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => zTone(1047 * Math.pow(2, s / 12), 0.4, 'sine', 0.04, { delay:0.03 + i * 0.045, att:0.002, pan:p }));
    for (let k = 0; k < 6; k++) { const d = 0.1 + k * 0.07; zTone(1250 * (1 + k * 0.06), 0.06, 'square', 0.022, { delay:d, att:0.001, filt:['lowpass', 5000, 1], pan:rand(-0.6, 0.6) }); zTone(1700 * (1 + k * 0.06), 0.1, 'square', 0.022, { delay:d + 0.05, att:0.001, filt:['lowpass', 5000, 1], pan:rand(-0.6, 0.6) }); }
    zNoiseBurst(0.8, 0.04, 'highpass', 7000, { att:0.02, pan:p });
  },
  spike(b){
    const p = this.P(b.x);
    zNoiseBurst(0.04, 0.3, 'highpass', 1200, { att:0.0005, pan:p }); zNoiseBurst(0.3, 0.3, 'lowpass', 700, { to:120, att:0.002, pan:p });
    for (const [f, a, d] of [[523, 0.05, 0.5], [1234, 0.035, 0.4], [1870, 0.025, 0.35], [2790, 0.015, 0.3]]) zTone(f, d, 'sine', a, { att:0.001, pan:p });   // steel spikes clang
    zTone(180, 0.45, 'sawtooth', 0.07, { to:50, att:0.003, filt:['lowpass', 900, 1] });
    zTone(233, 0.22, 'sawtooth', 0.035, { to:220, delay:0.2, att:0.02, filt:['lowpass', 1400, 1] }); zTone(208, 0.5, 'sawtooth', 0.035, { to:170, delay:0.42, att:0.02, vib:[6, 6], filt:['lowpass', 1400, 1] });   // sad trombone
  },
  spawn(b){
    if (!scenes.balloon.state || scenes.balloon.state !== 'play') return;
    const p = this.P(b.x);
    if (b.type === 'gold') [2637, 3136, 3951].forEach((f, i) => zTone(f, 0.5, 'sine', 0.014, { delay:i * 0.07, att:0.003, pan:p }));
    else if (b.type === 'spike') { zTone(62, 0.7, 'sawtooth', 0.03, { att:0.08, filt:['lowpass', 320, 2], vib:[3, 9], pan:p }); zNoiseBurst(0.4, 0.012, 'bandpass', 4000, { q:6, att:0.05, delay:0.1, pan:p }); }
  },
  chain(c){
    Music.duck(0.35, 1.6);
    [[523, 0], [659, 0.08], [784, 0.16], [1047, 0.26], [1319, 0.4]].forEach(([f, d]) => { zTone(f, 0.7, 'sawtooth', 0.025, { delay:d, att:0.01, filt:['lowpass', 2600, 1] }); zTone(f * 2, 0.4, 'sine', 0.015, { delay:d }); });
    zTone(440, 0.5, 'sawtooth', 0.035, { delay:0.4, path:[[0.15, 523], [1, 523]], vib:[10, 8], filt:['lowpass', 2400, 1] });   // party horn
    zNoiseBurst(0.12, 0.2, 'bandpass', 1500, { att:0.001, pan:-0.7 }); zNoiseBurst(0.12, 0.2, 'bandpass', 1500, { att:0.001, delay:0.05, pan:0.7 });   // confetti cannons
  },
  coin(){ zTone(1250, 0.06, 'square', 0.025, { att:0.001, filt:['lowpass', 5000, 1] }); zTone(1700, 0.12, 'square', 0.025, { att:0.001, delay:0.05, filt:['lowpass', 5000, 1] }); },
  chainEnd(n){ zTone(660, 0.45, 'triangle', 0.04, { to:330, att:0.01 }); zTone(495, 0.45, 'triangle', 0.03, { to:247, att:0.01, delay:0.05 }); },
  // countdown: a rubbery balloon squeak + wood tick
  tick(){ zTone(1150, 0.12, 'square', 0.02, { path:[[0.4, 1500], [1, 1050]], filt:['bandpass', 1400, 3] }); zTone(880, 0.07, 'triangle', 0.08, { att:0.001 }); zNoiseBurst(0.03, 0.05, 'bandpass', 2500, { att:0.001 }); },
  go(){
    zTone(370, 0.6, 'sawtooth', 0.05, { path:[[0.1, 466], [1, 466]], vib:[9, 7], filt:['lowpass', 2400, 1] }); zTone(554, 0.6, 'sawtooth', 0.03, { path:[[0.1, 698], [1, 698]], vib:[9, 7], filt:['lowpass', 2400, 1] });
    zNoiseBurst(0.14, 0.25, 'bandpass', 1400, { att:0.001, pan:-0.8 }); zNoiseBurst(0.14, 0.25, 'bandpass', 1400, { att:0.001, delay:0.06, pan:0.8 });
    zNoiseBurst(0.9, 0.05, 'highpass', 6000, { att:0.05, delay:0.1 });
  },
  sky(i){
    zNoiseBurst(1.2, 0.07, 'bandpass', 400, { to:3500, q:0.9, att:0.4 });
    const ch = [[523, 659, 784, 1047], [440, 554, 659, 880], [392, 494, 587, 784]][i];
    ch.forEach((f, k) => { zTone(f, 1.6, 'sine', 0.035, { delay:0.3 + k * 0.09, att:0.01 }); zTone(f * 2, 1.0, 'sine', 0.012, { delay:0.3 + k * 0.09, att:0.01 }); });
  },
  windStart(){ zNoiseBurst(2.2, 0.1, 'bandpass', 300, { to:1400, q:1.2, att:0.7 }); zNoiseBurst(1.8, 0.04, 'bandpass', 1800, { to:900, q:5, att:0.5, delay:0.3 }); },
  firework(x, dist){ const p = this.P(x), v = 0.5 + 0.5 * (1 - dist); zTone(80, 0.6, 'sine', 0.08 * v, { to:35, att:0.002, pan:p }); zNoiseBurst(0.7, 0.06 * v, 'lowpass', 900, { to:200, att:0.002, pan:p }); for (let k = 0; k < 6; k++) zNoiseBurst(0.03, 0.03 * v, 'bandpass', rand(2000, 6000), { q:2, delay:0.25 + k * rand(0.05, 0.1), att:0.001, pan:p + rand(-0.15, 0.15) }); },
  launch(x){ zNoiseBurst(0.5, 0.02, 'bandpass', 1500, { to:5000, q:2, att:0.05, pan:this.P(x) }); },
  heart(){ zTone(70, 0.12, 'sine', 0.16, { to:45, att:0.004 }); zTone(65, 0.12, 'sine', 0.12, { to:42, att:0.004, delay:0.17 }); },
  amb(sky){
    const p = rand(-0.9, 0.9), r = Math.random();
    if (sky === 0) { if (r < 0.6) rSnd.amb(0); else this.organ(p, 0.9); }
    else if (sky === 1) { if (r < 0.45) this.organ(p, 0.7); else { const f = rand(1100, 1400); zTone(f, 0.35, 'sine', 0.012, { path:[[0.3, f * 1.3], [1, f * 0.8]], vib:[30, 14], pan:p }); zTone(f, 0.3, 'sine', 0.01, { path:[[0.3, f * 1.3], [1, f * 0.8]], vib:[30, 14], delay:0.4, pan:p }); } }   // gulls
    else rSnd.amb(3);
  },
  // a few bars of a faraway fairground organ
  organ(p, v){
    const root = pick([392, 440, 349]), mel = pick([[0, 4, 7, 4, 9, 7], [7, 4, 0, 2, 4, 0], [0, 2, 4, 5, 7, 12]]);
    mel.forEach((s, i) => { const f = root * Math.pow(2, s / 12); zTone(f, 0.24, 'square', 0.006 * v, { delay:i * 0.2, att:0.01, filt:['lowpass', 1800, 1], vib:[f * 0.006, 6], pan:p }); zTone(f * 2, 0.2, 'triangle', 0.005 * v, { delay:i * 0.2, att:0.01, pan:p }); });
    [0, 0.4, 0.8].forEach(d => zTone(root / 2, 0.18, 'triangle', 0.008 * v, { delay:d, pan:p }));
  },
};

/* ---------------- effects, ambience, drawing ---------------- */
Object.assign(scenes.balloon, {
  bbInit(){
    Object.assign(this, { fx:[], amb:[], ambS:rand(3, 6), fwT:rand(2, 4), birdT:rand(3, 7), lanT:0, leafT:0, beatT:0, lifeLost:0, coinBump:0, hurt:0, skyFrom:0, skyFade:1, wheelA:0 });
    this.tw = Array.from({ length:26 }, () => ({ x:rand(0.02, 0.98), y:rand(0.03, 0.6), s:rand(0.5, 1.2), ph:rand(0, TAU) }));
    for (let i = 0; i < 3; i++) this.amb.push({ k:'hab', x:W * (0.12 + i * 0.36 + rand(-0.06, 0.06)), y:H * rand(0.3, 0.6), s:rand(0.7, 1.1) * (i === 1 ? 0.75 : 1), v:rand(0.004, 0.012) * (Math.random() < 0.5 ? -1 : 1), ph:rand(0, TAU), c:i + (Math.random() * 4 | 0) });
    this.clouds.sort((a, b) => a.s - b.s);
  },
  addFx(o){ this.fx.push(o); if (this.fx.length > 520) this.fx.splice(0, this.fx.length - 520); },
  popFx(b, big){
    const r = b.rad, gold = b.type === 'gold', spike = b.type === 'spike', col = gold ? '#ffd23f' : spike ? '#7a1f56' : b.col, rgb = gold ? '255,215,80' : spike ? '255,60,90' : hexRgb(col);
    this.addFx({ k:'flash', x:b.x, y:b.y, r:r * (big ? 6 : 4), rgb, life:0.16, max:0.16 });
    this.addFx({ k:'ring', x:b.x, y:b.y, r0:r * 0.8, r1:r * (big ? 3.4 : 2.4), rgb, w:H * 0.012, life:0.32, max:0.32 });
    const nS = spike ? 9 : 8;
    for (let i = 0; i < nS; i++) { const a = i / nS * TAU + rand(-0.3, 0.3), v = H * rand(0.45, 1.0); this.addFx({ k:'shred', x:b.x + Math.cos(a) * r * 0.6, y:b.y + Math.sin(a) * r * 0.6, vx:Math.cos(a) * v, vy:Math.sin(a) * v - H * 0.15, rot:a + Math.PI / 2, vr:rand(-9, 9), len:r * rand(0.45, 0.8), w:r * rand(0.1, 0.18), c:Math.random() < 0.5 ? col : shade(col, 0.7), ph:rand(0, TAU), life:rand(0.8, 1.2), max:1.2 }); }
    if (!spike) for (let i = 0; i < (gold ? 18 : 12); i++) { const a = rand(0, TAU), v = H * rand(0.25, 0.85); this.addFx({ k:'conf', x:b.x, y:b.y, vx:Math.cos(a) * v, vy:Math.sin(a) * v - H * 0.3, rot:rand(0, TAU), vr:rand(-8, 8), fl:rand(0, TAU), vf:rand(8, 16), s:H * rand(0.008, 0.014), c:gold ? pick(['#ffe14a', '#fff6b0', '#ffb800', '#ffffff']) : pick(BB_CONF), life:rand(1.0, 1.6), max:1.6 }); }
    this.addFx({ k:'string', x:b.x, y:b.y + r * 1.2, vx:b.vx * 0.5, vy:-H * 0.05, len:r * 2.3, ph:b.ph, c:gold ? '#ffd23f' : spike ? 'rgba(60,40,60,0.8)' : BBART[this.sky].str, life:1.1, max:1.1 });
    if (spike) {
      for (let i = 0; i < 10; i++) { const a = rand(0, TAU), v = H * rand(0.6, 1.4); this.addFx({ k:'metal', x:b.x, y:b.y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, rot:a, vr:rand(-14, 14), w:r * rand(0.18, 0.3), life:rand(0.6, 0.9), max:0.9 }); }
      for (let i = 0; i < 6; i++) this.addFx({ k:'smoke', x:b.x + rand(-0.5, 0.5) * r, y:b.y + rand(-0.5, 0.5) * r, vx:rand(-0.1, 0.1) * H, vy:-rand(0.02, 0.12) * H, r:r * rand(0.6, 1.1), life:rand(0.8, 1.2), max:1.2 });
    }
    this.addFx({ k:'word', x:b.x, y:b.y + r * 0.35, text:spike ? 'BANG!' : gold ? 'WOW!' : pick(['POP!', 'POP!', 'POP!', 'POPP!', 'BOP!']), style:spike ? 'bad' : gold ? 'gold' : 'pop', rot:rand(-0.25, 0.25), s:r * (big ? 2.3 : 1.8), life:0.45, max:0.45 });
  },
  goldFx(b){
    this.addFx({ k:'rays', x:b.x, y:b.y, r:H * 0.3, rgb:'255,220,100', life:0.9, max:0.9 });
    for (let i = 0; i < 20; i++) { const a = rand(0, TAU), v = H * rand(0.3, 1.0); this.addFx({ k:'spark', x:b.x, y:b.y, vx:Math.cos(a) * v, vy:Math.sin(a) * v - H * 0.2, s:H * rand(0.03, 0.06), g:H * 0.6, life:rand(0.6, 1.1), max:1.1 }); }
    for (let i = 0; i < 8; i++) { const a = rand(-Math.PI * 0.9, -Math.PI * 0.1), v = H * rand(0.5, 1.0); this.addFx({ k:'coin', x:b.x, y:b.y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, sp:rand(0, TAU), vs:rand(8, 14), s:H * rand(0.12, 0.17), g:H * 1.8, life:rand(0.9, 1.3), max:1.3 }); }
  },
  hurtFx(b){ this.hurt = 1; this.lifeLost = 1; this.addFx({ k:'rays', x:b.x, y:b.y, r:H * 0.25, rgb:'255,60,60', life:0.4, max:0.4 }); },
  chainFx(n, c){
    this.addFx({ k:'banner', text:`CHAIN ${n}!`, sub:`+${c} coin${c > 1 ? 's' : ''}`, life:1.9, max:1.9 });
    this.cannons(40);
    for (let i = 0; i < c * 3; i++) this.addFx({ k:'coinfly', x0:W / 2 + rand(-1, 1) * H * 0.12, y0:H * 0.4, t:-i * 0.06, life:9, max:9 });
  },
  goFx(){ this.cannons(60); this.banner.t = 0; this.addFx({ k:'word', x:W / 2, y:H * 0.45, text:'GO!', style:'pop', rot:-0.08, s:H * 0.5, life:0.7, max:0.7 }); },
  bannerFx(text, col, rgb){ this.addFx({ k:'banner2', text, col, rgb, life:2.4, max:2.4 }); },
  cannons(n){
    for (const s of [-1, 1]) for (let i = 0; i < n / 2; i++) { const a = rand(0.2, 0.75), v = H * rand(1.1, 2.0); this.addFx({ k:'conf', x:s < 0 ? 0 : W, y:H, vx:-s * Math.sin(a) * v, vy:-Math.cos(a) * v, rot:rand(0, TAU), vr:rand(-8, 8), fl:rand(0, TAU), vf:rand(8, 16), s:H * rand(0.01, 0.018), c:pick(BB_CONF), life:rand(1.6, 2.4), max:2.4 }); }
  },
  fireworkBurst(x, y, dist){
    const hue = pick([['255,90,120', '#ff8aa0'], ['255,210,80', '#ffe9a0'], ['120,200,255', '#bfe8ff'], ['190,120,255', '#e0c8ff'], ['120,255,170', '#c8ffe0']]), n = 44, sz = (1 - dist * 0.45);
    this.addFx({ k:'fwflash', x, y, r:H * 0.32 * sz, rgb:hue[0], life:0.45, max:0.45, bg:true });
    for (let i = 0; i < n; i++) { const a = i / n * TAU + rand(-0.05, 0.05), v = H * (i % 2 ? rand(0.3, 0.38) : rand(0.18, 0.26)) * sz; this.addFx({ k:'fwp', x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, c:hue[1], rgb:hue[0], g:H * 0.1, gl:i % 3 === 0, sz, life:rand(1.1, 1.7), max:1.7, bg:true }); }
    setTimeout(() => { if (scene === this) bbSnd.firework(x, dist); }, 250 + dist * 500);
  },

  stepBalloonFx(dt){
    if (!this.fx) this.bbInit();
    const night = this.sky === 2, wind = this.wind || 0;
    this.skyFade = Math.min(1, this.skyFade + dt / 2.2); this.wheelA += dt * 0.12;
    this.lifeLost = Math.max(0, this.lifeLost - dt * 1.6); this.coinBump = Math.max(0, this.coinBump - dt * 3); this.hurt = Math.max(0, this.hurt - dt * 1.5);
    for (const f of this.fx) {
      if (f.k === 'coinfly') { f.t += dt; if (f.t >= 0.75) { f.life = 0; bbSnd.coin(); this.coinBump = 1; } continue; }
      f.life -= dt;
      if (f.vx !== undefined) {
        if (f.k === 'shred' || f.k === 'conf') { const drag = Math.exp(-dt * (f.k === 'conf' ? 2.2 : 1.6)); f.vx *= drag; f.vy = f.vy * drag + H * (f.k === 'conf' ? 0.9 : 1.3) * dt; f.x += (f.vx + Math.sin(f.life * 9 + (f.ph || f.fl)) * H * 0.06 + wind * H * 0.25) * dt; f.y += f.vy * dt; if (f.fl !== undefined) f.fl += f.vf * dt; }
        else { f.x += f.vx * dt; f.y += f.vy * dt; if (f.g) f.vy += f.g * dt; if (f.k === 'string') f.vy += H * 0.7 * dt; if (f.k === 'smoke') { f.vx *= 1 - dt; f.r *= 1 + dt * 0.8; } if (f.k === 'fwp') { f.vx *= Math.exp(-dt * 1.2); f.vy *= Math.exp(-dt * 1.2); } }
      }
      if (f.vr) f.rot += f.vr * dt; if (f.k === 'coin') f.sp += f.vs * dt;
      if (f.k === 'fwr' && f.life <= 0) this.fireworkBurst(f.x, f.y, f.dist);
      if (f.k === 'fwr') { f.y -= f.v * dt; }
    }
    this.fx = this.fx.filter(f => f.life > 0 && !(f.y > H + 120));
    // gold balloons leave a sparkle trail
    for (const b of this.balloons) if (b.type === 'gold' && Math.random() < 0.35) this.addFx({ k:'spark', x:b.x + rand(-0.7, 0.7) * b.rad, y:b.y + rand(-0.6, 0.9) * b.rad, vx:0, vy:H * 0.03, s:H * rand(0.015, 0.03), life:0.5, max:0.5 });
    // ambient life: hot-air balloons, birds, lanterns, leaves, fireworks
    for (const a of this.amb) {
      if (a.k === 'hab') { a.x += (a.v + wind * 0.02) * W * dt * 0.5; a.y -= H * 0.004 * dt; a.ph += dt; if (a.x < -W * 0.1) a.x = W * 1.1; if (a.x > W * 1.1) a.x = -W * 0.1; if (a.y < H * 0.18) a.y = H * 0.62; }
      else { a.x += a.vx * dt; a.y += a.vy * dt; a.ph += dt * (a.fs || 1); a.life -= dt; if (a.k === 'leaf') { a.vx += (wind * H * 0.9 - a.vx) * dt; a.vy += Math.sin(a.ph * 3) * H * 0.1 * dt; a.rot += a.vr * dt; } if (a.k === 'lantern') { a.x += Math.sin(a.ph * 0.8) * H * 0.01 * dt + wind * H * 0.05 * dt; if (!night) a.life = Math.min(a.life, 1.2); } }
    }
    this.amb = this.amb.filter(a => a.k === 'hab' || (a.life > 0 && a.x > -W * 0.2 && a.x < W * 1.2 && a.y > -H * 0.2));
    if (!night) { this.birdT -= dt; if (this.birdT <= 0) { this.birdT = rand(6, 12); const dir = Math.random() < 0.5 ? 1 : -1, y = H * rand(0.12, 0.45), n = 3 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) this.amb.push({ k:'bird', x:dir > 0 ? -H * (0.05 + i * 0.05) : W + H * (0.05 + i * 0.05), y:y + Math.abs(i - n / 2) * H * 0.025, vx:dir * H * rand(0.16, 0.2), vy:rand(-0.01, 0.01) * H, ph:rand(0, TAU), fs:rand(7, 9), s:H * rand(0.012, 0.018), life:30 }); } }
    else {
      this.lanT -= dt; if (this.lanT <= 0) { this.lanT = rand(1.5, 3); this.amb.push({ k:'lantern', x:W * rand(0.25, 0.95), y:H * 0.92, vx:0, vy:-H * rand(0.03, 0.05), ph:rand(0, TAU), s:H * rand(0.012, 0.022), life:40 }); }
      this.fwT -= dt; if (this.fwT <= 0 && this.state === 'play') { this.fwT = rand(2.5, 5); const dist = rand(0, 1), x = W * rand(0.3, 0.95); this.addFx({ k:'fwr', x, y:H * 0.85, v:H * rand(0.5, 0.65), dist, life:rand(0.9, 1.3), max:1.3, bg:true }); bbSnd.launch(x); }
    }
    if (Math.abs(wind) > 0.15) { this.leafT -= dt * Math.abs(wind); if (this.leafT <= 0) { this.leafT = 0.12; this.amb.push({ k:'leaf', x:wind > 0 ? -H * 0.05 : W + H * 0.05, y:H * rand(0.1, 0.85), vx:wind * H * 0.6, vy:0, ph:rand(0, TAU), rot:rand(0, TAU), vr:rand(-6, 6), s:H * rand(0.01, 0.018), c:night ? '#c8c0ff' : this.sky === 1 ? pick(['#ff9a3f', '#ffcf6a', '#e0604a']) : pick(['#7ad06a', '#b6e86a', '#ffd23f', '#ff9ad9']), life:12 }); } }
    // wind you can hear: a looping rush that follows the gusts
    const L = pSlideLoop(this, Math.abs(wind) > 0.03);
    if (L) { const t = actx.currentTime, a = Math.abs(wind); L.seen = performance.now(); L.wind.gn.gain.setTargetAtTime(a * 0.09, t, 0.2); L.wind.fl.frequency.setTargetAtTime(260 + a * 700, t, 0.2); L.slide.fl.frequency.setTargetAtTime(900 + a * 900 + Math.sin(sceneT * 0.7) * 200, t, 0.3); L.slide.fl.Q.value = 6; L.slide.gn.gain.setTargetAtTime(a * a * 0.025, t, 0.3); }
    if (this.state === 'play') {
      this.ambS -= dt; if (this.ambS <= 0) { this.ambS = rand(5, 10); bbSnd.amb(this.sky); }
      if (this.lives === 1) { this.beatT -= dt; if (this.beatT <= 0) { this.beatT = 0.9; bbSnd.heart(); } }
    }
  },

  drawBackdrop(){
    const sky = this.sky, A = BBART[sky], night = sky === 2;
    if (this.skyFade < 1) { ctx.drawImage(bbSky(this.skyFrom), 0, 0); ctx.globalAlpha = this.skyFade; ctx.drawImage(bbSky(sky), 0, 0); ctx.globalAlpha = 1; }
    else ctx.drawImage(bbSky(sky), 0, 0);
    if (night) {
      ctx.globalCompositeOperation = 'lighter';
      for (const s of this.tw) { const a = 0.5 + 0.5 * Math.sin(sceneT * (1.5 + s.s) + s.ph); rStamp(rStarSpr(), s.x * W, s.y * H, H * 0.03 * s.s, a * 0.9); }
      ctx.globalCompositeOperation = 'source-over';
    }
    const cl = A.cloud, cw = H * 0.36, ch = H * 0.16;
    const drawClouds = (near) => { for (const c of this.clouds) { if ((c.s > 1.05) !== near) continue; const s = c.s * 1.25, img = rCloud(cl, Math.floor(c.y * 7) % 4); ctx.globalAlpha = night ? (near ? 0.5 : 0.38) : near ? 0.95 : 0.7; ctx.drawImage(img, c.x * W - cw * s / 2, c.y * H - ch * s * 0.6, cw * s, ch * s); } ctx.globalAlpha = 1; };
    drawClouds(false);
    for (const a of this.amb) if (a.k === 'hab') {
      const s = H * 0.13 * a.s, bob = Math.sin(a.ph * 0.9) * H * 0.006;
      ctx.globalAlpha = night ? 0.85 : sky === 1 ? 0.8 : 0.72; rStamp(bbHotAirSpr(a.c, night ? 1 : 0), a.x, a.y + bob, s); ctx.globalAlpha = 1;
      if (night || Math.sin(a.ph * 2.3) > 0.85) { ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,160,60'), a.x, a.y + bob + s * 0.56, s * 0.5, 0.5 + 0.3 * Math.sin(sceneT * 13 + a.ph)); ctx.globalCompositeOperation = 'source-over'; }
    }
    for (const f of this.fx) if (f.bg) this.drawOneFx(f);
    drawClouds(true);
    // the ferris wheel turns, its cars hang level
    const wx = W * 0.16, wy = H * 0.765, WR = H * 0.135, sp = bbWheelSpr(night ? 1 : 0);
    ctx.save(); ctx.translate(wx, wy); ctx.rotate(this.wheelA); rStamp(sp, 0, 0, WR / 0.6); ctx.restore();
    for (let k = 0; k < 8; k++) {
      const a = this.wheelA + k / 8 * TAU, x = wx + Math.cos(a) * WR, y = wy + Math.sin(a) * WR, cw2 = H * 0.022;
      ctx.fillStyle = night ? '#3a3a70' : '#6a7a9a'; ctx.fillRect(x - 1, y, 2, cw2 * 0.4);
      ctx.fillStyle = night ? shade(BCOLORS[k % 6], 0.5) : BCOLORS[k % 6]; roundRect(x - cw2 / 2, y + cw2 * 0.35, cw2, cw2 * 0.75, cw2 * 0.25); ctx.fill();
      if (night) { ctx.fillStyle = 'rgba(255,220,140,0.9)'; ctx.fillRect(x - cw2 * 0.3, y + cw2 * 0.48, cw2 * 0.6, cw2 * 0.25); }
    }
    if (night) {
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 16; k += 2) { const a = this.wheelA + k / 16 * TAU, on = (Math.floor(sceneT * 6) + k / 2) % 3 === 0; rStamp(rGlowSpr(['255,225,74', '255,122,217', '127,230,255'][k % 3]), wx + Math.cos(a) * WR, wy + Math.sin(a) * WR, H * (on ? 0.05 : 0.03), on ? 0.9 : 0.4); }
      ctx.globalCompositeOperation = 'source-over';
    }
    for (const a of this.amb) {
      if (a.k === 'bird') { const fl = Math.sin(a.ph) * 0.8; ctx.strokeStyle = A.bird; ctx.lineWidth = Math.max(1.5, a.s * 0.18); ctx.beginPath(); ctx.moveTo(a.x - a.s, a.y - fl * a.s * 0.6); ctx.quadraticCurveTo(a.x - a.s * 0.4, a.y - a.s * 0.2, a.x, a.y); ctx.quadraticCurveTo(a.x + a.s * 0.4, a.y - a.s * 0.2, a.x + a.s, a.y - fl * a.s * 0.6); ctx.stroke(); }
      else if (a.k === 'lantern') { ctx.globalAlpha = Math.min(1, a.life); ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,150,50'), a.x, a.y, a.s * 9, 0.5 + 0.15 * Math.sin(sceneT * 9 + a.ph)); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#ffcf7a'; ctx.beginPath(); ctx.moveTo(a.x - a.s * 0.7, a.y - a.s); ctx.lineTo(a.x + a.s * 0.7, a.y - a.s); ctx.lineTo(a.x + a.s * 0.5, a.y + a.s); ctx.lineTo(a.x - a.s * 0.5, a.y + a.s); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff6d0'; ctx.fillRect(a.x - a.s * 0.25, a.y + a.s * 0.4, a.s * 0.5, a.s * 0.5); ctx.globalAlpha = 1; }
    }
    // wind: wispy streaks and blown leaves
    const aw = Math.abs(this.wind || 0);
    if (aw > 0.08) {
      ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1.5, H * 0.003);
      for (let i = 0; i < 10; i++) {
        const y = (i * 0.093 + 0.06) * H, L = aw * W * 0.16, x = ((i * 337 + sceneT * W * 0.9 * this.wind) % (W + L * 2) + W + L * 2) % (W + L * 2) - L, d = Math.sign(this.wind);
        ctx.strokeStyle = pGrad(ctx, x, 0, x + d * L, 0, [[0, 'rgba(255,255,255,0)'], [0.6, `rgba(255,255,255,${night ? 0.22 : 0.5})`], [1, 'rgba(255,255,255,0)']]);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + d * L * 0.4, y - H * 0.012, x + d * L * 0.7, y + H * 0.012, x + d * L, y); if (i % 3 === 0) ctx.arc(x + d * L, y - H * 0.012, H * 0.012, Math.PI / 2, d > 0 ? -Math.PI / 2 : Math.PI * 1.5, d < 0); ctx.stroke();
      }
    }
    for (const a of this.amb) if (a.k === 'leaf') { ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(a.rot); ctx.scale(1, Math.cos(a.ph * 2)); ctx.fillStyle = a.c; ctx.beginPath(); ctx.ellipse(0, 0, a.s, a.s * 0.5, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  },
  drawBalloon(b, near){
    const r = b.rad, night = this.sky === 2, s = r / BB_R;
    if (b.v === undefined) b.v = b.type === 'normal' ? (Math.random() < 0.45 ? 0 : 1 + (Math.random() * 3 | 0)) : 0;
    const wob = Math.sin(b.ph * 1.7), kx = 1 + wob * 0.025, ky = 1 - wob * 0.025;
    const tilt = clamp(b.vx / (H * 1.5), -0.25, 0.25); ctx.save(); ctx.translate(b.x, b.y); if (Math.abs(tilt) > 0.015) ctx.rotate(tilt);   // rotating is costly on TVs: skip it when the tilt is invisible
    // the string: a gentle wave that trails behind the rise
    const sw = Math.sin(b.ph) * r * 0.1, L = r * 2.5;
    ctx.strokeStyle = b.type === 'gold' ? '#ffd23f' : b.type === 'spike' ? 'rgba(60,30,50,0.85)' : BBART[this.sky].str; ctx.lineWidth = Math.max(1.5, r * (b.type === 'gold' ? 0.06 : 0.035));
    ctx.beginPath(); ctx.moveTo(0, r * 1.24); ctx.bezierCurveTo(sw * 3, r * 1.24 + L * 0.3, -sw * 3, r * 1.24 + L * 0.65, sw * 1.5, r * 1.24 + L); ctx.stroke();
    if (b.type === 'gold') {
      ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,215,80'), 0, 0, r * 3.3, 0.6 + 0.2 * Math.sin(sceneT * 6 + b.ph)); ctx.globalCompositeOperation = 'source-over';
      rStamp(bbGoldSpr(), 0, 0, s, 1, kx, ky);
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 3; k++) { const a = sceneT * 2.2 + k * TAU / 3 + b.ph; rStamp(rStarSpr(), Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.45, r * (0.5 + 0.25 * Math.sin(sceneT * 9 + k)), 0.9); }
      rStamp(rStarSpr(), -r * 0.45, -r * 0.6, r * (0.6 + 0.5 * Math.max(0, Math.sin(sceneT * 4 + b.ph))));
      ctx.globalCompositeOperation = 'source-over';
    } else if (b.type === 'spike') {
      const pu = 0.5 + 0.5 * Math.sin(sceneT * 7 + b.ph), danger = near ? 1 : 0;
      ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,30,60'), 0, 0, r * (2.8 + danger), 0.3 + 0.25 * pu + danger * 0.35); ctx.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.rotate(Math.sin(sceneT * 2 + b.ph) * 0.06); rStamp(bbSpikeSpr(), 0, 0, s, 1, kx, ky); ctx.restore();
      ctx.lineWidth = r * (0.05 + danger * 0.04); ctx.strokeStyle = `rgba(255,60,80,${Math.min(1, 0.35 + 0.35 * pu + danger * 0.3)})`; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a0 = sceneT * 1.5 + k * TAU / 10; ctx.moveTo(Math.cos(a0) * r * 1.75, Math.sin(a0) * r * 1.75); ctx.arc(0, 0, r * 1.75, a0, a0 + 0.36); } ctx.stroke();
      if (danger) { if (Math.abs(tilt) > 0.015) ctx.rotate(-tilt); rText('!', 0, -r * 2.1, Math.round(H * 0.05), '#ff4060', 'center', 900); }
    } else {
      if (night) { ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr(hexRgb(b.col)), 0, 0, r * 2.6, 0.3); ctx.globalCompositeOperation = 'source-over'; }
      rStamp(bbBalloonSpr(b.col, b.v), 0, 0, s, 1, kx, ky);
    }
    ctx.restore();
  },
  drawOneFx(f){
    const u = clamp(f.life / f.max, 0, 1), k = 1 - u;
    switch (f.k) {
      case 'flash': ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr(f.rgb), f.x, f.y, f.r * (0.6 + k * 0.6), u); rStamp(rGlowSpr('255,255,255'), f.x, f.y, f.r * 0.5, u); break;
      case 'ring': ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u; ctx.strokeStyle = `rgba(${f.rgb},1)`; ctx.lineWidth = f.w * u + 1; ctx.beginPath(); ctx.arc(f.x, f.y, lerp(f.r1, f.r0, u * u), 0, TAU); ctx.stroke(); break;
      case 'shred': { ctx.globalAlpha = Math.min(1, u * 2.5); const c = Math.sin(f.ph + k * 12) * f.len * 0.4, co = Math.cos(f.rot), si = Math.sin(f.rot), P = (x, y) => [f.x + x * co - y * si, f.y + x * si + y * co], h = f.len / 2;   // no canvas transforms: much cheaper on TVs
        ctx.beginPath(); ctx.moveTo(...P(-h, 0)); ctx.quadraticCurveTo(...P(0, c), ...P(h, 0)); ctx.quadraticCurveTo(...P(0, c + f.w * 1.6), ...P(-h, 0)); ctx.fillStyle = f.c; ctx.fill(); break; }
      case 'conf': { ctx.globalAlpha = Math.min(1, u * 2); const co = Math.cos(f.rot), si = Math.sin(f.rot), hw = f.s / 2, hh = f.s / 4 * Math.cos(f.fl), ax = co * hw, ay = si * hw, bx = -si * hh, by = co * hh;
        ctx.beginPath(); ctx.moveTo(f.x - ax - bx, f.y - ay - by); ctx.lineTo(f.x + ax - bx, f.y + ay - by); ctx.lineTo(f.x + ax + bx, f.y + ay + by); ctx.lineTo(f.x - ax + bx, f.y - ay + by); ctx.fillStyle = f.c; ctx.fill(); break; }
      case 'string': { ctx.globalAlpha = Math.min(1, u * 2); ctx.strokeStyle = f.c; ctx.lineWidth = Math.max(1.5, f.len * 0.015); ctx.beginPath(); for (let j = 0; j <= 6; j++) { const t = j / 6; ctx.lineTo(f.x + Math.sin(f.ph + j * 1.1 + k * 14) * f.len * 0.08 * t, f.y + t * f.len * (0.9 - k * 0.2)); } ctx.stroke(); break; }
      case 'word': { const sc = k < 0.2 ? 0.3 + k / 0.2 * 0.9 : 1.2 - (k - 0.2) * 0.4; ctx.globalAlpha = Math.min(1, u * 3); ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.scale(sc, sc); rStamp(bbBurstSpr(f.style), 0, 0, f.s); const ts = f.s * 0.22, base = H * 0.05; ctx.scale(ts / base, ts / base); rText(f.text, 0, 0, base, f.style === 'gold' ? '#ff8a1a' : f.style === 'bad' ? '#ffffff' : '#ff3b6b', 'center', 900); ctx.restore(); break; }
      case 'spark': ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u; rStamp(rStarSpr(), f.x, f.y, f.s); rStamp(rGlowSpr('255,210,80'), f.x, f.y, f.s * 1.3, 0.5); break;
      case 'coin': ctx.globalAlpha = Math.min(1, u * 2); rStamp(rCoinSpr(), f.x, f.y, f.s, 1, Math.max(0.15, Math.abs(Math.cos(f.sp))), 1); break;
      case 'metal': { ctx.globalAlpha = Math.min(1, u * 2); ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.beginPath(); ctx.moveTo(-f.w * 0.4, -f.w * 0.3); ctx.lineTo(f.w, 0); ctx.lineTo(-f.w * 0.4, f.w * 0.3); ctx.closePath(); ctx.fillStyle = '#d8dce8'; ctx.fill(); ctx.strokeStyle = '#4a4c58'; ctx.lineWidth = f.w * 0.1; ctx.stroke(); ctx.restore(); break; }
      case 'smoke': ctx.globalAlpha = 0.5 * Math.min(1, u * 1.5); ctx.fillStyle = pRad(ctx, f.x, f.y, 0, f.x, f.y, f.r, [[0, 'rgba(60,20,50,0.9)'], [1, 'rgba(60,20,50,0)']]); ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.fill(); break;
      case 'rays': { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, u * 2); ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(sceneT * 0.9); const R = f.r * (0.5 + k * 0.7); ctx.fillStyle = pGrad(ctx, 0, 0, R, 0, [[0, `rgba(${f.rgb},0.5)`], [1, `rgba(${f.rgb},0)`]]); for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(R, -R * 0.09); ctx.lineTo(R, R * 0.09); ctx.closePath(); ctx.fill(); } ctx.restore(); break; }
      case 'fwr': ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#ffe9b0'; ctx.fillRect(f.x - 1.5, f.y, 3, H * 0.03); rStamp(rGlowSpr('255,200,120'), f.x, f.y, H * 0.03, 0.8); break;
      case 'fwflash': ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr(f.rgb), f.x, f.y, f.r * (0.5 + k), u * 0.8); break;
      case 'fwp': { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u * (0.7 + 0.3 * Math.sin(f.life * 40)); ctx.fillStyle = f.c; const sz = H * 0.008 * f.sz; ctx.fillRect(f.x - sz / 2, f.y - sz / 2, sz, sz); ctx.strokeStyle = f.c; ctx.lineWidth = sz * 0.45; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - f.vx * 0.12, f.y - f.vy * 0.12); ctx.stroke(); if (f.gl) rStamp(rGlowSpr(f.rgb), f.x, f.y, H * 0.05 * f.sz, 0.6); break; }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  },
  drawFg(){
    for (const f of this.fx) if (!f.bg && f.k !== 'banner' && f.k !== 'banner2' && f.k !== 'coinfly') this.drawOneFx(f);
  },
  drawPopsBB(){
    for (const p of this.pops) {
      const k = p.t / p.dur, sc = k < 0.12 ? 0.6 + k / 0.12 * 0.5 : 1.1 - Math.min(0.1, k - 0.12), base = Math.round(H * p.size);
      ctx.globalAlpha = clamp((1 - k) * 2, 0, 1); ctx.save(); ctx.translate(p.x, p.y - H * 0.05 - k * H * 0.08); ctx.scale(sc, sc);
      if (p.color === '#ffe14a') { ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,200,60'), 0, 0, base * 3, 0.5); ctx.globalCompositeOperation = 'source-over'; }
      rText(p.text, 0, 0, base, p.color, 'center', 900); ctx.restore();
    }
    ctx.globalAlpha = 1;
  },
  drawHands(now){
    const reach = H * 0.03;
    for (const [k, hd] of [...I.hands.map((h, i) => [i, h]), [2, I.mouse]]) {
      const tr = hd.trail; while (tr.length && now - tr[0].t > 220) tr.shift(); if (tr.length > 30) tr.splice(0, tr.length - 30);
      if (tr.length > 2) { ctx.globalCompositeOperation = 'lighter'; const rgb = hexRgb(HAND_COLORS[k]); for (let i = tr.length - 1; i >= 0; i -= 3) { const f = 1 - (now - tr[i].t) / 220; if (f > 0) rStamp(rGlowSpr(rgb), tr[i].x, tr[i].y, H * 0.06 * f, f * 0.5); } ctx.globalCompositeOperation = 'source-over'; }
    }
    for (const c of cursors()) {
      const col = HAND_COLORS[c.k], rgb = hexRgb(col), R = reach + H * 0.012;
      ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr(rgb), c.x, c.y, H * 0.13, 0.55); ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = H * 0.008; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(c.x, c.y, R, 0, TAU); ctx.stroke();
      ctx.lineWidth = H * 0.004; ctx.strokeStyle = '#ffffff'; ctx.beginPath(); for (let i = 0; i < 4; i++) { const a = sceneT * 3 + i * Math.PI / 2; ctx.moveTo(c.x + Math.cos(a) * R * 1.25, c.y + Math.sin(a) * R * 1.25); ctx.lineTo(c.x + Math.cos(a) * R * 1.55, c.y + Math.sin(a) * R * 1.55); } ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(c.x, c.y, H * 0.01, 0, TAU); ctx.fill();
    }
  },

  draw(now){
    if (!this.fx) this.bbInit();
    ctx.save();
    if (this.shake > 0) ctx.translate(rand(-1, 1) * this.shake * H * 0.014, rand(-1, 1) * this.shake * H * 0.014);
    this.drawBackdrop();
    drawGhost(this.sky === 2 ? 0.1 : 0.13);
    const cs = cursors();
    for (const b of this.balloons) { const near = b.type === 'spike' && cs.some(c => Math.hypot(c.x - b.x, c.y - b.y) < b.rad * 2.6 + H * 0.05); this.drawBalloon(b, near); }
    drawParts(this.parts);
    this.drawFg();
    this.drawPopsBB();
    this.drawHands(now);
    ctx.restore();
    if (this.flash > 0) { ctx.fillStyle = `rgba(${this.flashCol},${this.flash * 0.4})`; ctx.fillRect(0, 0, W, H); }
    if (this.hurt > 0) { ctx.globalAlpha = this.hurt * 0.8; ctx.drawImage(rVignette(true), 0, 0); ctx.globalAlpha = 1; }
    else if (this.lives === 1 && this.state === 'play') { ctx.globalAlpha = 0.18 + 0.12 * Math.max(0, Math.sin(sceneT * 7)); ctx.drawImage(rVignette(true), 0, 0); ctx.globalAlpha = 1; }
    this.drawHud();
    drawMotionBadge();
  },
  drawHud(){
    const fk = Math.min(1, W / (H * 1.3)), night = this.sky === 2, tint = night ? 'rgba(20,16,60,0.5)' : this.sky === 1 ? 'rgba(70,20,60,0.42)' : 'rgba(16,50,110,0.38)';
    // score panel
    const pw = Math.min(W * 0.24, H * 0.38);
    rGlass(W * 0.025, H * 0.025, pw, H * 0.175, H * 0.025, tint);
    rText('SCORE', W * 0.045, H * 0.055, H * 0.02, 'rgba(255,255,255,0.8)', 'left', 800);
    bbText(String(this.score), W * 0.045, H * 0.1, H * 0.065 * fk, ['#ffffff', '#ffd0ec'], 'left');
    rText('Best ' + Math.max(this.best, this.score), W * 0.045, H * 0.148, H * 0.024, 'rgba(255,255,255,0.85)', 'left', 700);
    const cb = 1 + this.coinBump * 0.35; rStamp(rCoinSpr(), W * 0.045 + H * 0.014, H * 0.18, H * 0.11 * cb); rText(String(this.coinN), W * 0.045 + H * 0.04, H * 0.18, H * 0.028, '#ffd23f', 'left', 900);
    // hearts
    for (let i = 0; i < 3; i++) { const on = i < this.lives, lost = !on && i === this.lives && this.lifeLost > 0, s = lost ? 1 + this.lifeLost * 0.6 : on && this.lives === 1 ? 1 + 0.08 * Math.max(0, Math.sin(sceneT * 7)) : 1; const x = W - H * (0.06 + (2 - i) * 0.08), y = H * 0.07 + (lost ? (1 - this.lifeLost) * H * 0.02 : 0); rStamp(rHeartSpr(on), x, y, H * 0.17 * s * fk); }
    // chain meter
    if (this.chain >= 2) {
      const k = clamp(this.chainT / CHAIN_WINDOW, 0, 1), bw = Math.min(W * 0.3, H * 0.56), x0 = W / 2 - bw / 2, m = this.mult();
      rGlass(x0, H * 0.025, bw, H * 0.135, H * 0.03, tint);
      rText('CHAIN', x0 + H * 0.025, H * 0.058, H * 0.02, 'rgba(255,255,255,0.8)', 'left', 800);
      bbText(String(this.chain), x0 + H * 0.025, H * 0.093, H * 0.05 * fk, [m > 1 ? '#ffe14a' : '#ffffff'], 'left');
      if (m > 1) { const mx = x0 + bw - H * 0.055, my = H * 0.075; ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,170,60'), mx, my, H * 0.16, 0.5 + 0.2 * Math.sin(sceneT * 8)); ctx.globalCompositeOperation = 'source-over'; rText('×' + m, mx, my, H * 0.045, '#ffb84a', 'center', 900); }
      for (let i = 0; i < 10; i++) { const on = i < this.chain % 10, x = x0 + bw * 0.34 + i * bw * 0.047, y = H * 0.077; rStamp(bbBalloonSpr(BCOLORS[i % 6], 0), x, y, H * 0.012 / BB_R * (on ? 1.15 : 0.85), on ? 1 : 0.3); }
      rText(`coins at ${(Math.floor(this.chain / 10) + 1) * 10}`, x0 + bw * 0.34 + 4.5 * bw * 0.047, H * 0.118, H * 0.019, 'rgba(255,255,255,0.8)', 'center', 700);
      const by = H * 0.137, bx = x0 + H * 0.02, bww = bw - H * 0.04;
      roundRect(bx, by, bww, H * 0.012, H * 0.006); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
      roundRect(bx, by, Math.max(H * 0.012, bww * k), H * 0.012, H * 0.006); ctx.fillStyle = k > 0.35 ? pGrad(ctx, bx, 0, bx + bww, 0, [[0, '#7fe6ff'], [1, '#c58bff']]) : `rgb(255,${120 + 80 * Math.sin(sceneT * 20) | 0},90)`; ctx.fill();
    }
    // wind sock
    const aw = Math.abs(this.wind || 0);
    if (aw > 0.12) {
      const cx = W - H * 0.12, cy = H * 0.86, d = Math.sign(this.wind), Ls = H * 0.03 + aw * H * 0.07;
      rGlass(cx - H * 0.1, cy - H * 0.07, H * 0.2, H * 0.13, H * 0.03, tint);
      ctx.strokeStyle = '#dfe6f5'; ctx.lineWidth = H * 0.005; ctx.beginPath(); ctx.moveTo(cx - d * H * 0.05, cy + H * 0.045); ctx.lineTo(cx - d * H * 0.05, cy - H * 0.04); ctx.stroke();
      const n = 4; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, flap = Math.sin(sceneT * 12 - i) * H * 0.004 * (1 - aw * 0.5), y0 = cy - H * 0.03, hh0 = H * 0.022 * (1 - t0 * 0.45), hh1 = H * 0.022 * (1 - t1 * 0.45), xa = cx - d * H * 0.05 + d * Ls * t0, xb = cx - d * H * 0.05 + d * Ls * t1;
        ctx.fillStyle = i % 2 ? '#ffffff' : '#ff5a3a'; ctx.beginPath(); ctx.moveTo(xa, y0 - hh0 + flap); ctx.lineTo(xb, y0 - hh1 + flap * 1.5 + (1 - aw) * H * 0.012 * t1); ctx.lineTo(xb, y0 + hh1 + flap * 1.5 + (1 - aw) * H * 0.012 * t1); ctx.lineTo(xa, y0 + hh0 + flap); ctx.closePath(); ctx.fill(); }
      rText('WIND', cx, cy + H * 0.035, H * 0.02, 'rgba(255,255,255,0.85)', 'center', 800);
    }
    // banners
    for (const f of this.fx) {
      if (f.k === 'coinfly') { if (f.t < 0) continue; const t = clamp(f.t / 0.75, 0, 1), e = t * t, tx = W * 0.045 + H * 0.014, ty = H * 0.18, x = lerp(f.x0, tx, e), y = lerp(f.y0, ty, e) - Math.sin(t * Math.PI) * H * 0.15; rStamp(rCoinSpr(), x, y, H * 0.13 * (1 - t * 0.3), 1, Math.max(0.2, Math.abs(Math.cos(f.t * 12))), 1); }
      else if (f.k === 'banner') {
        const t = f.max - f.life, a = Math.min(1, f.life * 2.5, t * 6), sc = t < 0.18 ? 0.5 + t / 0.18 * 0.65 : 1.15 - Math.min(0.15, (t - 0.18) * 0.6), y = H * 0.34;
        ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter'; ctx.save(); ctx.translate(W / 2, y); ctx.rotate(sceneT * 0.7); ctx.fillStyle = pGrad(ctx, 0, 0, H * 0.4, 0, [[0, 'rgba(255,220,110,0.35)'], [1, 'rgba(255,220,110,0)']]); for (let i = 0; i < 14; i++) { ctx.rotate(TAU / 14); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(H * 0.4, -H * 0.035); ctx.lineTo(H * 0.4, H * 0.035); ctx.closePath(); ctx.fill(); } ctx.restore(); ctx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.translate(W / 2, y); ctx.scale(sc, sc); ctx.rotate(-0.05); bbText(f.text, 0, 0, H * 0.085, ['#fffbe0', '#ffd23f', '#ff8a1a']); rStamp(rCoinSpr(), -H * 0.07, H * 0.08, H * 0.13); rText(f.sub, -H * 0.035, H * 0.08, H * 0.042, '#fff6c8', 'left', 900); ctx.restore(); ctx.globalAlpha = 1;
      } else if (f.k === 'banner2') {
        const t = f.max - f.life, a = Math.min(1, f.life * 2, t * 4), bw = Math.min(W * 0.6, H * 0.95);
        ctx.globalAlpha = a; rGlass(W / 2 - bw / 2, H * 0.26, bw, H * 0.09, H * 0.045, tint); ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr(f.rgb), W / 2 - bw / 2 + bw * ((t * 0.6) % 1), H * 0.305, H * 0.25, 0.35); ctx.globalCompositeOperation = 'source-over'; bbText(f.text, W / 2, H * 0.305, H * 0.05 * fk, [f.col]); ctx.globalAlpha = 1;
      }
    }
    // sky name
    if (this.state === 'play' && this.banner.t < 2.6) {
      const bt = this.banner.t, a = Math.min(1, (2.6 - bt) * 2, bt * 4), bw = Math.min(W * 0.5, H * 0.8), y = H * 0.2;
      ctx.globalAlpha = a; rGlass(W / 2 - bw / 2, y - H * 0.045, bw, H * 0.09, H * 0.045, tint);
      const ix = W / 2 - bw / 2 + H * 0.06;
      if (this.sky === 2) { rStamp(rGlowSpr('200,210,255'), ix, y, H * 0.12, 0.6); ctx.fillStyle = '#eef2ff'; ctx.beginPath(); ctx.arc(ix, y, H * 0.022, 0, TAU); ctx.fill(); ctx.fillStyle = tint; ctx.beginPath(); ctx.arc(ix + H * 0.011, y - H * 0.008, H * 0.019, 0, TAU); ctx.fill(); }
      else { rStamp(rGlowSpr(BBART[this.sky].glow), ix, y, H * 0.14, 0.8); ctx.fillStyle = this.sky === 1 ? '#ffb86a' : '#fff3b0'; ctx.beginPath(); ctx.arc(ix, y, H * 0.02, 0, TAU); ctx.fill(); }
      bbText(this.banner.text, W / 2 + H * 0.02, y, H * 0.05 * fk, ['#ffffff']); ctx.globalAlpha = 1;
    }
    if (this.state === 'ready') {
      const cw = Math.min(W * 0.7, H * 1.25), x0 = W / 2 - cw / 2;
      rGlass(x0, H * 0.24, cw, H * 0.5, H * 0.04, tint);
      bbText('Get ready to pop!', W / 2, H * 0.31, H * 0.065 * fk, ['#ffffff', '#ffd0ec']);
      const kk = this.readyT % 1, cx = W / 2, cy = H * 0.43, R = H * 0.065;
      ctx.lineWidth = H * 0.01; ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#ff7ad9'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + TAU * kk); ctx.stroke();
      bbText(String(Math.max(1, Math.ceil(this.readyT))), cx, cy, H * 0.085, ['#ffffff']);
      const items = [[bbBalloonSpr('#4db8ff', 1), 'Pop it!', '+10', '#ffffff'], [bbGoldSpr(), 'Golden', '+50', '#ffe14a'], [bbSpikeSpr(), 'Spiky', 'AVOID!', '#ff6a7a']];
      items.forEach(([sp, a, b, c], i) => { const x = x0 + cw * (0.2 + i * 0.3), y = H * 0.585, s = H * 0.055 / BB_R; rStamp(sp, x - H * 0.06, y, s); rText(a, x - H * 0.015, y - H * 0.018, H * 0.03, '#ffffff', 'left', 800); rText(b, x - H * 0.015, y + H * 0.022, H * 0.03, c, 'left', 900); });
      rText('Reach up and pop them with either hand', W / 2, H * 0.69, H * 0.028, 'rgba(255,255,255,0.9)', 'center', 700);
    }
  },
});
(function(){
  const S = scenes.balloon, be = S.enter, bu = S.update;
  S.enter = function(d){ be.call(this, d); this.bbInit(); };
  S.update = function(dt){ this.stepBalloonFx(dt); bu.call(this, dt); };
})();
