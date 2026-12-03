/* =====================================================================
   BEAT STOMP — STAGE, CARDS, EFFECTS & HUD. Rules and the band live in 87_stomp.js.
   A concert stage: LED wall that dances to the real music (analyser), sweeping spotlights,
   lasers and pyro in the drops, a bobbing crowd, glossy move cards with pictograms, a pulsing hit ring.
   ===================================================================== */
function bsRR(g, x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
// a pictogram figure (Olympic-sign style): P = { aL, aR (deg from down, outwards), kL, kR, lean, squat, up, hips, clap }
function bsFig(g, P, u, col = '#ffffff', outline = 'rgba(10,6,30,0.85)'){
  const s = u * 0.058, up = (P.up || 0) * s * 1.5, sq = P.squat || 0, fy = u * 0.29;
  const hipY = fy - 4.4 * s * (1 - 0.36 * sq) - up, hipX = 0, L = (P.lean || 0) * Math.PI / 180;
  const rot = (x, y) => [hipX + x * Math.cos(L) - y * Math.sin(L), hipY + x * Math.sin(L) + y * Math.cos(L)];
  const segs = [], seg = (a, b, w) => segs.push([a, b, w]);
  const feet = [];
  for (const sd of [-1, 1]) {
    const k = sd < 0 ? (P.kL || 0) : (P.kR || 0), hx = hipX + sd * 0.6 * s, hy = hipY + 0.15 * s;
    let ax = hipX + sd * (0.95 + sq * 1.4) * s, ay = fy - up - k * 2.5 * s; if (k) ax = hipX + sd * 0.9 * s;
    const kn = ik(hx, hy, ax, ay, 2.25 * s, 2.25 * s, k ? sd : -sd);
    seg([hx, hy], kn, 1.2 * s); seg(kn, [ax, ay], 1.05 * s); feet.push([ax, ay, k]);
  }
  seg(rot(0, 0), rot(0, -2.9 * s), 2.0 * s);
  const hands = [];
  for (const sd of [-1, 1]) {
    const sh = rot(sd * 1.05 * s, -2.75 * s);
    let el, wr;
    if (P.hips) { el = [sh[0] + sd * 1.7 * s, sh[1] + 1.25 * s]; wr = rot(sd * 1.05 * s, -0.35 * s); }
    else if (P.clap) { el = [sh[0] + sd * 1.35 * s, sh[1] - 1.45 * s]; wr = [sh[0] - sd * 0.75 * s, sh[1] - 3.2 * s]; }
    else { const a = (sd < 0 ? P.aL : P.aR) * Math.PI / 180, dx = sd * Math.sin(a), dy = Math.cos(a), b = a + (a < 1.2 ? 0.2 : 0), dx2 = sd * Math.sin(b), dy2 = Math.cos(b); el = [sh[0] + dx * 1.85 * s, sh[1] + dy * 1.85 * s]; wr = [el[0] + dx2 * 1.75 * s, el[1] + dy2 * 1.75 * s]; }
    seg(sh, el, 1.0 * s); seg(el, wr, 0.9 * s); hands.push(wr);
  }
  const head = rot(0, -4.15 * s);
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const pass of [0, 1]) {
    g.strokeStyle = pass ? col : outline;
    for (const [a, b, w] of segs) { g.lineWidth = w + (pass ? 0 : s * 0.55); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    g.fillStyle = pass ? col : outline; g.beginPath(); g.arc(head[0], head[1], s * (pass ? 1.05 : 1.33), 0, TAU); g.fill();
  }
  // motion marks
  g.strokeStyle = col; g.lineWidth = s * 0.38;
  if (P.clap) { const cx = (hands[0][0] + hands[1][0]) / 2, cy = (hands[0][1] + hands[1][1]) / 2; for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.42; g.beginPath(); g.moveTo(cx + Math.cos(a) * s * 1.2, cy + Math.sin(a) * s * 1.2); g.lineTo(cx + Math.cos(a) * s * 2.1, cy + Math.sin(a) * s * 2.1); g.stroke(); } }
  if (P.up) for (const sd of [-1, 0, 1]) { g.beginPath(); g.moveTo(sd * 1.3 * s, fy + 0.4 * s); g.lineTo(sd * 1.3 * s, fy + 1.5 * s); g.stroke(); }
  for (const [ax, ay, k] of feet) if (k) for (const d of [-1, 0, 1]) { g.beginPath(); g.moveTo(ax + d * 0.7 * s, ay + 0.9 * s); g.lineTo(ax + d * 1.0 * s, ay + 1.9 * s); g.stroke(); }
  if (P.squat) { g.beginPath(); g.moveTo(-2.6 * s, hipY - 1.5 * s); g.lineTo(-2.6 * s, hipY + 0.8 * s); g.moveTo(-3.2 * s, hipY + 0.1 * s); g.lineTo(-2.6 * s, hipY + 0.8 * s); g.lineTo(-2.0 * s, hipY + 0.1 * s); g.stroke(); }
}
// glossy move card: pictogram window + name strip
function bsCardSpr(id){
  return rSpr('bscard' + id, 1.12, 1.4, 0.56, 0.7, (g, u) => {
    const M = BS_MOVES[id], w = u, h = u * 1.25, x = -w / 2, y = -h / 2, r = u * 0.14;
    g.save(); g.shadowColor = M.col; g.shadowBlur = u * 0.08; bsRR(g, x, y, w, h, r); g.fillStyle = M.col; g.fill(); g.restore();
    bsRR(g, x, y, w, h, r); g.fillStyle = pGrad(g, 0, y, 0, y + h, [[0, lighten(M.col, 0.4)], [0.45, M.col], [1, shade(M.col, 0.5)]]); g.fill();
    bsRR(g, x + u * 0.07, y + u * 0.07, w - u * 0.14, u * 0.86, r * 0.75); g.fillStyle = pRad(g, 0, y + u * 0.4, 0, 0, y + u * 0.45, u * 0.6, [[0, 'rgba(40,20,80,0.55)'], [1, 'rgba(8,4,24,0.85)']]); g.fill();
    g.lineWidth = u * 0.015; g.strokeStyle = 'rgba(255,255,255,0.35)'; g.stroke();
    g.save(); g.translate(0, y + u * 0.07 + u * 0.43); bsFig(g, M.fig, u * 0.92, '#ffffff'); g.restore();
    // name strip
    let fs = u * 0.13; g.font = `900 ${fs}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`; while (g.measureText(M.say).width > w * 0.86 && fs > u * 0.07) { fs *= 0.92; g.font = `900 ${fs}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`; }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = fs * 0.22; g.strokeStyle = 'rgba(20,6,30,0.75)'; g.strokeText(M.say, 0, y + h - u * 0.16); g.fillStyle = '#fff'; g.fillText(M.say, 0, y + h - u * 0.16);
    // gloss
    g.save(); bsRR(g, x, y, w, h, r); g.clip(); g.fillStyle = pGrad(g, 0, y, 0, y + h * 0.4, [[0, 'rgba(255,255,255,0.45)'], [1, 'rgba(255,255,255,0)']]); g.beginPath(); g.ellipse(-w * 0.1, y, w * 0.75, h * 0.3, -0.15, 0, TAU); g.fill(); g.restore();
    bsRR(g, x, y, w, h, r); g.lineWidth = u * 0.025; g.strokeStyle = 'rgba(255,255,255,0.75)'; g.stroke();
  });
}
const bsRingSpr = () => rSpr('bsring', 1.2, 1.2, 0.6, 0.6, (g, u) => {
  const R = u * 0.5;
  g.lineWidth = u * 0.05; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(0, 0, R * 0.92, 0, TAU); g.stroke();
  g.lineWidth = u * 0.012; g.strokeStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(0, 0, R * 0.78, 0, TAU); g.stroke();
  for (let k = 0; k < 24; k++) { const a = k / 24 * TAU, l = k % 6 === 0 ? 0.14 : 0.07; g.lineWidth = u * (k % 6 === 0 ? 0.02 : 0.01); g.beginPath(); g.moveTo(Math.cos(a) * R * 1.0, Math.sin(a) * R * 1.0); g.lineTo(Math.cos(a) * R * (1.0 + l), Math.sin(a) * R * (1.0 + l)); g.stroke(); }
});
// speaker cabinet
const bsSpeakerSpr = () => rSpr('bsspk', 0.8, 1.6, 0.4, 0.8, (g, u) => {
  const w = u * 0.7, h = u * 1.5; bsRR(g, -w / 2, -h / 2, w, h, u * 0.04); g.fillStyle = pGrad(g, -w / 2, 0, w / 2, 0, [[0, '#0c0c14'], [0.5, '#1d1d2a'], [1, '#0a0a12']]); g.fill(); g.lineWidth = u * 0.012; g.strokeStyle = '#3a3a52'; g.stroke();
  for (const [cy, r] of [[-h * 0.33, 0.1], [-h * 0.08, 0.19], [h * 0.27, 0.24]]) { g.fillStyle = '#05050a'; g.beginPath(); g.arc(0, cy, u * r * 1.12, 0, TAU); g.fill(); g.fillStyle = pRad(g, -u * r * 0.3, cy - u * r * 0.3, 0, 0, cy, u * r, [[0, '#4a4a60'], [0.6, '#1a1a26'], [1, '#2a2a3a']]); g.beginPath(); g.arc(0, cy, u * r, 0, TAU); g.fill(); g.fillStyle = '#5a5a72'; g.beginPath(); g.arc(0, cy, u * r * 0.25, 0, TAU); g.fill(); }
});

function bsStage(song){
  return rLayer('bsstage' + song.id, W, H, (g, w, h) => {
    const P = song.pal, R = mulberry32(5 + song.seed);
    g.fillStyle = pGrad(g, 0, 0, 0, h, [[0, '#000000'], [0.25, P.bg0], [0.62, P.bg1], [0.66, '#05030c'], [1, '#020108']]); g.fillRect(0, 0, w, h);
    // LED wall
    const lx = w * 0.17, ly = h * 0.05, lw = w * 0.66, lh = h * 0.52;
    g.fillStyle = '#05040c'; g.fillRect(lx, ly, lw, lh);
    g.fillStyle = `rgba(${P.c},0.06)`; for (let y = ly + h * 0.006; y < ly + lh; y += h * 0.016) for (let x = lx + h * 0.006; x < lx + lw; x += h * 0.016) g.fillRect(x, y, h * 0.007, h * 0.007);
    // truss frame
    const truss = (x0, y0, x1, y1, t) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.round(L / t), ux = (x1 - x0) / L, uy = (y1 - y0) / L, px = -uy * t / 2, py = ux * t / 2;
      g.strokeStyle = '#7a7f96'; g.lineWidth = Math.max(1.5, t * 0.12); g.beginPath(); g.moveTo(x0 + px, y0 + py); g.lineTo(x1 + px, y1 + py); g.moveTo(x0 - px, y0 - py); g.lineTo(x1 - px, y1 - py); g.stroke();
      g.lineWidth = Math.max(1, t * 0.07); g.beginPath(); for (let k = 0; k < n; k++) { const a = k / n, b = (k + 1) / n; g.moveTo(x0 + (x1 - x0) * a + px, y0 + (y1 - y0) * a + py); g.lineTo(x0 + (x1 - x0) * b - px, y0 + (y1 - y0) * b - py); } g.stroke(); };
    const t = h * 0.03; truss(lx - t, ly - t * 0.6, lx + lw + t, ly - t * 0.6, t); truss(lx - t, ly - t, lx - t, h * 0.66, t); truss(lx + lw + t, ly - t, lx + lw + t, h * 0.66, t);
    for (let k = 0; k < 9; k++) { const x = lx + lw * (k + 0.5) / 9; g.fillStyle = '#1a1a24'; bsRR(g, x - h * 0.012, ly - t * 0.2, h * 0.024, h * 0.03, h * 0.006); g.fill(); g.fillStyle = `rgba(${k % 2 ? P.a : P.b},0.9)`; g.beginPath(); g.arc(x, ly + h * 0.024, h * 0.007, 0, TAU); g.fill(); }
    // stage floor with perspective seams and a lit edge
    const fy = h * 0.66; g.fillStyle = pGrad(g, 0, fy, 0, h, [[0, '#14101e'], [1, '#040208']]); g.fillRect(0, fy, w, h - fy);
    g.strokeStyle = 'rgba(255,255,255,0.05)'; g.lineWidth = 1; for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(w / 2 + i * w * 0.03, fy); g.lineTo(w / 2 + i * w * 0.12, h); g.stroke(); }
    for (let k = 1; k < 7; k++) { const y = fy + (h - fy) * Math.pow(k / 7, 1.7); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = pGrad(g, 0, fy - h * 0.006, 0, fy + h * 0.012, [[0, `rgba(${P.a},0)`], [0.5, `rgba(${P.a},0.85)`], [1, `rgba(${P.a},0)`]]); g.fillRect(0, fy - h * 0.006, w, h * 0.018);
    g.fillStyle = pGrad(g, 0, fy, 0, fy + h * 0.2, [[0, `rgba(${P.b},0.16)`], [1, `rgba(${P.b},0)`]]); g.fillRect(lx, fy, lw, h * 0.2);   // the wall's reflection on the floor
    g.fillStyle = pRad(g, w / 2, h * 0.45, h * 0.35, w / 2, h * 0.45, Math.hypot(w, h) * 0.62, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.55)']]); g.fillRect(0, 0, w, h);
  });
}

Object.assign(scenes.stomp, {
  bsInit(){
    this.fx = []; this.shake = 0; this.flash = 0; this.flashCol = '255,255,255'; this.wallHit = 0; this.wallCol = '255,255,255'; this.ringPulse = 0; this.lastBeat = -1; this.kick = 0;
    this.judgeTxt = null; this.comboPop = 0; this.secBanner = null; this.spec = null;
    const R = mulberry32(77); this.crowdP = [];
    for (let i = 0; i < 30; i++) this.crowdP.push({ x:(i + R() * 0.8) / 30, s:0.75 + R() * 0.5, c:(R() * 30) | 0, ph:R() * TAU, arm:R(), phone:R() < 0.25, lean:(R() - 0.5) * 0.2 });
    this.crowdP.sort((a, b) => a.s - b.s);
  },
  add(o){ this.fx.push(o); if (this.fx.length > 600) this.fx.splice(0, this.fx.length - 600); },
  palRgb(k){ return (this.song || BS_SONGS[1]).pal[k]; },
  confetti(n, x0, y0, up){ for (let i = 0; i < n; i++) { const a = up ? -Math.PI / 2 + rand(-0.6, 0.6) : rand(0, TAU), v = H * rand(0.6, 1.6); this.add({ k:'conf', x:x0, y:y0, vx:Math.cos(a) * v, vy:Math.sin(a) * v, rot:rand(0, TAU), vr:rand(-10, 10), fl:rand(0, TAU), vf:rand(8, 16), s:H * rand(0.009, 0.016), c:pick(['#ff5a6e', '#ffd23f', '#4fd27a', '#4db8ff', '#b46bff', '#ff7ad9', '#ffffff']), life:rand(1.6, 2.6), max:2.6 }); } },
  pyro(x){ for (let i = 0; i < 26; i++) this.add({ k:'flame', x:x + rand(-1, 1) * H * 0.02, y:H * 0.66, vx:rand(-0.05, 0.05) * H, vy:-H * rand(1.2, 1.9), s:H * rand(0.05, 0.1), life:rand(0.4, 0.75), max:0.75, d:i * 0.012 }); for (let i = 0; i < 30; i++) { const a = -Math.PI / 2 + rand(-0.5, 0.5), v = H * rand(0.6, 1.4); this.add({ k:'spark', x, y:H * 0.66, vx:Math.cos(a) * v, vy:Math.sin(a) * v, g:H * 1.4, life:rand(0.6, 1.2), max:1.2 }); } },
  onStart(){ this.add({ k:'banner', text:this.song.name, sub:`${this.song.bpm} BPM · get ready!`, life:2.6, max:2.6 }); },
  onSection(sec, prev){
    if (sec === 'drop') { this.add({ k:'banner', text:'FEVER TIME!', sub:'points ×2', fire:true, life:2.2, max:2.2 }); this.pyro(W * 0.12); this.pyro(W * 0.88); this.confetti(60, W / 2, H * 0.1, false); this.shake = 0.6; this.flash = 0.5; this.flashCol = this.palRgb('a'); BSA.crowd(1.3); if (this.song.style === 'edm') BSA.airhorn(); }
    if (sec === 'build') this.add({ k:'banner', text:'BUILD UP…', sub:'keep it going!', life:1.8, max:1.8 });
    if (sec === 'break') this.add({ k:'banner', text:'BREATHE', sub:'nice and easy', life:1.8, max:1.8 });
    if (sec === 'verse' && prev === 'intro') { this.flash = 0.35; this.flashCol = this.palRgb('c'); }
  },
  onJudge(n, grade){
    const x = this.ringX(), y = this.laneY(), M = BS_MOVES[n.id], rgb = hexRgb(M.col);
    this.judgeTxt = { grade, t:0, pts:n.pts || 0, late:n.bd };
    if (grade === 'miss') { for (let i = 0; i < 10; i++) this.add({ k:'shard', x:x + rand(-1, 1) * H * 0.05, y:y + rand(-1, 1) * H * 0.07, vx:rand(-0.4, 0.2) * H, vy:-rand(0.1, 0.5) * H, rot:rand(0, TAU), vr:rand(-9, 9), w:H * rand(0.015, 0.035), c:M.col, g:H * 2.2, life:0.9, max:0.9 }); this.shake = 0.35; return; }
    this.ringPulse = 1; this.wallHit = grade === 'perfect' ? 1 : 0.6; this.wallCol = rgb;
    this.add({ k:'ring', x, y, r0:H * 0.07, r1:H * (grade === 'perfect' ? 0.3 : 0.2), rgb, life:0.4, max:0.4 });
    this.add({ k:'flash', x, y, r:H * 0.45, rgb, life:0.25, max:0.25 });
    const nS = grade === 'perfect' ? 18 : grade === 'great' ? 10 : 5;
    for (let i = 0; i < nS; i++) { const a = rand(0, TAU), v = H * rand(0.3, 1.0); this.add({ k:'star', x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, g:H * 0.5, s:H * rand(0.025, 0.05), rgb, life:rand(0.4, 0.8), max:0.8 }); }
    for (let i = 0; i < (grade === 'perfect' ? 3 : 1); i++) this.add({ k:'note', x, y, tx:W * 0.06, ty:H * 0.08, t:-i * 0.07, c:M.col, life:0.9, max:0.9 });
    if (this.combo > 0 && this.combo % 10 === 0) { this.comboPop = 1; this.confetti(30, W / 2, H * 0.12, false); }
  },
  onHoldTick(n){ const x = this.ringX(), y = this.laneY(); this.add({ k:'ring', x, y, r0:H * 0.06, r1:H * 0.14, rgb:hexRgb(BS_MOVES[n.id].col), life:0.3, max:0.3 }); for (let i = 0; i < 5; i++) this.add({ k:'star', x:x + rand(-1, 1) * H * 0.03, y, vx:rand(-0.2, 0.2) * H, vy:-rand(0.3, 0.7) * H, g:0, s:H * 0.03, rgb:'255,255,255', life:0.5, max:0.5 }); },
  onHoldDone(n){ this.judgeTxt = { grade:'hold', t:0, pts:100 * this.mult() }; this.add({ k:'ring', x:this.ringX(), y:this.laneY(), r0:H * 0.07, r1:H * 0.32, rgb:'255,230,120', life:0.5, max:0.5 }); if (n.finale) { this.confetti(80, W / 2, H * 0.1, false); this.pyro(W * 0.12); this.pyro(W * 0.88); } },
  onHoldBreak(n){ this.judgeTxt = { grade:'broke', t:0, pts:0 }; },
  onResults(){ if (!this.failed) { this.confetti(90, W / 2, H * 0.05, false); this.pyro(W * 0.12); this.pyro(W * 0.88); if (this.grade === 'S' || this.grade === 'A') setTimeout(() => { if (scene === this) Voice.say(this.grade === 'S' ? 'Superstar!' : 'Stage clear!'); }, 600); } else Voice.say('Oh no! Try again!'); },
  ringX(){ return W * 0.13; }, laneY(){ return H * 0.76; },
  cardX(n){ return this.ringX() + (n.T - this.visT) / BS_LOOK * (W * 0.98 - this.ringX()); },
  fxStep(dt){
    if (!this.fx) this.bsInit();
    this.shake = Math.max(0, this.shake - dt * 2.5); this.flash = Math.max(0, this.flash - dt * 2); this.wallHit = Math.max(0, this.wallHit - dt * 3); this.ringPulse = Math.max(0, this.ringPulse - dt * 4); this.comboPop = Math.max(0, this.comboPop - dt * 2.5);
    if (this.judgeTxt) this.judgeTxt.t += dt;
    for (const f of this.fx) {
      if (f.k === 'note') { f.t += dt; if (f.t >= 0) f.life -= dt; continue; }
      if (f.d > 0) { f.d -= dt; continue; }
      f.life -= dt; if (f.vx !== undefined) {
        if (f.k === 'conf') { const dr = Math.exp(-dt * 2); f.vx *= dr; f.vy = f.vy * dr + H * 0.9 * dt; f.x += (f.vx + Math.sin(f.life * 8 + f.fl) * H * 0.05) * dt; f.y += f.vy * dt; f.fl += f.vf * dt; f.rot += f.vr * dt; }
        else { f.x += f.vx * dt; f.y += f.vy * dt; if (f.g) f.vy += f.g * dt; if (f.vr) f.rot += f.vr * dt; if (f.k === 'flame') { f.vy *= Math.exp(-dt * 2.5); f.s *= 1 + dt * 1.2; } }
      }
    }
    this.fx = this.fx.filter(f => f.life > 0);
    // beat tracking for the visuals
    if (this.state === 'play' && this.spb) { const b = Math.floor(this.visT / this.spb); if (b !== this.lastBeat) { this.lastBeat = b; this.kick = 1; } this.kick = Math.max(0, this.kick - dt / (this.spb * 0.6)); }
  },

  /* ---------------- drawing ---------------- */
  drawSongIcon(s, x, y, w, h){
    const n = 9, bw = w * 0.07, cx = x + w / 2, base = y + h * 0.52, bt = sceneT * s.bpm / 60;
    for (let i = 0; i < n; i++) { const k = Math.abs(Math.sin(bt * Math.PI + i * 1.3)) * (0.4 + 0.6 * Math.abs(Math.sin(i * 0.9 + bt * 0.5))), bh = h * 0.06 + k * h * 0.32, bx = cx + (i - (n - 1) / 2) * bw * 1.25;
      ctx.fillStyle = pGrad(ctx, 0, base - bh, 0, base, [[0, s.col2], [1, s.col]]); roundRect(bx - bw / 2, base - bh, bw, bh, bw * 0.3); ctx.fill(); }
    rText(`${s.bpm} BPM`, cx, y + h * 0.1, h * 0.05, '#ffffff', 'center', 800);
    const lv = BS_SONGS.indexOf(s) + 1; rText('★'.repeat(lv) + '☆'.repeat(3 - lv), cx, y + h * 0.6, h * 0.05, '#ffe14a', 'center', 900);
    rText(s.tag, cx, y + h * 0.93, h * 0.035, 'rgba(255,255,255,0.75)', 'center', 700);
  },
  drawWall(P){
    const lx = W * 0.17, ly = H * 0.05, lw = W * 0.66, lh = H * 0.52, spec = audioOk() ? BSA.spectrum() : null, fever = this.state === 'play' && this.fever();
    ctx.save(); ctx.beginPath(); ctx.rect(lx, ly, lw, lh); ctx.clip();
    if (fever) { ctx.globalCompositeOperation = 'lighter'; ctx.save(); ctx.translate(W / 2, ly + lh * 0.55); ctx.rotate(sceneT * 0.6); for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); ctx.fillStyle = `rgba(${i % 2 ? P.a : P.b},${0.18 + 0.12 * this.kick})`; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(lw, -lw * 0.12); ctx.lineTo(lw, lw * 0.12); ctx.closePath(); ctx.fill(); } ctx.restore(); ctx.globalCompositeOperation = 'source-over'; }
    // equalizer from the real mix (mirrored), or a beat-driven fake when the sound is off
    const nb = 16, bw = lw / (nb * 2), base = ly + lh;
    for (let i = 0; i < nb; i++) {
      let v = spec ? spec[1 + Math.floor(i * 1.6)] / 255 : (0.25 + 0.6 * this.kick * Math.abs(Math.sin(i * 1.7 + sceneT * 3))) * (this.state === 'play' ? 1 : 0.4);
      v = Math.pow(v, 1.3); const bh = lh * 0.9 * v;
      for (const sd of [-1, 1]) { const x = W / 2 + sd * (i + 0.5) * bw - bw * 0.42; ctx.fillStyle = pGrad(ctx, 0, base - lh * 0.9, 0, base, [[0, `rgba(${P.c},0.95)`], [0.5, `rgba(${P.b},0.85)`], [1, `rgba(${P.a},0.7)`]]); ctx.fillRect(x, base - bh, bw * 0.84, bh); }
    }
    if (this.wallHit > 0) { ctx.fillStyle = `rgba(${this.wallCol},${this.wallHit * 0.35})`; ctx.fillRect(lx, ly, lw, lh); }
    // LED pixel mask
    ctx.drawImage(rLayer('bsmask', W, H, (g, w, h) => { g.fillStyle = 'rgba(0,0,0,0.55)'; const p = h * 0.016; for (let y = ly; y < ly + lh; y += p) g.fillRect(lx, y + p * 0.62, lw, p * 0.38); for (let x = lx; x < lx + lw; x += p) g.fillRect(x + p * 0.62, ly, p * 0.38, lh); }), 0, 0);
    ctx.restore();
  },
  drawLights(P){
    const fever = this.state === 'play' && this.fever(), k = 0.55 + 0.45 * this.kick;
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const x0 = W * (0.12 + i * 0.25), y0 = H * 0.02, a = Math.sin(sceneT * (0.5 + i * 0.13) + i * 1.7) * 0.5, L = H * 0.75, x1 = x0 + Math.sin(a) * L, y1 = y0 + Math.cos(a) * L, sp = H * 0.1, rgb = i % 2 ? P.a : P.b;
      ctx.fillStyle = pGrad(ctx, x0, y0, x1, y1, [[0, `rgba(${rgb},${0.35 * k})`], [1, `rgba(${rgb},0)`]]);
      ctx.beginPath(); ctx.moveTo(x0 - H * 0.01, y0); ctx.lineTo(x1 - Math.cos(a) * sp, y1 + Math.sin(a) * sp); ctx.lineTo(x1 + Math.cos(a) * sp, y1 - Math.sin(a) * sp); ctx.lineTo(x0 + H * 0.01, y0); ctx.closePath(); ctx.fill();
      rStamp(rGlowSpr(rgb), x0, y0 + H * 0.01, H * 0.08, 0.9);
    }
    if (fever) {
      ctx.lineWidth = Math.max(1.5, H * 0.0025);
      for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * 0.22 + Math.sin(sceneT * 1.3 + i) * 0.25, x0 = W / 2, y0 = H * 0.57, L = H * 1.2, rgb = [P.a, P.b, P.c][i % 3]; ctx.strokeStyle = `rgba(${rgb},0.75)`; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + Math.cos(a) * L, y0 + Math.sin(a) * L); ctx.stroke(); }
      rStamp(rGlowSpr(P.c), W / 2, H * 0.57, H * 0.12, 0.8);
    }
    rStamp(rGlowSpr(P.b), W / 2, H * 0.7, H * (0.9 + 0.25 * this.kick), 0.22 + 0.15 * this.kick);   // floor glow under the dancer
    ctx.globalCompositeOperation = 'source-over';
  },
  drawSpeakers(){
    const sp = bsSpeakerSpr(), pump = 1 + this.kick * 0.03;
    for (const x of [W * 0.06, W * 0.94]) { rStamp(sp, x, H * 0.5, H * 0.3 * pump); }
  },
  drawCrowd(P){
    const hy = H, fever = this.state === 'play' && this.fever(), b = this.spb ? (this.visT / this.spb) : sceneT * 1.6, hype = this.hype ?? 0.5;
    for (const c of this.crowdP) {
      const s = H * 0.05 * c.s, bounce = Math.abs(Math.sin((b + c.ph * 0.05) * Math.PI)) * s * (0.15 + hype * 0.35 + (fever ? 0.3 : 0)), x = c.x * W, y = hy - s * 0.1 - bounce;
      const col = `rgb(${8 + c.c * 0.4 | 0},${6 + c.c * 0.3 | 0},${16 + c.c * 0.6 | 0})`;
      const up = c.arm < hype * 0.8 + (fever ? 0.3 : 0);
      ctx.strokeStyle = col; ctx.lineWidth = s * 0.28; ctx.lineCap = 'round';
      if (up) { ctx.beginPath(); ctx.moveTo(x - s * 0.5, y - s * 0.15); ctx.lineTo(x - s * 0.75 + Math.sin(b * Math.PI + c.ph) * s * 0.15, y - s * 1.1); ctx.moveTo(x + s * 0.5, y - s * 0.15); ctx.lineTo(x + s * 0.75 - Math.sin(b * Math.PI + c.ph) * s * 0.15, y - s * 1.1); ctx.stroke(); }
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y + s * 0.5, s * 0.75, s * 0.6, c.lean, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(x, y - s * 0.32, s * 0.42, 0, TAU); ctx.fill();
      if (c.phone && up) { ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('220,230,255'), x - s * 0.75, y - s * 1.15, s * 0.9, 0.7); ctx.globalCompositeOperation = 'source-over'; }
    }
    ctx.fillStyle = pGrad(ctx, 0, H * 0.9, 0, H, [[0, `rgba(${P.a},0)`], [1, `rgba(${P.a},0.12)`]]); ctx.fillRect(0, H * 0.9, W, H * 0.1);
  },
  drawLane(P){
    const y = this.laneY(), lh = H * 0.235, rx = this.ringX(), spb = this.spb || 0.6;
    ctx.fillStyle = 'rgba(10,6,24,0.55)'; ctx.fillRect(0, y - lh / 2, W, lh);
    ctx.fillStyle = pGrad(ctx, 0, y - lh / 2, 0, y + lh / 2, [[0, 'rgba(255,255,255,0.12)'], [0.08, 'rgba(255,255,255,0.03)'], [0.92, 'rgba(255,255,255,0)'], [1, `rgba(${P.a},0.35)`]]); ctx.fillRect(0, y - lh / 2, W, lh);
    // beat lines scrolling in with the music
    if (this.state === 'play') {
      const b0 = Math.ceil(this.visT / spb);
      for (let b = b0; ; b++) { const x = rx + (b * spb - this.visT) / BS_LOOK * (W * 0.98 - rx); if (x > W) break; const bar = b % 4 === 0; ctx.fillStyle = bar ? `rgba(${P.c},0.35)` : 'rgba(255,255,255,0.1)'; ctx.fillRect(x - (bar ? 1.5 : 1), y - lh / 2, bar ? 3 : 2, lh); }
    }
    ctx.fillStyle = `rgba(${P.a},0.7)`; ctx.fillRect(0, y - lh / 2, W, Math.max(2, H * 0.003)); ctx.fillRect(0, y + lh / 2 - Math.max(2, H * 0.003), W, Math.max(2, H * 0.003));
  },
  drawRing(P){
    const x = this.ringX(), y = this.laneY(), next = this.notes.find(n => n.st === 'wait' || n.st === 'hold'), near = next ? clamp(1 - (next.T - this.visT) / (this.spb * 2), 0, 1) : 0, rgb = next ? hexRgb(BS_MOVES[next.id].col) : P.c;
    const R = H * 0.1 * (1 + this.kick * 0.06 + this.ringPulse * 0.12);
    ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr(rgb), x, y, R * 4, 0.25 + near * 0.45 + this.ringPulse * 0.4); ctx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.translate(x, y); ctx.rotate(sceneT * 0.6); rStamp(bsRingSpr(), 0, 0, R * 2); ctx.restore();
    ctx.lineWidth = H * 0.008; ctx.strokeStyle = `rgba(${rgb},${0.5 + near * 0.5})`; ctx.beginPath(); ctx.arc(x, y, R * 0.92, 0, TAU); ctx.stroke();
    if (next && next.T > this.visT) { ctx.lineWidth = H * 0.006; ctx.strokeStyle = `rgba(255,255,255,${near * 0.9})`; ctx.beginPath(); ctx.arc(x, y, R * (0.92 + (1 - near) * 1.2), 0, TAU); ctx.stroke(); }   // closing ring: lands exactly on the beat
  },
  drawCards(){
    const y = this.laneY(), rx = this.ringX(), cw = H * 0.17, s = cw / 1.0, pxb = (W * 0.98 - rx) / BS_LOOK * this.spb;
    for (let i = this.notes.length - 1; i >= 0; i--) {
      const n = this.notes[i], M = BS_MOVES[n.id];
      if (n.T - this.visT > BS_LOOK + 0.3) continue;
      if (n.st === 'done' || (n.st === 'hit' && this.visT - n.jt > 0.25) || (n.st === 'broke' && this.visT > n.T2 + 0.4)) continue;
      let x = this.cardX(n), a = 1, sc = 1, dy = 0, rot = 0;
      // hold tail
      if (n.hold) {
        const x0 = n.st === 'hold' ? rx : x, x1 = rx + (n.T2 - this.visT) / BS_LOOK * (W * 0.98 - rx);
        if (x1 > x0) { const th = H * 0.07, rgb = hexRgb(M.col), live = n.st === 'hold'; ctx.fillStyle = pGrad(ctx, 0, y - th / 2, 0, y + th / 2, [[0, `rgba(${rgb},${live ? 0.95 : 0.6})`], [0.5, `rgba(255,255,255,${live ? 0.6 : 0.3})`], [1, `rgba(${rgb},${live ? 0.95 : 0.6})`]]); roundRect(x0, y - th / 2, x1 - x0, th, th / 2); ctx.fill(); ctx.strokeStyle = n.st === 'broke' ? 'rgba(120,120,140,0.8)' : '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
          for (let b = 1; b <= n.hold; b++) { const bx = rx + (n.T + b * this.spb - this.visT) / BS_LOOK * (W * 0.98 - rx); if (bx > x0 && bx <= x1 + 1) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, y, th * 0.22, 0, TAU); ctx.fill(); } }
          rText('HOLD', (x0 + x1) / 2 + cw * 0.3, y - th * 0.95, H * 0.022, '#ffffff', 'center', 900);
        }
        if (n.st === 'hold' || n.st === 'broke') { x = rx; a = n.st === 'broke' ? 0.4 : 1; sc = 0.9 + 0.05 * Math.sin(sceneT * 20); }
      }
      if (n.st === 'hit') { const k = clamp((this.visT - n.jt) / 0.25, 0, 1); x = rx; sc = 1 + k * 0.6; a = 1 - k; }
      if (n.st === 'miss') { const k = clamp((this.visT - n.jt) / 0.6, 0, 1); dy = k * k * H * 0.3; rot = -k * 0.6; a = 1 - k; if (k >= 1) continue; }
      if (n.st === 'wait' && x < rx) { a = Math.max(0.3, 1 - (rx - x) / (H * 0.2)); }
      const near = n.st === 'wait' ? clamp(1 - Math.abs(n.T - this.visT) / 0.4, 0, 1) : 0;
      if (near > 0) { ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr(hexRgb(M.col)), x, y, cw * 2.4, near * 0.6); ctx.globalCompositeOperation = 'source-over'; }
      ctx.globalAlpha = a;
      if (rot) { ctx.save(); ctx.translate(x, y + dy); ctx.rotate(rot); rStamp(bsCardSpr(n.id), 0, 0, s * sc); ctx.restore(); }
      else rStamp(bsCardSpr(n.id), x, y + dy, s * sc);
      ctx.globalAlpha = 1;
      if (n.dbl) rText('×2', x + cw * 0.42, y - cw * 0.62, H * 0.03, '#ffffff', 'center', 900);
    }
  },
  drawFx(){
    for (const f of this.fx) {
      if (f.d > 0) continue;
      const u = clamp(f.life / f.max, 0, 1), k = 1 - u;
      switch (f.k) {
        case 'conf': { ctx.globalAlpha = Math.min(1, u * 2); const co = Math.cos(f.rot), si = Math.sin(f.rot), hw = f.s / 2, hh = f.s / 4 * Math.cos(f.fl), ax = co * hw, ay = si * hw, bx = -si * hh, by = co * hh; ctx.fillStyle = f.c; ctx.beginPath(); ctx.moveTo(f.x - ax - bx, f.y - ay - by); ctx.lineTo(f.x + ax - bx, f.y + ay - by); ctx.lineTo(f.x + ax + bx, f.y + ay + by); ctx.lineTo(f.x - ax + bx, f.y - ay + by); ctx.fill(); break; }
        case 'flame': ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr(u > 0.6 ? '255,240,180' : u > 0.3 ? '255,150,40' : '200,60,20'), f.x, f.y, f.s * 2.2, u); break;
        case 'spark': ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u; ctx.strokeStyle = '#ffd890'; ctx.lineWidth = Math.max(1.5, H * 0.003); ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - f.vx * 0.03, f.y - f.vy * 0.03); ctx.stroke(); break;
        case 'ring': ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u; ctx.strokeStyle = `rgb(${f.rgb})`; ctx.lineWidth = H * 0.014 * u + 1; ctx.beginPath(); ctx.arc(f.x, f.y, lerp(f.r1, f.r0, u * u), 0, TAU); ctx.stroke(); break;
        case 'flash': ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr(f.rgb), f.x, f.y, f.r, u * 0.8); break;
        case 'star': ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u; rStamp(rStarSpr(), f.x, f.y, f.s); rStamp(rGlowSpr(f.rgb), f.x, f.y, f.s * 1.4, 0.5); break;
        case 'shard': { ctx.globalAlpha = u; const co = Math.cos(f.rot), si = Math.sin(f.rot); ctx.fillStyle = f.c; ctx.beginPath(); ctx.moveTo(f.x + co * f.w, f.y + si * f.w); ctx.lineTo(f.x - si * f.w * 0.6, f.y + co * f.w * 0.6); ctx.lineTo(f.x - co * f.w * 0.8, f.y - si * f.w * 0.8); ctx.fill(); break; }
        case 'note': { if (f.t < 0) break; const t = clamp(f.t / 0.9, 0, 1), e = t * t, x = lerp(f.x, f.tx, e), y = lerp(f.y, f.ty, e) - Math.sin(t * Math.PI) * H * 0.2; ctx.globalAlpha = 1 - t * 0.5; rText('♪', x, y, Math.round(H * 0.05), f.c, 'center', 900); break; }
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
  },
  drawDancer(){
    const bh = H * 0.52, bw = bh / 1.05, box = [W * 0.56 - bw / 2, H * 0.13, bw, bh];
    const next = this.notes.find(n => n.st === 'wait' || n.st === 'hold'), col = next ? BS_MOVES[next.id].col : (this.song ? this.song.col : '#c9a0ff');
    if (motionLive() && I.present) { const jt = this.judgeTxt, hot = jt && jt.t < 0.25 && jt.grade === 'perfect'; drawGhostNeon(box, hot ? '#ffffff' : col, 0.95, hot ? col : '#ffffff'); return; }
    // no tablet: a dancer shows each move on the beat
    const fig = next && next.T - this.visT < this.spb * 1.2 ? BS_MOVES[next.id].fig : { aL:20 + 20 * this.kick, aR:20 + 20 * this.kick, up:this.kick * 0.15 };
    const P = Object.assign({ aL:10, aR:10, kL:0, kR:0, spread:3, up:0, dx:0, lean:0, squat:0, circ:null, clap:0, hips:0 }, fig);
    if (P.clap) { P.aL = P.aR = 165; P.clap = 1; } if (P.up) P.up = 1.2;
    drawCoach(box[0] + bw / 2, box[1] + bh * 0.98, bh * 0.8, P, COACH_STYLE.kids);
  },
  drawHud(P){
    const fk = Math.min(1, W / (H * 1.3));
    // song progress
    if (this.state === 'play' || this.state === 'results') {
      const k = clamp(this.visT / this.endT, 0, 1); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(0, 0, W, H * 0.008);
      let b0 = 0; for (const [name, n] of BS_FORM) { if (name === 'drop') { ctx.fillStyle = `rgba(${P.a},0.45)`; ctx.fillRect(W * b0 * 4 * this.spb / this.endT, 0, W * n * 4 * this.spb / this.endT, H * 0.008); } b0 += n; }
      ctx.fillStyle = `rgb(${P.c})`; ctx.fillRect(0, 0, W * k, H * 0.008);
    }
    // score
    const pw = Math.min(W * 0.24, H * 0.42);
    rGlass(W * 0.02, H * 0.03, pw, H * 0.14, H * 0.025, 'rgba(14,8,34,0.55)');
    rText('SCORE', W * 0.035, H * 0.058, H * 0.02, 'rgba(255,255,255,0.75)', 'left', 800);
    text(String(this.score), W * 0.035, H * 0.1, H * 0.06 * fk, '#ffffff', 'left');
    rText('Best ' + Math.max(this.best, this.score), W * 0.035, H * 0.145, H * 0.022, 'rgba(255,255,255,0.8)', 'left', 700);
    // hype meter
    const hw = Math.min(W * 0.22, H * 0.4), hx = W * 0.98 - hw, hy = H * 0.03;
    rGlass(hx, hy, hw, H * 0.09, H * 0.025, 'rgba(14,8,34,0.55)');
    rText(this.song && !this.song.fail ? 'CROWD HYPE' : 'CROWD HYPE · don\'t let it empty!', hx + H * 0.02, hy + H * 0.025, H * 0.018, 'rgba(255,255,255,0.8)', 'left', 800);
    const bx = hx + H * 0.02, bw = hw - H * 0.04, by = hy + H * 0.045, v = clamp(this.hype ?? 0.5, 0, 1);
    roundRect(bx, by, bw, H * 0.026, H * 0.013); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill();
    roundRect(bx, by, Math.max(H * 0.026, bw * v), H * 0.026, H * 0.013); ctx.fillStyle = v < 0.25 ? `rgb(255,${90 + 60 * Math.sin(sceneT * 14) | 0},90)` : pGrad(ctx, bx, 0, bx + bw, 0, [[0, `rgb(${P.a})`], [1, `rgb(${P.c})`]]); ctx.fill();
    if (v >= 0.99) { ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr(P.c), bx + bw, by + H * 0.013, H * 0.12, 0.5 + 0.3 * Math.sin(sceneT * 10)); ctx.globalCompositeOperation = 'source-over'; }
    // combo
    if (this.combo >= 3) {
      const s = 1 + this.comboPop * 0.4 + this.kick * 0.04, m = this.mult();
      ctx.save(); ctx.translate(W / 2, H * 0.06); ctx.scale(s, s); text(`${this.combo}`, 0, 0, H * 0.06 * fk, m > 1 ? '#ffe14a' : '#ffffff'); ctx.restore();
      rText(m > 1 ? `COMBO  ×${m}` : 'COMBO', W / 2, H * 0.105, H * 0.024, m > 1 ? '#ffd23f' : 'rgba(255,255,255,0.85)', 'center', 900);
    }
    if (this.state === 'play' && this.fever()) { const a = 0.7 + 0.3 * Math.sin(sceneT * 8); ctx.globalAlpha = a; rText('🔥 FEVER ×2 🔥', W / 2, H * 0.14, H * 0.03, '#ff9a3f', 'center', 900); ctx.globalAlpha = 1; }
    // next move callout above the ring
    if (this.state === 'play') {
      const next = this.notes.find(n => n.st === 'wait');
      if (next && next.T - this.visT < this.spb * 3.2) {
        const M = BS_MOVES[next.id], beats = Math.max(0, Math.ceil((next.T - this.visT) / this.spb)), x = W * 0.03, y = H * 0.5;
        rGlass(x - H * 0.015, y - H * 0.075, Math.min(W * 0.36, H * 0.62), H * 0.15, H * 0.03, 'rgba(14,8,34,0.6)');
        rText('NEXT', x, y - H * 0.045, H * 0.022, 'rgba(255,255,255,0.75)', 'left', 900);
        text(M.say, x, y, H * 0.05 * fk, M.col, 'left');
        for (let i = 0; i < 3; i++) { ctx.fillStyle = i < 3 - beats ? M.col : 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.arc(x + H * 0.015 + i * H * 0.035, y + H * 0.045, H * 0.011, 0, TAU); ctx.fill(); }
      }
      // body match meter for the move at the ring (static poses)
      if (next && motionLive() && !BS_MOVES[next.id].event && next.T - this.visT < this.spb * 1.5) { const m = this.meter(next.id), x = this.ringX(), y = this.laneY() + H * 0.13; roundRect(x - H * 0.07, y, H * 0.14, H * 0.012, H * 0.006); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fill(); roundRect(x - H * 0.07, y, Math.max(H * 0.012, H * 0.14 * m), H * 0.012, H * 0.006); ctx.fillStyle = m >= 1 ? '#4fd27a' : BS_MOVES[next.id].col; ctx.fill(); }
    }
    // judgement
    const J = this.judgeTxt;
    if (J && J.t < 0.7) {
      const t = J.t, sc = t < 0.08 ? 0.5 + t / 0.08 * 0.75 : 1.25 - Math.min(0.25, (t - 0.08) * 1.2), x = this.ringX(), y = this.laneY() - H * 0.155;
      const map = { perfect:['PERFECT!', ['#ffffff', '#ffe14a', '#ff9a1a']], great:['GREAT!', ['#ffffff', '#7fe6ff', '#4db8ff']], good:['GOOD', ['#ffffff', '#9be36f']], miss:['MISS', ['#ff8a8a', '#ff3b5c']], hold:['HOLD!', ['#ffffff', '#ff7ad9']], broke:['HOLD LOST', ['#c0c0d0', '#8080a0']] }[J.grade];
      ctx.globalAlpha = clamp((0.7 - t) * 4, 0, 1); ctx.save(); ctx.translate(x + H * 0.02, y); ctx.scale(sc, sc); ctx.rotate(-0.06);
      bbText(map[0], 0, 0, H * 0.06, map[1]); if (J.pts) rText('+' + J.pts, 0, H * 0.05, H * 0.03, '#ffffff', 'center', 900);
      if ((J.grade === 'great' || J.grade === 'good') && J.late !== undefined && Math.abs(J.late) > 0.12) rText(J.late > 0 ? 'late' : 'early', 0, -H * 0.045, H * 0.022, 'rgba(255,255,255,0.8)', 'center', 800);
      ctx.restore(); ctx.globalAlpha = 1;
    }
    // banners and count-in
    for (const f of this.fx) if (f.k === 'banner') {
      const t = f.max - f.life, a = Math.min(1, f.life * 2.5, t * 6), sc = t < 0.15 ? 0.6 + t / 0.15 * 0.5 : 1.1 - Math.min(0.1, (t - 0.15) * 0.3);
      ctx.globalAlpha = a; ctx.save(); ctx.translate(W / 2, H * 0.3); ctx.scale(sc, sc);
      if (f.fire) { ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,120,40'), 0, 0, H * 0.7, 0.5); ctx.globalCompositeOperation = 'source-over'; }
      bbText(f.text, 0, 0, H * 0.085, f.fire ? ['#fffbe0', '#ffd23f', '#ff5a1a'] : ['#ffffff', `rgb(${P.c})`]); rText(f.sub, 0, H * 0.07, H * 0.03, '#ffffff', 'center', 800);
      ctx.restore(); ctx.globalAlpha = 1;
    }
    if (this.state === 'play' && this.spb) {
      const b = this.visT / this.spb, i = Math.floor(b) - 12;
      if (i >= 0 && i < 4) { const p = b - Math.floor(b), sc = 1.4 - p * 0.5; ctx.globalAlpha = 1 - p * 0.7; ctx.save(); ctx.translate(W / 2, H * 0.4); ctx.scale(sc, sc); bbText(['3', '2', '1', 'GO!'][i], 0, 0, H * 0.16, ['#ffffff', `rgb(${P.c})`]); ctx.restore(); ctx.globalAlpha = 1; }
    }
    if (this.state === 'ready') {
      rGlass(W * 0.2, H * 0.24, W * 0.6, H * 0.36, H * 0.04, 'rgba(14,8,34,0.6)');
      bbText(this.song.name, W / 2, H * 0.31, H * 0.065 * fk, ['#ffffff', this.song.col]);
      rText('Stand in the middle of the camera, arms down', W / 2, H * 0.39, H * 0.03, '#ffffff', 'center', 700);
      rText('Do each move as its card reaches the ring — on the beat!', W / 2, H * 0.45, H * 0.026, 'rgba(255,255,255,0.85)', 'center', 700);
      const k = clamp(this.stateT / 3.2, 0, 1); roundRect(W * 0.35, H * 0.52, W * 0.3, H * 0.014, H * 0.007); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fill(); roundRect(W * 0.35, H * 0.52, W * 0.3 * k, H * 0.014, H * 0.007); ctx.fillStyle = this.song.col; ctx.fill();
    }
  },
  drawResults(P){
    const t = this.resT, a = Math.min(1, t * 3);
    ctx.fillStyle = `rgba(4,2,12,${0.6 * a})`; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = a; const cw = Math.min(W * 0.62, H * 1.1), x0 = W / 2 - cw / 2;
    rGlass(x0, H * 0.1, cw, H * 0.74, H * 0.05, 'rgba(18,10,40,0.75)');
    bbText(this.failed ? 'THE CROWD WENT HOME…' : this.fc ? 'FULL COMBO!' : 'STAGE CLEAR!', W / 2, H * 0.18, H * 0.06, this.failed ? ['#ffb0b0', '#ff5a6e'] : ['#ffffff', '#ffe14a', '#ff9a1a']);
    // big grade stamp
    const gs = t < 0.5 ? 0 : t < 0.7 ? 2.2 - (t - 0.5) / 0.2 * 1.2 : 1, gx = x0 + cw * 0.27, gy = H * 0.46;
    if (gs > 0) {
      const gc = { S:['#fff6c0', '#ffd23f', '#ff7ad9'], A:['#ffffff', '#4fd27a'], B:['#ffffff', '#4db8ff'], C:['#ffffff', '#ffb02e'], D:['#ffffff', '#c0c0d0'], F:['#ffb0b0', '#ff3b5c'] }[this.grade];
      ctx.globalCompositeOperation = 'lighter'; ctx.save(); ctx.translate(gx, gy); ctx.rotate(sceneT * 0.5); for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); ctx.fillStyle = `rgba(${hexRgb(gc[1])},0.18)`; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(H * 0.28, -H * 0.03); ctx.lineTo(H * 0.28, H * 0.03); ctx.closePath(); ctx.fill(); } ctx.restore(); ctx.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.translate(gx, gy); ctx.scale(gs, gs); ctx.rotate(-0.08); bbText(this.grade, 0, 0, H * 0.26, gc); ctx.restore();
    }
    const rows = [['PERFECT', this.counts.perfect, '#ffe14a'], ['GREAT', this.counts.great, '#7fe6ff'], ['GOOD', this.counts.good, '#9be36f'], ['MISS', this.counts.miss, '#ff6a7a'], ['MAX COMBO', this.maxCombo, '#ffffff'], ['ACCURACY', Math.round(this.acc * 100) + '%', '#ffffff']];
    rows.forEach(([l, v, c], i) => { const ri = clamp((t - 0.3 - i * 0.12) * 5, 0, 1); if (ri <= 0) return; ctx.globalAlpha = a * ri; const y = H * 0.3 + i * H * 0.065, xl = x0 + cw * 0.52; rText(l, xl, y, H * 0.03, 'rgba(255,255,255,0.8)', 'left', 800); rText(String(v), x0 + cw * 0.93, y, H * 0.036, c, 'right', 900); });
    ctx.globalAlpha = a;
    rText(`Score ${this.score}`, W / 2, H * 0.72, H * 0.045, '#ffffff', 'center', 900);
    rText(`+${this.coinN} coins`, W / 2, H * 0.78, H * 0.032, '#ffd23f', 'center', 900);
    ctx.globalAlpha = 1;
  },
  draw(now){
    const S = this.song || BS_SONGS[1], P = S.pal;
    ctx.save();
    if (this.shake > 0) ctx.translate(rand(-1, 1) * this.shake * H * 0.012, rand(-1, 1) * this.shake * H * 0.012);
    ctx.drawImage(bsStage(S), 0, 0);
    this.drawWall(P);
    this.drawLights(P);
    this.drawSpeakers();
    if (this.state === 'pick') {
      ctx.restore();
      bbText('BEAT STOMP', W / 2, H * 0.12, H * 0.1, ['#ffffff', '#ff7ad9', '#29e3ff']);
      rText('Pick a song · do the moves on the beat', W / 2, H * 0.19, H * 0.03, '#ffffff', 'center', 700);
      this.drawCrowd(P); drawButtons(this.pickButtons); drawCursors(); drawMotionBadge(); return;
    }
    this.drawDancer();
    this.drawLane(P);
    if (this.state === 'play' || this.state === 'results') { this.drawRing(P); this.drawCards(); }
    this.drawFx();
    this.drawCrowd(P);
    ctx.restore();
    if (this.flash > 0) { ctx.fillStyle = `rgba(${this.flashCol},${this.flash * 0.3})`; ctx.fillRect(0, 0, W, H); }
    this.drawHud(P);
    if (this.state === 'results') this.drawResults(P);
    drawMotionBadge();
  },
});
