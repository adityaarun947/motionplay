/* =====================================================================
   FRUIT SLASH — ART (v14): hand-shaded fruit, juicy cut faces, a real bomb, juice splats and richer boards.
   Everything is drawn once into cached sprites (51_rart.js helpers) and stamped each frame.
   Fruit radius inside a sprite = FR_R lane-units (0.5), so stamp size s = screenRadius / FR_R.
   ===================================================================== */
const FR_R = 0.5;
const hexRgb = h => { const n = parseInt(h.slice(1), 16); return `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`; };
function frBall(g, r, light, base, dark, rx = 1, ry = 1){
  g.fillStyle = pRad(g, -r * 0.38, -r * 0.42, r * 0.04, 0, 0, r * Math.max(rx, ry), [[0, light], [0.45, base], [1, dark]]);
  g.beginPath(); g.ellipse(0, 0, r * rx, r * ry, 0, 0, TAU); g.fill();
}
function frShine(g, r, a = 0.55){
  g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.ellipse(-r * 0.36, -r * 0.42, r * 0.26, r * 0.13, -0.6, 0, TAU); g.fill();
  g.fillStyle = `rgba(255,255,255,${Math.min(1, a + 0.3)})`; g.beginPath(); g.arc(-r * 0.48, -r * 0.52, r * 0.055, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = r * 0.05; g.beginPath(); g.arc(0, 0, r * 0.9, 0.2, 1.2); g.stroke();   // soft rim light, lower right
}
function frLeaf(g, x, y, l, w, ang, c0 = '#5fd35a', c1 = '#1f7a2e'){
  g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = pGrad(g, 0, -w, 0, w, [[0, c0], [1, c1]]);
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, -w, l, 0); g.quadraticCurveTo(l * 0.5, w, 0, 0); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = w * 0.12; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * 0.85, 0); g.stroke(); g.restore();
}
// the whole fruit, centred at 0,0 with radius r
function frArtWhole(g, f, r){
  const R = mulberry32(f.name.length * 31 + 7);
  switch (f.name) {
    case 'watermelon': case 'giant': {
      frBall(g, r, '#7fd36a', '#2f9e44', '#123d1c', 1.08, 0.96);
      g.save(); g.beginPath(); g.ellipse(0, 0, r * 1.08, r * 0.96, 0, 0, TAU); g.clip();
      g.fillStyle = 'rgba(16,60,26,0.85)';
      for (let i = -3; i <= 3; i++) { g.beginPath(); for (let k = 0; k <= 20; k++) { const y = -r + k / 20 * r * 2, x = i * r * 0.36 * Math.sqrt(Math.max(0, 1 - (y / r) ** 2)) + Math.sin(k * 1.7 + i) * r * 0.035; k ? g.lineTo(x - r * 0.07, y) : g.moveTo(x - r * 0.07, y); } for (let k = 20; k >= 0; k--) { const y = -r + k / 20 * r * 2, x = i * r * 0.36 * Math.sqrt(Math.max(0, 1 - (y / r) ** 2)) + Math.sin(k * 2.3 + i) * r * 0.04; g.lineTo(x + r * 0.07, y); } g.fill(); }
      g.fillStyle = pRad(g, -r * 0.4, -r * 0.45, r * 0.05, 0, 0, r * 1.1, [[0, 'rgba(255,255,255,0.25)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.4)']]); g.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4); g.restore();
      g.fillStyle = '#9a7a3a'; g.beginPath(); g.ellipse(r * 0.95, -r * 0.1, r * 0.06, r * 0.08, 0, 0, TAU); g.fill();
      frShine(g, r, 0.45); return;
    }
    case 'orange': {
      frBall(g, r, '#ffd08a', '#ff8f1a', '#b04a00');
      for (let k = 0; k < 120; k++) { const a = R() * TAU, d = Math.sqrt(R()) * r * 0.92; g.fillStyle = R() < 0.5 ? 'rgba(150,60,0,0.22)' : 'rgba(255,230,180,0.25)'; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, r * 0.022, 0, TAU); g.fill(); }
      g.fillStyle = '#6b8a2a'; g.beginPath(); g.arc(0, -r * 0.93, r * 0.07, 0, TAU); g.fill(); frLeaf(g, r * 0.04, -r * 0.95, r * 0.55, r * 0.17, -0.5);
      frShine(g, r, 0.5); return;
    }
    case 'apple': {
      g.save(); g.beginPath(); g.moveTo(0, -r * 0.72); g.bezierCurveTo(r * 0.55, -r * 1.12, r * 1.15, -r * 0.65, r * 0.98, r * 0.18); g.bezierCurveTo(r * 0.85, r * 0.85, r * 0.35, r * 1.05, 0, r * 0.9); g.bezierCurveTo(-r * 0.35, r * 1.05, -r * 0.85, r * 0.85, -r * 0.98, r * 0.18); g.bezierCurveTo(-r * 1.15, -r * 0.65, -r * 0.55, -r * 1.12, 0, -r * 0.72); g.closePath(); g.clip();
      g.fillStyle = pRad(g, -r * 0.35, -r * 0.35, r * 0.05, 0, 0, r * 1.1, [[0, '#ff8a8a'], [0.45, '#e01e33'], [1, '#6a0612']]); g.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
      g.strokeStyle = 'rgba(255,220,120,0.22)'; g.lineWidth = r * 0.05; for (let k = 0; k < 10; k++) { const x = (R() - 0.5) * r * 1.6; g.beginPath(); g.moveTo(x, -r * 0.7); g.quadraticCurveTo(x * 1.2, 0, x * 0.9, r * 0.9); g.stroke(); }
      g.fillStyle = 'rgba(255,240,200,0.5)'; for (let k = 0; k < 40; k++) { g.beginPath(); g.arc((R() - 0.5) * r * 1.8, (R() - 0.5) * r * 1.6, r * 0.012, 0, TAU); g.fill(); }
      g.restore();
      g.fillStyle = 'rgba(80,0,10,0.4)'; g.beginPath(); g.ellipse(0, -r * 0.7, r * 0.18, r * 0.07, 0, 0, TAU); g.fill();
      g.strokeStyle = '#5a3a1a'; g.lineWidth = r * 0.09; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -r * 0.7); g.quadraticCurveTo(r * 0.05, -r * 1.0, r * 0.15, -r * 1.2); g.stroke();
      frLeaf(g, r * 0.1, -r * 1.05, r * 0.55, r * 0.18, -0.35); frShine(g, r, 0.6); return;
    }
    case 'kiwi': {
      frBall(g, r, '#b08a5a', '#7a5a32', '#3a2810', 1.1, 0.92);
      g.strokeStyle = 'rgba(210,180,130,0.35)'; g.lineWidth = r * 0.015; for (let k = 0; k < 220; k++) { const a = R() * TAU, d = Math.sqrt(R()) * r * 0.9, x = Math.cos(a) * d * 1.1, y = Math.sin(a) * d * 0.92, an = R() * TAU; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an) * r * 0.05, y + Math.sin(an) * r * 0.05); g.stroke(); }
      frShine(g, r, 0.18); return;
    }
    case 'lemon': {
      g.fillStyle = '#e8c21a'; g.beginPath(); g.ellipse(-r * 1.1, 0, r * 0.14, r * 0.11, 0, 0, TAU); g.ellipse(r * 1.1, 0, r * 0.12, r * 0.1, 0, 0, TAU); g.fill();
      frBall(g, r, '#fff6b0', '#ffd91a', '#b08a00', 1.12, 0.86);
      for (let k = 0; k < 110; k++) { const a = R() * TAU, d = Math.sqrt(R()) * r * 0.85; g.fillStyle = 'rgba(160,120,0,0.2)'; g.beginPath(); g.arc(Math.cos(a) * d * 1.1, Math.sin(a) * d * 0.85, r * 0.02, 0, TAU); g.fill(); }
      frLeaf(g, -r * 1.12, -r * 0.05, r * 0.45, r * 0.14, -2.6); frShine(g, r, 0.55); return;
    }
    case 'plum': {
      frBall(g, r, '#c07ae0', '#6a2a92', '#280a40');
      g.fillStyle = 'rgba(220,210,255,0.22)'; g.beginPath(); g.arc(-r * 0.1, -r * 0.1, r * 0.85, 0, TAU); g.fill();   // waxy bloom
      g.strokeStyle = 'rgba(30,0,50,0.45)'; g.lineWidth = r * 0.05; g.beginPath(); g.moveTo(-r * 0.05, -r * 0.92); g.quadraticCurveTo(r * 0.35, 0, -r * 0.05, r * 0.92); g.stroke();
      g.strokeStyle = '#5a3a1a'; g.lineWidth = r * 0.07; g.beginPath(); g.moveTo(0, -r * 0.9); g.lineTo(r * 0.05, -r * 1.15); g.stroke(); frShine(g, r, 0.5); return;
    }
    case 'coconut': {
      frBall(g, r, '#a07040', '#6a4220', '#2a1608');
      g.strokeStyle = 'rgba(200,150,90,0.45)'; g.lineWidth = r * 0.02; for (let k = 0; k < 160; k++) { const a = R() * TAU, d = Math.sqrt(R()) * r * 0.95, x = Math.cos(a) * d, y = Math.sin(a) * d; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + r * 0.06, y + r * 0.03, x + r * 0.1 * (R() - 0.3), y + r * 0.12); g.stroke(); }
      g.fillStyle = '#2a1608'; for (const [a, b] of [[-0.28, -0.42], [0.28, -0.42], [0, -0.1]]) { g.beginPath(); g.ellipse(a * r, b * r, r * 0.11, r * 0.13, 0, 0, TAU); g.fill(); }
      frShine(g, r, 0.15); return;
    }
    case 'banana': {
      const arc = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(0, -r * 0.6, r * 1.15, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); };
      arc(r * 0.66, '#a8780e'); g.strokeStyle = pGrad(g, -r, 0, r, 0, [[0, '#9ac23a'], [0.2, '#ffe14a'], [0.6, '#ffd21a'], [1, '#c9a012']]); g.lineWidth = r * 0.54; g.lineCap = 'round'; g.beginPath(); g.arc(0, -r * 0.6, r * 1.15, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
      g.strokeStyle = 'rgba(160,110,0,0.4)'; g.lineWidth = r * 0.03; for (const rr of [1.0, 1.3]) { g.beginPath(); g.arc(0, -r * 0.6, r * rr, Math.PI * 0.23, Math.PI * 0.77); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = r * 0.09; g.beginPath(); g.arc(0, -r * 0.6, r * 1.27, Math.PI * 0.32, Math.PI * 0.62); g.stroke();
      g.fillStyle = 'rgba(90,50,0,0.5)'; for (let k = 0; k < 7; k++) { const a = Math.PI * (0.3 + R() * 0.4), d = r * (1.05 + R() * 0.2); g.beginPath(); g.arc(Math.cos(a) * d, -r * 0.6 + Math.sin(a) * d, r * 0.03, 0, TAU); g.fill(); }
      g.strokeStyle = '#4a2a0a'; g.lineWidth = r * 0.18; g.beginPath(); g.moveTo(-r * 0.95, r * 0.48); g.lineTo(-r * 1.08, r * 0.36); g.moveTo(r * 0.95, r * 0.48); g.lineTo(r * 1.08, r * 0.35); g.stroke(); return;
    }
    case 'strawberry': {
      const body = () => { g.beginPath(); g.moveTo(0, r * 1.05); g.bezierCurveTo(-r * 1.3, r * 0.25, -r * 1.05, -r * 0.92, 0, -r * 0.78); g.bezierCurveTo(r * 1.05, -r * 0.92, r * 1.3, r * 0.25, 0, r * 1.05); g.closePath(); };
      body(); g.fillStyle = pRad(g, -r * 0.35, -r * 0.3, r * 0.05, 0, 0, r * 1.1, [[0, '#ff8a9a'], [0.45, '#e8203c'], [1, '#7a0616']]); g.fill();
      g.save(); body(); g.clip();
      for (let row = 0; row < 7; row++) for (let k = 0; k < 7; k++) { const x = (k - 3 + (row % 2) * 0.5) * r * 0.3, y = -r * 0.5 + row * r * 0.24; g.fillStyle = 'rgba(90,0,10,0.4)'; g.beginPath(); g.ellipse(x, y, r * 0.05, r * 0.07, 0, 0, TAU); g.fill(); g.fillStyle = '#ffe58a'; g.beginPath(); g.ellipse(x, y - r * 0.01, r * 0.025, r * 0.04, 0, 0, TAU); g.fill(); }
      g.restore();
      for (let i = 0; i < 6; i++) frLeaf(g, 0, -r * 0.78, r * 0.6, r * 0.16, -Math.PI / 2 + (i - 2.5) * 0.5, '#7ae06a', '#1f7a2e');
      g.fillStyle = '#2f8a3a'; g.beginPath(); g.arc(0, -r * 0.8, r * 0.1, 0, TAU); g.fill(); frShine(g, r, 0.45); return;
    }
    case 'pineapple': {
      for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.24, l = r * (0.7 + (4 - Math.abs(i - 4)) * 0.12); g.save(); g.translate(0, -r * 0.82); g.rotate(a); g.fillStyle = pGrad(g, 0, -r * 0.1, 0, r * 0.1, [[0, '#7ad35a'], [1, '#1f6a2a']]); g.beginPath(); g.moveTo(0, -r * 0.08); g.lineTo(l, 0); g.lineTo(0, r * 0.08); g.closePath(); g.fill(); g.restore(); }
      g.save(); g.beginPath(); g.ellipse(0, r * 0.12, r * 0.8, r * 0.98, 0, 0, TAU); g.clip();
      g.fillStyle = pRad(g, -r * 0.3, -r * 0.2, r * 0.05, 0, r * 0.1, r * 1.1, [[0, '#ffe08a'], [0.5, '#f0a820'], [1, '#7a4a00']]); g.fillRect(-r, -r, r * 2, r * 2.2);
      const s = r * 0.26; for (let y = -r; y < r * 1.2; y += s * 0.6) for (let x = -r; x < r; x += s) { const xx = x + ((Math.round((y + r) / (s * 0.6))) % 2) * s / 2; g.strokeStyle = 'rgba(100,60,0,0.6)'; g.lineWidth = r * 0.025; g.beginPath(); g.moveTo(xx, y - s * 0.3); g.lineTo(xx + s / 2, y); g.lineTo(xx, y + s * 0.3); g.lineTo(xx - s / 2, y); g.closePath(); g.stroke(); g.fillStyle = 'rgba(255,240,180,0.35)'; g.beginPath(); g.arc(xx - s * 0.08, y - s * 0.06, r * 0.03, 0, TAU); g.fill(); g.fillStyle = 'rgba(80,40,0,0.6)'; g.beginPath(); g.arc(xx, y, r * 0.018, 0, TAU); g.fill(); }
      g.restore(); frShine(g, r, 0.3); return;
    }
    case 'grapes': {
      g.strokeStyle = '#5a3a1a'; g.lineWidth = r * 0.09; g.beginPath(); g.moveTo(0, -r * 0.65); g.lineTo(r * 0.05, -r * 1.1); g.stroke(); frLeaf(g, r * 0.05, -r * 1.05, r * 0.6, r * 0.22, -0.4);
      const G = [[-0.55, -0.45], [0, -0.52], [0.55, -0.45], [-0.3, 0.02], [0.3, 0.02], [-0.6, 0.1], [0.6, 0.1], [0, 0.5], [-0.3, 0.55], [0.3, 0.55], [0, 0.95]];
      G.sort((a, b) => a[1] - b[1]).forEach(([gx, gy], k) => { g.save(); g.translate(gx * r, gy * r); frBall(g, r * 0.33, '#d8a0ff', k % 2 ? '#7a3fb0' : '#6a2fa0', '#2a0a4a'); g.fillStyle = 'rgba(230,220,255,0.18)'; g.beginPath(); g.arc(0, 0, r * 0.3, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.arc(-r * 0.1, -r * 0.12, r * 0.06, 0, TAU); g.fill(); g.restore(); });
      return;
    }
    case 'dragonfruit': {
      frBall(g, r, '#ff9ad0', '#f0368f', '#7a0a42', 0.84, 1.05);
      for (const [a, b, rot] of [[-0.65, -0.45, -2.2], [0.65, -0.4, -1.0], [-0.8, 0.15, -2.6], [0.8, 0.2, -0.5], [-0.5, 0.72, 2.6], [0.5, 0.75, 0.5], [0, -1.0, -1.57], [0, 0.98, 1.57], [-0.25, -0.1, -1.9], [0.3, 0.3, 0.9]]) {
        g.save(); g.translate(a * r, b * r); g.rotate(rot); g.fillStyle = pGrad(g, 0, 0, r * 0.55, 0, [[0, '#e8287a'], [0.5, '#9ae05a'], [1, '#2f9a3a']]); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * 0.2, -r * 0.2, r * 0.58, -r * 0.02); g.quadraticCurveTo(r * 0.2, r * 0.12, 0, 0); g.fill(); g.restore();
      }
      frShine(g, r, 0.45); return;
    }
    case 'ice': {
      g.save(); g.rotate(0.3); const pts = [[0, -1.1], [0.85, -0.55], [0.95, 0.45], [0.2, 1.05], [-0.75, 0.75], [-1.0, -0.3]];
      g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x * r, y * r) : g.moveTo(x * r, y * r)); g.closePath();
      g.fillStyle = pGrad(g, -r, -r, r, r, [[0, '#ffffff'], [0.4, '#bfefff'], [1, '#3fa8e0']]); g.fill(); g.lineWidth = r * 0.06; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = r * 0.03; for (const [x, y] of pts) { g.beginPath(); g.moveTo(0, 0); g.lineTo(x * r, y * r); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.moveTo(0, -1.1 * r); g.lineTo(0.85 * r, -0.55 * r); g.lineTo(0, 0); g.closePath(); g.fill();
      g.restore(); g.strokeStyle = '#ffffff'; g.lineWidth = r * 0.07; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45); g.lineTo(-Math.cos(a) * r * 0.45, -Math.sin(a) * r * 0.45); g.stroke(); }
      return;
    }
    case 'star': {
      const star = (rr, inn) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? rr * inn : rr; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); };
      star(r * 1.18, 0.48); g.fillStyle = pRad(g, -r * 0.3, -r * 0.35, r * 0.05, 0, 0, r * 1.2, [[0, '#fffbe0'], [0.45, '#ffd23f'], [1, '#c98a00']]); g.fill(); g.lineWidth = r * 0.07; g.strokeStyle = '#a86d05'; g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15); g.lineTo(Math.cos(a + 0.63) * r * 0.55, Math.sin(a + 0.63) * r * 0.55); g.closePath(); g.fill(); }
      return;
    }
    case 'heart': case 'bolt': {
      frBall(g, r * 1.05, f.name === 'heart' ? '#ffb0c4' : '#e0c0ff', f.outer, f.name === 'heart' ? '#7a0a2a' : '#3a0a7a');
      g.fillStyle = '#ffffff'; g.beginPath();
      if (f.name === 'heart') { g.moveTo(0, r * 0.52); g.bezierCurveTo(-r * 0.95, -r * 0.1, -r * 0.5, -r * 0.72, 0, -r * 0.25); g.bezierCurveTo(r * 0.5, -r * 0.72, r * 0.95, -r * 0.1, 0, r * 0.52); }
      else { g.moveTo(r * 0.15, -r * 0.72); g.lineTo(-r * 0.45, r * 0.1); g.lineTo(-r * 0.05, r * 0.1); g.lineTo(-r * 0.2, r * 0.72); g.lineTo(r * 0.45, -r * 0.15); g.lineTo(r * 0.05, -r * 0.15); }
      g.closePath(); g.shadowColor = 'rgba(255,255,255,0.9)'; g.shadowBlur = r * 0.2; g.fill(); g.shadowBlur = 0;
      g.lineWidth = r * 0.06; g.strokeStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(0, 0, r * 1.02, 0, TAU); g.stroke(); frShine(g, r, 0.55); return;
    }
  }
}
// the cut face of a fruit (a full disc; the halves are clipped from it)
function frArtCut(g, f, r){
  const R = mulberry32(f.name.length * 17 + 3), ring = (rr, col) => { g.fillStyle = col; g.beginPath(); g.arc(0, 0, r * rr, 0, TAU); g.fill(); };
  const rim = f.name === 'giant' ? '#2f9e44' : f.outer;
  ring(1, rim); g.fillStyle = pRad(g, 0, 0, r * 0.7, 0, 0, r, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.35)']]); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
  const flesh = (rr, c0, c1) => { g.fillStyle = pRad(g, -r * 0.15, -r * 0.15, r * 0.03, 0, 0, r * rr, [[0, c0], [1, c1]]); g.beginPath(); g.arc(0, 0, r * rr, 0, TAU); g.fill(); };
  switch (f.name) {
    case 'watermelon': case 'giant':
      ring(0.93, '#e8f7d0'); flesh(0.86, '#ff8a92', '#e8233c');
      g.fillStyle = 'rgba(255,255,255,0.12)'; for (let k = 0; k < 60; k++) { const a = R() * TAU, d = Math.sqrt(R()) * r * 0.8; g.beginPath(); g.ellipse(Math.cos(a) * d, Math.sin(a) * d, r * 0.04, r * 0.015, a, 0, TAU); g.fill(); }
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.2, d = r * (0.45 + (i % 2) * 0.12); g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(a + Math.PI / 2); g.fillStyle = '#1b1210'; g.beginPath(); g.ellipse(0, 0, r * 0.045, r * 0.08, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.arc(-r * 0.01, -r * 0.03, r * 0.012, 0, TAU); g.fill(); g.restore(); }
      break;
    case 'orange': case 'lemon': {
      const c = f.name === 'orange' ? ['#ffd08a', '#ff9a1a'] : ['#fffbd0', '#ffe14a'];
      ring(0.92, '#fff4e0'); flesh(0.86, c[0], c[1]);
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; g.strokeStyle = 'rgba(255,250,235,0.9)'; g.lineWidth = r * 0.04; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,0.28)'; for (let k = 0; k < 90; k++) { const a = R() * TAU, d = r * (0.15 + R() * 0.68); g.beginPath(); g.ellipse(Math.cos(a) * d, Math.sin(a) * d, r * 0.05, r * 0.016, a, 0, TAU); g.fill(); }
      ring(0.1, '#fff8e8'); break;
    }
    case 'apple':
      ring(0.95, '#fff1d0'); flesh(0.93, '#fffbea', '#f5e2b0');
      g.strokeStyle = 'rgba(180,140,60,0.5)'; g.lineWidth = r * 0.025; g.beginPath(); for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU, q = i % 2 ? r * 0.12 : r * 0.32; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.stroke();
      g.fillStyle = '#4a2a10'; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.save(); g.translate(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2); g.rotate(a); g.beginPath(); g.ellipse(0, 0, r * 0.07, r * 0.035, 0, 0, TAU); g.fill(); g.restore(); }
      break;
    case 'kiwi':
      flesh(0.92, '#c8f07a', '#5aa82a'); ring(0.38, '#e8f8c0'); g.fillStyle = '#fffbe8'; g.beginPath(); g.ellipse(0, 0, r * 0.18, r * 0.12, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,230,0.35)'; g.lineWidth = r * 0.012; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.38, Math.sin(a) * r * 0.38); g.lineTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85); g.stroke(); }
      g.fillStyle = '#111'; for (let i = 0; i < 36; i++) { const a = i / 36 * TAU + R() * 0.1, d = r * (0.42 + R() * 0.08); g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(a); g.beginPath(); g.ellipse(0, 0, r * 0.035, r * 0.015, 0, 0, TAU); g.fill(); g.restore(); }
      break;
    case 'plum': flesh(0.9, '#ffd98a', '#f0a030'); g.fillStyle = pRad(g, -r * 0.05, -r * 0.05, 0, 0, 0, r * 0.3, [[0, '#a0602a'], [1, '#5a3010']]); g.beginPath(); g.ellipse(0, 0, r * 0.22, r * 0.3, 0.3, 0, TAU); g.fill(); break;
    case 'coconut': ring(0.88, '#fffdf5'); flesh(0.62, '#f4fbff', '#cfe4f0'); g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(-r * 0.2, -r * 0.2, r * 0.18, r * 0.08, -0.6, 0, TAU); g.fill(); break;
    case 'banana': ring(0.92, '#fff8d8'); flesh(0.86, '#fffbe8', '#f8e8a8'); g.fillStyle = 'rgba(120,90,30,0.6)'; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; g.beginPath(); g.arc(Math.cos(a) * r * 0.12, Math.sin(a) * r * 0.12, r * 0.04, 0, TAU); g.fill(); } break;
    case 'strawberry': flesh(0.92, '#ffe0e4', '#ff4a64'); g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = r * 0.04; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6); g.stroke(); } ring(0.18, '#fff4f4'); break;
    case 'pineapple': ring(0.9, '#ffe9a0'); flesh(0.86, '#fff6c0', '#ffd23a'); g.strokeStyle = 'rgba(220,150,0,0.4)'; g.lineWidth = r * 0.02; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.25, Math.sin(a) * r * 0.25); g.lineTo(Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84); g.stroke(); } ring(0.24, '#fff6d8'); break;
    case 'grapes': flesh(0.88, '#eaffc8', '#a8d870'); g.fillStyle = '#5a3a10'; for (const a of [0.4, 2.5]) { g.beginPath(); g.ellipse(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2, r * 0.07, r * 0.12, a, 0, TAU); g.fill(); } break;
    case 'dragonfruit': flesh(0.88, '#ffffff', '#f4eef6'); g.fillStyle = '#111'; for (let k = 0; k < 120; k++) { const a = R() * TAU, d = Math.sqrt(R()) * r * 0.82; g.beginPath(); g.ellipse(Math.cos(a) * d, Math.sin(a) * d, r * 0.022, r * 0.014, a, 0, TAU); g.fill(); } break;
    case 'ice': flesh(0.9, '#ffffff', '#8fdcff'); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = r * 0.03; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85); g.stroke(); } break;
    case 'star': flesh(0.9, '#fffbe0', '#ffd23f'); g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.25 : r * 0.6; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); break;
    default: flesh(0.9, '#ffffff', f.inner);
  }
  g.fillStyle = 'rgba(255,255,255,0.55)'; for (let i = 0; i < 5; i++) { const a = R() * TAU, d = r * (0.3 + R() * 0.5); g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, r * (0.025 + R() * 0.03), 0, TAU); g.fill(); }   // juice beads
  g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.ellipse(-r * 0.35, -r * 0.35, r * 0.3, r * 0.12, -0.7, 0, TAU); g.fill();   // wet sheen
}
const frSize = f => f.name === 'giant' ? 0.8 : FR_R;   // the giant melon gets a bigger sprite
function frWhole(f){ const R0 = frSize(f); return rSpr('frW_' + f.name, R0 * 2.9, R0 * 2.9, R0 * 1.45, R0 * 1.45, (g, u) => frArtWhole(g, f, u * R0)); }
function frHalf(f, side){
  const R0 = frSize(f);
  return rSpr('frH' + (side > 0 ? '+' : '-') + f.name, R0 * 2.4, R0 * 2.4, R0 * 1.2, R0 * 1.2, (g, u) => {
    const r = u * R0; g.beginPath(); g.rect(-r * 1.3, side > 0 ? 0 : -r * 1.3, r * 2.6, r * 1.3); g.clip();
    g.save(); g.translate(0, side > 0 ? r * 0.06 : -r * 0.06); frBall(g, r, f.outer, f.outer, 'rgba(0,0,0,0.6)'); g.restore();   // a sliver of skin showing the thickness
    frArtCut(g, f, r);
    g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = r * 0.05; g.beginPath(); g.moveTo(-r * 0.98, 0); g.lineTo(r * 0.98, 0); g.stroke();   // wet cut edge
  });
}
const frBombSpr = () => rSpr('frBomb', 1.6, 1.8, 0.8, 0.95, (g, u) => {
  const r = u * 0.5;
  frBall(g, r, '#6a6f80', '#262934', '#08090d');
  g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = r * 0.04; g.beginPath(); g.arc(0, 0, r * 0.98, Math.PI * 0.9, Math.PI * 1.6); g.stroke();
  g.fillStyle = pGrad(g, -r * 0.3, 0, r * 0.3, 0, [[0, '#4a4f5c'], [0.5, '#b8bcc8'], [1, '#3a3f4a']]); roundRect(-r * 0.28, -r * 1.12, r * 0.56, r * 0.26, r * 0.06, g); g.fill();
  g.fillStyle = '#9aa0ad'; for (const x of [-0.18, 0, 0.18]) { g.beginPath(); g.arc(x * r, -r * 0.99, r * 0.035, 0, TAU); g.fill(); }
  g.strokeStyle = '#a0784a'; g.lineWidth = r * 0.1; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -r * 1.12); g.bezierCurveTo(r * 0.1, -r * 1.45, r * 0.45, -r * 1.55, r * 0.62, -r * 1.38); g.stroke();
  g.strokeStyle = 'rgba(60,40,20,0.6)'; g.lineWidth = r * 0.02; for (let k = 0; k < 6; k++) { const t = k / 6; g.beginPath(); g.moveTo(r * (0.05 + t * 0.5) - r * 0.04, -r * (1.2 + Math.sin(t * Math.PI) * 0.28)); g.lineTo(r * (0.05 + t * 0.5) + r * 0.04, -r * (1.25 + Math.sin(t * Math.PI) * 0.28)); g.stroke(); }
  // skull warning
  g.fillStyle = 'rgba(240,240,250,0.9)'; g.beginPath(); g.arc(0, -r * 0.05, r * 0.36, 0, TAU); g.fill(); g.fillRect(-r * 0.2, r * 0.18, r * 0.4, r * 0.2);
  g.fillStyle = '#16181f'; g.beginPath(); g.arc(-r * 0.14, -r * 0.05, r * 0.1, 0, TAU); g.arc(r * 0.14, -r * 0.05, r * 0.1, 0, TAU); g.fill(); g.beginPath(); g.moveTo(0, r * 0.06); g.lineTo(-r * 0.05, r * 0.15); g.lineTo(r * 0.05, r * 0.15); g.closePath(); g.fill();
  g.fillRect(-r * 0.12, r * 0.27, r * 0.03, r * 0.11); g.fillRect(-r * 0.015, r * 0.27, r * 0.03, r * 0.11); g.fillRect(r * 0.09, r * 0.27, r * 0.03, r * 0.11);
  frShine(g, r, 0.35);
});
// juice splat on the board (per flesh colour): a blob, droplets and drips
function frSplatSpr(col){
  return rSpr('frSplat' + col, 2.4, 2.6, 1.2, 1.0, (g, u) => {
    const r = u * 0.5, R = mulberry32(parseInt(col.slice(1), 16) % 997 + 1), rgb = hexRgb(col);
    g.fillStyle = `rgba(${rgb},0.9)`; g.beginPath();
    for (let k = 0; k <= 24; k++) { const a = k / 24 * TAU, q = r * (0.7 + R() * 0.45) * (k % 3 ? 1 : 1.25); k ? g.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.85) : g.moveTo(Math.cos(a) * q, Math.sin(a) * q * 0.85); } g.closePath(); g.fill();
    for (let k = 0; k < 16; k++) { const a = R() * TAU, d = r * (1.0 + R() * 1.1), s = r * (0.04 + R() * 0.12); g.beginPath(); g.ellipse(Math.cos(a) * d, Math.sin(a) * d * 0.85, s * 1.4, s, a, 0, TAU); g.fill(); }
    for (let k = 0; k < 5; k++) { const x = (R() - 0.5) * r * 1.3, l = r * (0.5 + R() * 1.4), w = r * (0.06 + R() * 0.06); g.beginPath(); g.moveTo(x - w, r * 0.3); g.lineTo(x - w * 0.6, r * 0.3 + l); g.arc(x, r * 0.3 + l, w * 0.9, Math.PI, 0, true); g.lineTo(x + w, r * 0.3); g.closePath(); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.ellipse(-r * 0.25, -r * 0.2, r * 0.35, r * 0.12, -0.4, 0, TAU); g.fill();
  });
}
const frScorchSpr = () => rSpr('frScorch', 2.4, 2.4, 1.2, 1.2, (g, u) => { const r = u; g.fillStyle = pRad(g, 0, 0, 0, 0, 0, r, [[0, 'rgba(10,6,4,0.85)'], [0.5, 'rgba(30,15,5,0.5)'], [1, 'rgba(30,15,5,0)']]); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); const R = mulberry32(4); g.strokeStyle = 'rgba(10,6,4,0.6)'; g.lineWidth = u * 0.03; for (let k = 0; k < 14; k++) { const a = R() * TAU; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3); g.lineTo(Math.cos(a) * r * (0.7 + R() * 0.3), Math.sin(a) * r * (0.7 + R() * 0.3)); g.stroke(); } });
// a red X for the lives counter
const frXSpr = (on) => rSpr('frX' + on, 0.6, 0.6, 0.3, 0.3, (g, u) => { const r = u * 0.22; g.lineCap = 'round'; for (const [w, c] of [[r * 0.6, 'rgba(0,0,0,0.4)'], [r * 0.45, on ? '#e8202f' : 'rgba(255,255,255,0.35)'], [r * 0.15, on ? 'rgba(255,190,190,0.8)' : 'rgba(255,255,255,0.2)']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-r, -r); g.lineTo(r, r); g.moveTo(r, -r); g.lineTo(-r, r); g.stroke(); } });

// richer boards: grained planks with bevels, nail heads, knife marks, warm light and stage props
function frBoard(stage){
  const ST = FSTAGES[stage];
  return rLayer('frboard' + stage, W, H, g => {
    const n = 7, R = mulberry32(stage * 13 + 5);
    g.fillStyle = ST.base; g.fillRect(0, 0, W, H);
    for (let i = 0; i < n; i++) {
      const y0 = i * H / n, h = H / n - Math.max(2, H * 0.004), c = ST.wood[i % 2];
      g.fillStyle = pGrad(g, 0, y0, 0, y0 + h, [[0, c], [0.5, c], [1, 'rgba(0,0,0,0.0)']]); g.fillRect(0, y0, W, h);
      g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, y0 + h * 0.85, W, h * 0.15);
      g.fillStyle = 'rgba(255,230,190,0.08)'; g.fillRect(0, y0, W, Math.max(1, h * 0.05));
      g.strokeStyle = 'rgba(40,22,10,0.2)'; g.lineWidth = Math.max(1, H * 0.0018);
      for (let j = 0; j < 14; j++) { const y = y0 + R() * h * 0.9; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + (R() - 0.5) * 12, W * 0.6, y + (R() - 0.5) * 12, W, y + (R() - 0.5) * 8); g.stroke(); }
      for (let k = 0; k < 2; k++) { const kx = R() * W, ky = y0 + h * (0.3 + R() * 0.4), kr = h * (0.08 + R() * 0.08); g.strokeStyle = 'rgba(40,22,10,0.35)'; for (let q = 0; q < 4; q++) { g.beginPath(); g.ellipse(kx, ky, kr * (1 + q * 0.6) * 2, kr * (1 + q * 0.6), 0, 0, TAU); g.stroke(); } g.fillStyle = 'rgba(30,15,5,0.5)'; g.beginPath(); g.ellipse(kx, ky, kr * 1.4, kr * 0.7, 0, 0, TAU); g.fill(); }
      for (const nx of [0.03, 0.97]) { g.fillStyle = 'rgba(30,30,35,0.8)'; g.beginPath(); g.arc(W * nx, y0 + h / 2, H * 0.006, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.arc(W * nx - 1, y0 + h / 2 - 1, H * 0.002, 0, TAU); g.fill(); }
    }
    g.strokeStyle = 'rgba(255,240,220,0.08)'; g.lineWidth = Math.max(1, H * 0.002); for (let k = 0; k < 40; k++) { const x = R() * W, y = R() * H, a = (R() - 0.5) * 1.2, l = H * (0.04 + R() * 0.1); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }   // old knife marks
    if (ST.tint) { g.fillStyle = ST.tint; g.fillRect(0, 0, W, H); }
    if (stage === 0) {   // dojo: hanging scroll and a warm lamp pool
      g.fillStyle = pRad(g, W / 2, -H * 0.1, 0, W / 2, -H * 0.1, H * 1.1, [[0, 'rgba(255,220,160,0.25)'], [1, 'rgba(255,220,160,0)']]); g.fillRect(0, 0, W, H);
      for (const [sx, ch] of [[0.06, '斬'], [0.94, '果']]) { const o = H * 0.18; g.fillStyle = '#2a1a10'; g.fillRect(W * sx - W * 0.035, o + H * 0.08, W * 0.07, H * 0.012); g.fillStyle = pGrad(g, 0, o + H * 0.09, 0, o + H * 0.5, [[0, '#f2e6c8'], [1, '#d8c49a']]); g.fillRect(W * sx - W * 0.028, o + H * 0.09, W * 0.056, H * 0.4); g.fillStyle = '#2a1a10'; g.fillRect(W * sx - W * 0.035, o + H * 0.49, W * 0.07, H * 0.014); g.font = `900 ${H * 0.07}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1a0f0a'; g.fillText(ch, W * sx, o + H * 0.27); g.fillStyle = '#c4101e'; g.fillRect(W * sx - W * 0.008, o + H * 0.42, W * 0.016, H * 0.025); }
    }
    if (ST.branch) {
      g.fillStyle = pRad(g, W * 0.5, 0, 0, W * 0.5, 0, H, [[0, 'rgba(255,200,220,0.25)'], [1, 'rgba(255,200,220,0)']]); g.fillRect(0, 0, W, H);
      g.strokeStyle = '#3a2418'; g.lineCap = 'round';
      for (const [sx, dir] of [[0, 1], [W, -1]]) {
        g.lineWidth = H * 0.018; g.beginPath(); g.moveTo(sx, H * 0.06); g.quadraticCurveTo(sx + dir * W * 0.1, H * 0.1, sx + dir * W * 0.22, H * 0.03); g.stroke();
        g.lineWidth = H * 0.009; g.beginPath(); g.moveTo(sx + dir * W * 0.08, H * 0.09); g.quadraticCurveTo(sx + dir * W * 0.12, H * 0.17, sx + dir * W * 0.18, H * 0.19); g.stroke();
        for (let k = 0; k < 34; k++) { const bx = sx + dir * W * (0.02 + R() * 0.2), by = H * (0.02 + R() * 0.17), br = H * (0.008 + R() * 0.012); for (let p = 0; p < 5; p++) { const a = p / 5 * TAU; g.fillStyle = R() < 0.5 ? '#ffc2d6' : '#ffe0ea'; g.beginPath(); g.ellipse(bx + Math.cos(a) * br * 0.7, by + Math.sin(a) * br * 0.7, br * 0.6, br * 0.4, a, 0, TAU); g.fill(); } g.fillStyle = '#e8507a'; g.beginPath(); g.arc(bx, by, br * 0.25, 0, TAU); g.fill(); }
      }
    }
    if (ST.lanterns) {
      g.strokeStyle = 'rgba(20,10,20,0.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, H * 0.04); for (let x = 0; x <= W; x += W / 40) g.lineTo(x, H * 0.04 + Math.sin(x / W * Math.PI * 4) * H * 0.02); g.stroke();
      for (const lx of [0.12, 0.3, 0.5, 0.7, 0.88]) { const x = W * lx, y = H * (0.06 + 0.03 * Math.sin(lx * 20)), r = H * 0.035; g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, y); g.stroke(); g.fillStyle = pRad(g, x - r * 0.2, y + r * 0.8, r * 0.1, x, y + r, r, [[0, '#ffe0a0'], [0.5, '#ff6a2a'], [1, '#a01a10']]); g.beginPath(); g.ellipse(x, y + r, r * 0.8, r, 0, 0, TAU); g.fill(); g.fillStyle = '#ffd36a'; g.fillRect(x - r * 0.55, y + r * 0.9, r * 1.1, r * 0.1); g.fillStyle = '#222'; g.fillRect(x - r * 0.3, y - r * 0.05, r * 0.6, r * 0.18); g.fillRect(x - r * 0.3, y + r * 1.9, r * 0.6, r * 0.15); }
    }
    g.fillStyle = pRad(g, W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.75, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.55)']]); g.fillRect(0, 0, W, H);
  });
}
// frost round the screen edges while time is frozen
const frFrost = () => rLayer('frfrost', W, H, g => {
  g.fillStyle = pRad(g, W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.7, [[0, 'rgba(180,235,255,0)'], [1, 'rgba(200,240,255,0.55)']]); g.fillRect(0, 0, W, H);
  const R = mulberry32(21); g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineCap = 'round';
  for (let k = 0; k < 70; k++) { const side = k % 4, t = R(); let x = side === 0 ? t * W : side === 1 ? W : side === 2 ? t * W : 0, y = side === 0 ? 0 : side === 1 ? t * H : side === 2 ? H : t * H; const ang = Math.atan2(H / 2 - y, W / 2 - x) + (R() - 0.5) * 0.8, L = H * (0.06 + R() * 0.16);
    g.lineWidth = H * 0.003; g.beginPath(); g.moveTo(x, y); const ex = x + Math.cos(ang) * L, ey = y + Math.sin(ang) * L; g.lineTo(ex, ey); for (let b = 1; b < 4; b++) { const bx = x + Math.cos(ang) * L * b / 4, by = y + Math.sin(ang) * L * b / 4, bl = L * 0.3 * (1 - b / 5); for (const s of [-1, 1]) { g.moveTo(bx, by); g.lineTo(bx + Math.cos(ang + s * 0.7) * bl, by + Math.sin(ang + s * 0.7) * bl); } } g.stroke(); }
});
