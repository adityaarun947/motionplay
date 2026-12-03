/* =====================================================================
   FIT ZONE — ART, FX, SOUND & A REAL COACH (v15).
   Workout rules, thresholds, scoring and timing live in 80_fit.js.
   Nothing here changes gameplay; it only changes how it looks, moves and sounds.
   ===================================================================== */

/* Visual tuning. Safe to tweak — none of this touches the workout rules. */
const FITFX = {
  maxFx: 72,          // hard cap on live effects (keeps per-frame cost flat)
  orbN: 7,            // orbs flying into the rep counter on each rep
  sparkN: 8,          // sparks at the counter
  ghostSmooth: 15,    // how fast the player skeleton catches up (higher = snappier)
  ghostSnap: 0.22,    // a jump bigger than this (normalised) is not smoothed
  stageBeat: 126,     // bpm of the ambient stage pulse (visual only)
  stageGlow: 0.55,
  coachGlow: 0.5,
  scanSpeed: 0.16,
};

/* ---------------- spoken coach (silently does nothing if there is no voice) ---------------- */
const Voice = {
  on: true, _last: '',
  say(txt, slow = false){
    try {
      const S = window.speechSynthesis;
      if (!S || !this.on || !txt) return;
      if (txt === this._last && S.speaking) return;
      this._last = txt; S.cancel();
      const u = new SpeechSynthesisUtterance(txt);
      u.rate = slow ? 0.88 : 1.05; u.pitch = slow ? 0.95 : 1.12; u.volume = 0.95; u.lang = 'en-US';
      S.speak(u);
    } catch (e) {}
  },
  stop(){ try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} },
};

/* ---------------- sound: short, layered, warm on TV speakers ---------------- */
const FIT_SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const fSnd = {
  // one counted rep — the pitch climbs so a whole set plays a little melody
  rep(n, target, senior){
    const sc = FIT_SCALE, i = Math.min(sc.length - 1, Math.floor((n - 1) / Math.max(1, target) * sc.length));
    const f = (senior ? 392 : 523) * Math.pow(2, sc[i] / 12);
    if (senior){
      zTone(f, 0.75, 'sine', 0.055, { att:0.008 });
      zTone(f * 2, 0.50, 'sine', 0.016, { att:0.012, delay:0.025 });
      zTone(f * 3.01, 0.32, 'sine', 0.006, { att:0.02 });
    } else {
      zTone(150, 0.12, 'sine', 0.10, { to:70, att:0.002 });                       // soft kick
      zTone(f, 0.13, 'triangle', 0.085, { att:0.002 });
      zTone(f * 1.5, 0.18, 'triangle', 0.05, { att:0.002, delay:0.055 });
      zTone(f * 2, 0.22, 'sine', 0.028, { att:0.004, delay:0.02 });
      zNoiseBurst(0.05, 0.035, 'highpass', 6200, { att:0.001 });
    }
  },
  // every fifth rep in kids mode
  five(){
    [0, 4, 7, 12, 16].forEach((s, i) => zTone(784 * Math.pow(2, s / 12), 0.28, 'triangle', 0.04, { delay:i * 0.05, att:0.003 }));
    zNoiseBurst(0.45, 0.045, 'bandpass', 900, { to:4200, att:0.06 });
    zTone(130, 0.25, 'sine', 0.07, { to:70, att:0.003 });
  },
  // an exercise finished
  done(senior){
    [[523, 0], [659, 0.10], [784, 0.20], [1047, 0.32]].forEach(([f, d]) => {
      zTone(f, 0.8, senior ? 'sine' : 'sawtooth', senior ? 0.05 : 0.024, { delay:d, att:0.02, filt:['lowpass', 2500, 1] });
      zTone(f * 2, 0.5, 'sine', 0.014, { delay:d });
    });
    zTone(110, 0.5, 'sine', 0.07, { to:60, att:0.004 });                            // warm landing
    zNoiseBurst(1.8, senior ? 0.035 : 0.065, 'bandpass', 1300, { q:0.5, att:0.3, delay:0.3 });
  },
  nope(){ zTone(392, 0.22, 'triangle', 0.055, { to:330 }); zTone(330, 0.34, 'triangle', 0.045, { delay:0.18, to:294 }); zNoiseBurst(0.3, 0.02, 'lowpass', 700, { att:0.05 }); },
  go(senior){
    if (senior){ zTone(659, 0.6, 'sine', 0.075, { att:0.01 }); zTone(988, 0.5, 'sine', 0.035, { delay:0.05 }); zNoiseBurst(0.5, 0.02, 'bandpass', 1200, { att:0.15 }); return; }
    zTone(1650, 0.32, 'sine', 0.032, { vib:[28, 9], att:0.012 });
    [523, 784, 1047].forEach(f => zTone(f, 0.4, 'sawtooth', 0.018, { att:0.01, filt:['lowpass', 3000, 1] }));
    zNoiseBurst(0.5, 0.055, 'bandpass', 500, { to:3000, att:0.02 });
  },
  swoosh(){ zNoiseBurst(0.6, 0.055, 'bandpass', 300, { to:2400, q:0.9, att:0.2 }); },
  tick(n){ zTone(n === 1 ? 990 : 660, 0.12, 'triangle', 0.075, { att:0.002 }); zTone(n === 1 ? 1980 : 1320, 0.08, 'sine', 0.022, { att:0.002 }); },
  star(i){ const f = 880 * Math.pow(2, [0, 4, 7, 12, 16][clamp(i, 0, 4)] / 12); zTone(f, 0.5, 'sine', 0.065, { att:0.003 }); zTone(f * 2, 0.3, 'sine', 0.022, { att:0.003 }); zNoiseBurst(0.2, 0.028, 'highpass', 7000, { att:0.01 }); },
  fanfare(){
    [[523, 0], [523, 0.15], [659, 0.30], [784, 0.45], [1047, 0.70]].forEach(([f, d]) => {
      zTone(f, d > 0.6 ? 1.2 : 0.2, 'sawtooth', 0.028, { delay:d, att:0.01, filt:['lowpass', 2600, 1] });
      zTone(f / 2, d > 0.6 ? 1.2 : 0.2, 'triangle', 0.03, { delay:d });
    });
    zTone(70, 1.0, 'sine', 0.12, { to:40, att:0.004 });
    zNoiseBurst(2.6, 0.08, 'bandpass', 1300, { q:0.4, att:0.4, delay:0.6 });
  },
  // small glassy chime when a break begins
  rest(senior){ zTone(senior ? 523 : 659, 0.7, 'sine', 0.035, { att:0.02 }); zTone(senior ? 784 : 988, 0.7, 'sine', 0.02, { delay:0.08, att:0.02 }); zNoiseBurst(0.6, 0.018, 'bandpass', 2200, { att:0.2 }); },
  breathe(){ zNoiseBurst(1.4, 0.022, 'bandpass', 700, { to:1400, q:0.6, att:0.6 }); },
};

/* ---------------- player skeleton: smoothed only inside Fit Zone ---------------- */
const FGS = { sk:null, t:0, reset(){ this.sk = null; this.t = 0; } };
function fGhostSk(){
  if (!I.sk) return null;
  const now = performance.now();
  if (!FGS.sk || FGS.sk.length !== I.sk.length){ FGS.sk = Float32Array.from(I.sk); FGS.t = now; return FGS.sk; }
  const dt = clamp((now - FGS.t) / 1000, 0.004, 0.12); FGS.t = now;
  const k = 1 - Math.exp(-FITFX.ghostSmooth * dt), dst = FGS.sk, src = I.sk;
  for (let i = 0; i < src.length; i += 3){
    const jump = Math.abs(src[i] - dst[i]) + Math.abs(src[i + 1] - dst[i + 1]);
    const kk = jump > FITFX.ghostSnap ? 1 : k;
    dst[i] += (src[i] - dst[i]) * kk;
    dst[i + 1] += (src[i + 1] - dst[i + 1]) * kk;
    dst[i + 2] += (src[i + 2] - dst[i + 2]) * k;
  }
  return dst;
}
// The player as a glowing neon outline. smooth > 0 turns on Fit Zone's softened skeleton,
// torso silhouette and joint lights (Simon Says keeps the original crisp look).
function drawGhostNeon(box, col = '#7ab8ff', a = 1, core = '#ffffff', smooth = 0){
  const sk = smooth ? fGhostSk() : I.sk;
  if (!sk || !motionLive() || !I.present) return;
  const P = i => [box[0] + sk[i * 3] * box[2], box[1] + sk[i * 3 + 1] * box[3]];
  const ok = i => sk[i * 3 + 2] > 0.4, w = Math.max(3, box[3] * 0.032);
  const path = () => { ctx.beginPath(); for (const [p, q] of BONES){ if (!ok(p) || !ok(q)) continue; const [x1, y1] = P(p), [x2, y2] = P(q); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); } };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (!smooth){                                     // Simon Says: untouched original look
    ctx.globalCompositeOperation = 'lighter'; path();
    ctx.strokeStyle = col; ctx.globalAlpha = 0.18 * a; ctx.lineWidth = w * 3.2; ctx.stroke();
    ctx.globalAlpha = 0.45 * a; ctx.lineWidth = w * 1.6; ctx.stroke();
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a;
    ctx.strokeStyle = core; ctx.lineWidth = w * 0.75; path(); ctx.stroke();
    ctx.fillStyle = core;
    for (const i of [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) if (ok(i)) { const [x, y] = P(i); ctx.beginPath(); ctx.arc(x, y, w * 0.6, 0, TAU); ctx.fill(); }
    if (ok(0)){
      const [hx, hy] = P(0);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 * a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(hx, hy, box[3] * 0.085, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a; ctx.fillStyle = core; ctx.beginPath(); ctx.arc(hx, hy, box[3] * 0.055, 0, TAU); ctx.fill();
    }
    ctx.restore(); return;
  }
  if (ok(11) && ok(12) && ok(23) && ok(24)){        // soft body silhouette
    const a1 = P(11), a2 = P(12), a3 = P(24), a4 = P(23);
    ctx.beginPath(); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(a2[0], a2[1]); ctx.lineTo(a3[0], a3[1]); ctx.lineTo(a4[0], a4[1]); ctx.closePath();
    ctx.fillStyle = pGrad(ctx, 0, box[1], 0, box[1] + box[3], [[0, `rgba(255,255,255,${0.09 * a})`], [1, `rgba(120,200,255,${0.14 * a})`]]); ctx.fill();
  }
  ctx.globalCompositeOperation = 'lighter'; path();
  ctx.strokeStyle = col; ctx.globalAlpha = 0.16 * a; ctx.lineWidth = w * 3.4; ctx.stroke();
  ctx.globalAlpha = 0.40 * a; ctx.lineWidth = w * 1.7; ctx.stroke();
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a;
  ctx.strokeStyle = 'rgba(5,9,26,0.55)'; ctx.lineWidth = w * 1.35; path(); ctx.stroke();   // contrast edge
  ctx.strokeStyle = core; ctx.lineWidth = w * 0.7; path(); ctx.stroke();
  ctx.globalCompositeOperation = 'lighter';
  for (const i of [13, 14, 25, 26]){ if (!ok(i)) continue; const [x, y] = P(i); ctx.globalAlpha = 0.55 * a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, w * 0.7, 0, TAU); ctx.fill(); }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a;
  for (const i of [15, 16, 27, 28]){ if (!ok(i)) continue; const [x, y] = P(i); ctx.fillStyle = core; ctx.beginPath(); ctx.arc(x, y, w * 0.62, 0, TAU); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = w * 0.28; ctx.stroke(); }
  if (ok(0)){
    const [hx, hy] = P(0), hr = box[3] * 0.055;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 * a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(hx, hy, hr * 1.65, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a; ctx.fillStyle = core; ctx.beginPath(); ctx.arc(hx, hy, hr, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
/* ---------------- stage backgrounds: neon arena (kids) · sunrise garden (seniors) ---------------- */
function fitBackground(mode, t){
  if (mode === 'kids'){
    ctx.drawImage(cachedLayer('fit3-kids', g => {
      g.fillStyle = pGrad(g, 0, 0, 0, H, [[0, '#0d0526'], [0.42, '#241057'], [0.68, '#3a1a7e'], [1, '#08021a']]);
      g.fillRect(0, 0, W, H);
      // LED wall: a dotted grid that fades towards the floor
      for (let y = H * 0.03; y < H * 0.66; y += H * 0.028){
        const row = Math.round(y / (H * 0.028));
        for (let x = (row % 2) * H * 0.014; x < W; x += H * 0.028){
          g.fillStyle = `rgba(150,120,255,${0.065 * (1 - y / (H * 0.72))})`; g.fillRect(x, y, H * 0.0055, H * 0.0055);
        }
      }
      // tall glowing panels either side of the stage
      for (const [px, c] of [[W * 0.045, '80,220,255'], [W * 0.955, '255,90,220']]){
        g.save(); g.translate(px, H * 0.34); g.fillStyle = pGrad(g, 0, -H * 0.28, 0, H * 0.28, [[0, `rgba(${c},0)`], [0.5, `rgba(${c},0.22)`], [1, `rgba(${c},0)`]]);
        g.fillRect(-H * 0.03, -H * 0.3, H * 0.06, H * 0.6); g.restore();
      }
      const fy = H * 0.7;
      g.fillStyle = pGrad(g, 0, fy, 0, H, [[0, '#2a0f5e'], [1, '#09031c']]); g.fillRect(0, fy, W, H - fy);
      g.strokeStyle = 'rgba(255,90,220,0.30)'; g.lineWidth = 2;
      for (let i = -14; i <= 14; i++){ g.beginPath(); g.moveTo(W / 2 + i * W * 0.018, fy); g.lineTo(W / 2 + i * W * 0.17, H); g.stroke(); }
      for (let k = 0; k < 10; k++){ const y = fy + (H - fy) * Math.pow(k / 10, 1.7); g.strokeStyle = `rgba(80,220,255,${0.10 + k * 0.035})`; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.fillStyle = pGrad(g, 0, fy - H * 0.012, 0, fy + H * 0.022, [[0, 'rgba(255,120,240,0)'], [0.5, 'rgba(255,120,240,0.75)'], [1, 'rgba(255,120,240,0)']]); g.fillRect(0, fy - H * 0.012, W, H * 0.034);
      g.fillStyle = pRad(g, W / 2, H, H * 0.1, W / 2, H, H * 0.85, [[0, 'rgba(255,120,240,0.20)'], [1, 'rgba(255,120,240,0)']]); g.fillRect(0, 0, W, H);
      g.fillStyle = pRad(g, W / 2, H * 0.48, H * 0.42, W / 2, H * 0.48, Math.hypot(W, H) * 0.62, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.52)']]); g.fillRect(0, 0, W, H);
    }), 0, 0);
    // sweeping stage spotlights
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++){
      const x0 = W * (0.15 + k * 0.35), an = Math.sin(t * (0.4 + k * 0.13) + k * 2) * 0.45, L = H * 1.2, sp = 0.13, col = ['255,90,220', '80,220,255', '255,220,90'][k];
      ctx.save(); ctx.translate(x0, -H * 0.05); ctx.rotate(an);
      ctx.fillStyle = pGrad(ctx, 0, 0, 0, L, [[0, `rgba(${col},${0.22 * FITFX.stageGlow})`], [1, `rgba(${col},0)`]]);
      ctx.beginPath(); ctx.moveTo(-W * 0.006, 0); ctx.lineTo(W * 0.006, 0); ctx.lineTo(Math.tan(sp) * L, L); ctx.lineTo(-Math.tan(sp) * L, L); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    // floating bokeh, pulsing with the beat
    const beat = Math.pow(1 - ((t * FITFX.stageBeat / 60) % 1), 3);
    for (let i = 0; i < 10; i++){
      const x = ((i * 0.173 + t * 0.01 * (1 + i % 3)) % 1.1 - 0.05) * W, y = H * (0.9 - ((i * 0.31 + t * 0.02 * (1 + i % 2)) % 1) * 0.85);
      rStamp(rGlowSpr(['255,90,220', '80,220,255', '255,220,90', '140,255,160'][i % 4]), x, y, H * (0.05 + 0.028 * (i % 3)) * (1 + beat * 0.25), 0.5);
    }
    ctx.fillStyle = `rgba(255,120,240,${0.10 * beat})`; ctx.fillRect(0, H * 0.7, W, H * 0.3);
    ctx.globalCompositeOperation = 'source-over';
  } else {
    ctx.drawImage(cachedLayer('fit3-senior', g => {
      g.fillStyle = pGrad(g, 0, 0, 0, H * 0.72, [[0, '#2f6f8f'], [0.4, '#7fb0b8'], [0.78, '#f2cfa0'], [1, '#ffd9a8']]); g.fillRect(0, 0, W, H);
      const sx = W * 0.76, sy = H * 0.46;
      g.fillStyle = pRad(g, sx, sy, 0, sx, sy, H * 0.72, [[0, 'rgba(255,248,215,0.85)'], [0.18, 'rgba(255,225,165,0.4)'], [1, 'rgba(255,220,160,0)']]); g.fillRect(0, 0, W, H);
      g.fillStyle = '#fff8e2'; g.beginPath(); g.arc(sx, sy, H * 0.07, 0, TAU); g.fill();
      for (const [y0, amp, c0, c1, ph] of [[0.60, 0.05, '#7fa79a', '#5f8a7f', 0.5], [0.68, 0.06, '#5f9a7f', '#3f7a62', 2.2], [0.78, 0.05, '#4a8a5f', '#2f6a48', 4.0]]){
        g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += W / 60) g.lineTo(x, H * y0 - Math.sin(x / W * 5 + ph) * H * amp - Math.sin(x / W * 13 + ph) * H * amp * 0.3); g.lineTo(W, H); g.closePath();
        g.fillStyle = pGrad(g, 0, H * (y0 - amp), 0, H, [[0, c0], [1, c1]]); g.fill();
      }
      const R = mulberry32(5);
      for (let k = 0; k < 22; k++){
        const x = R() * W, y = H * (0.61 + R() * 0.09), r = H * (0.006 + R() * 0.008);
        g.fillStyle = '#3a2a1a'; g.fillRect(x - r * 0.15, y - r * 0.6, r * 0.3, r * 0.8);
        rBlob(g, x, y - r * 1.2, r, '#9fd08a', '#4f8a52', '#2a5a36');
        g.fillStyle = ['#ffd0e0', '#fff1c0', '#e8c8ff'][k % 3]; g.beginPath(); g.arc(x, y - r * 1.2, r * 0.26, 0, TAU); g.fill();
      }
      g.fillStyle = pRad(g, W / 2, H * 0.5, H * 0.45, W / 2, H * 0.5, Math.hypot(W, H) * 0.6, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(20,30,40,0.35)']]); g.fillRect(0, 0, W, H);
    }), 0, 0);
    for (let k = 0; k < 4; k++){ const cl = rCloud('day', k % 3), x = ((k * 0.3 + t * 0.006) % 1.4 - 0.2) * W, y = H * (0.08 + k * 0.07); ctx.globalAlpha = 0.55; ctx.drawImage(cl, x, y, cl.width * 1.1, cl.height * 1.1); }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 8; i++){
      const x = ((i * 0.173 + t * 0.012 * (1 + i % 3)) % 1.1 - 0.05) * W, y = H * (0.15 + ((i * 0.29 + t * 0.008) % 1) * 0.7) + Math.sin(t + i) * H * 0.02;
      ctx.fillStyle = ['#ffd0e0', '#fff1c0', '#d8f0c8'][i % 3]; ctx.globalAlpha = 0.55;
      ctx.beginPath(); ctx.ellipse(x, y, H * 0.008, H * 0.004, t + i, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

/* =====================================================================
   THE COACH — an articulated little figure with two-bone arms and legs.
   Replaces the old rigid-stick version; only Fit Zone calls this.
   ===================================================================== */
function fitPose(demo, t, senior){
  const per = ({ jacks:1.2, knees:0.9, jump:1.5, shuffle:1.6, squat:2.0, reach:2.2, clap:1.4, lean:2.6, circles:3.0, armsout:2.6, march:1.8, balance:3, bounce:1.0, hipspose:2.0, punch:0.8, diagonal:2.4 }[demo] || 1.6) * (senior ? 1.55 : 1);
  const p = (t / per) % 1, e = ease(p), s = Math.sin(TAU * p), cyc = (1 - Math.cos(TAU * p)) / 2;
  const P = { demo, aL:6, aR:6, kL:0, kR:0, spread:3, up:0, dx:0, lean:0, squat:0, circ:null, clap:0, hips:0, punch:0, punchM:0 };
  switch (demo){
    case 'jacks': P.aL = P.aR = 6 + 154 * cyc; P.spread = 3 + 20 * cyc; P.up = 0.22 * cyc + 0.10 * Math.max(0, Math.sin(TAU * 2 * p)); break;
    case 'knees': P.kL = Math.max(0, s); P.kR = Math.max(0, -s); P.aL = 58 + 26 * s; P.aR = 58 - 26 * s; P.up = 0.10 * Math.abs(s); P.spread = 4; break;
    case 'march': P.kL = Math.max(0, s) * 0.62; P.kR = Math.max(0, -s) * 0.62; P.aL = 22 + 14 * s; P.aR = 22 - 14 * s; P.up = 0.05 * Math.abs(s); break;
    case 'jump': {
      const q = p;
      if (q < 0.32){ const u = q / 0.32; P.squat = ease(u) * 0.95; P.aL = P.aR = 18 + 32 * ease(u); P.spread = 4 + 2 * ease(u); }
      else if (q < 0.74){ const u = (q - 0.32) / 0.42; P.up = Math.sin(u * Math.PI) * 1.55; P.squat = Math.max(0, 0.95 - u * 1.5); P.aL = P.aR = 50 + 125 * Math.sin(u * Math.PI); P.spread = 6 + 8 * Math.sin(u * Math.PI); }
      else { const u = (q - 0.74) / 0.26; P.squat = Math.sin(u * Math.PI) * 0.4; P.aL = P.aR = 50 - 32 * ease(u); }
      break;
    }
    case 'bounce': P.up = Math.abs(Math.sin(TAU * p)) * 0.16; P.squat = 0.10 * Math.abs(Math.sin(TAU * p)); P.aL = P.aR = 14; P.spread = 4; break;
    case 'shuffle': P.dx = s * 2.6; P.spread = 8; P.aL = P.aR = 26 + 12 * s; P.kL = Math.max(0, s) * 0.35; P.kR = Math.max(0, -s) * 0.35; P.lean = s * 7; break;
    case 'squat': P.squat = cyc; P.aL = P.aR = 20 + 78 * cyc; P.spread = 3 + 8 * cyc; break;
    case 'reach': P.aL = P.aR = 6 + 168 * cyc; P.up = 0.10 * cyc; break;
    case 'armsout': P.aL = P.aR = 6 + 86 * cyc; break;
    case 'clap': P.clap = (1 - Math.cos(TAU * p)) / 2; P.up = 0.06 * P.clap; break;
    case 'lean': P.lean = s * 15; P.aL = P.aR = 164; P.dx = -s * 0.45; P.spread = 5; P.up = Math.abs(s) * 0.05; break;
    case 'circles': P.circ = p; P.aL = P.aR = 90; P.spread = 4; break;
    case 'balance': P.kR = 0.7; P.aL = P.aR = 58; P.dx = Math.sin(t * 1.2) * 0.25; P.up = 0.06; break;
    case 'hipspose': P.hips = cyc; P.aL = P.aR = 6 + 30 * (1 - cyc); break;
    case 'punch': { const d = Math.sin(TAU * p), side = d >= 0 ? 1 : -1, m = Math.pow(Math.abs(d), 0.55); P.punch = side; P.punchM = m; P.dx = side * 0.18 * m; P.lean = -side * 4 * m; P.aL = side < 0 ? 14 + 82 * m : 14; P.aR = side > 0 ? 14 + 82 * m : 14; break; }
    case 'diagonal': { const d = Math.sin(TAU * p); P.aL = 14 + 142 * Math.max(0, d); P.aR = 14 + 142 * Math.max(0, -d); P.lean = d * 5; P.dx = d * 0.25; break; }
  }
  return P;
}

function fitCoach(cx, fy, h, P, sty, glow = 0){
  const u = h / 10, t = sceneT;
  const lift = (P.up || 0) * u * 1.15, groundY = fy - lift;
  const hipY = groundY - 4.5 * u * (1 - 0.30 * (P.squat || 0));
  const hipX = cx + (P.dx || 0) * u;
  const tr = (P.lean || 0) * Math.PI / 180, ct = Math.cos(tr), st = Math.sin(tr);
  const rot = (x, y) => [hipX + x * ct - y * st, hipY + x * st + y * ct];
  const stance = 0.78 + Math.sin((P.spread || 3) * Math.PI / 180) * 3.0;
  const bone = (x1, y1, x2, y2, w, col, hl = true) => {
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = 'rgba(8,8,26,0.50)'; ctx.lineWidth = w + u * 0.26; ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
    if (hl){ ctx.beginPath(); ctx.moveTo(x1 - w * 0.14, y1 - w * 0.10); ctx.lineTo(x2 - w * 0.14, y2 - w * 0.10); ctx.strokeStyle = 'rgba(255,255,255,0.20)'; ctx.lineWidth = w * 0.30; ctx.stroke(); }
  };
  ctx.save();
  // warm rim light behind the coach
  if (glow > 0){
    ctx.globalCompositeOperation = 'lighter';
    rStamp(rGlowSpr(sty.rim || '255,225,160'), cx, hipY - u * 1.8, h * 0.62, 0.16 * glow);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }
  // floor shadow (shrinks as the coach jumps)
  const sh = clamp(1 - lift / (u * 2.4), 0.3, 1);
  ctx.fillStyle = `rgba(4,6,20,${0.28 * sh})`;
  ctx.beginPath(); ctx.ellipse(cx + (P.dx || 0) * u * 0.5, fy + u * 0.08, u * 2.35 * sh, u * 0.42 * sh, 0, 0, TAU); ctx.fill();
  // ---- legs ----
  for (const sd of [-1, 1]){
    const k = sd < 0 ? (P.kL || 0) : (P.kR || 0);
    const hip = [hipX + sd * 0.62 * u, hipY + 0.15 * u];
    const footBase = hipX + sd * stance * u;
    let foot = [footBase, groundY], knee;
    if (k > 0.02){
      const kx = hipX + sd * (0.72 + 0.30 * k) * u, ky = hipY - (1.45 * k - 0.15) * u;
      knee = [lerp(hip[0], kx, k), lerp(hip[1] + 1.55 * u, ky, k)];
      foot = [lerp(footBase, kx + sd * 0.18 * u, k), lerp(groundY, ky + 2.05 * u, k)];
    } else if ((P.squat || 0) > 0.02){
      const q = P.squat;
      knee = [hipX + sd * (0.82 + 0.55 * q) * u, hipY + (0.25 + 0.55 * q) * u];
    } else {
      knee = [hip[0] + sd * 0.05 * u, (hip[1] + groundY) / 2 + 0.12 * u];
    }
    bone(hip[0], hip[1], knee[0], knee[1], u * 1.06, sty.pants);
    bone(knee[0], knee[1], foot[0], foot[1], u * 0.94, sty.pants);
    ctx.fillStyle = sty.shoe;
    ctx.beginPath(); ctx.ellipse(foot[0] + sd * 0.22 * u, foot[1] - u * 0.06, u * 0.82, u * 0.38, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(8,8,26,0.45)'; ctx.lineWidth = u * 0.13; ctx.stroke();
    if (sty.band){ ctx.fillStyle = sty.band; ctx.fillRect(foot[0] + sd * 0.22 * u - u * 0.46, foot[1] - u * 0.10, u * 0.92, u * 0.13); }
  }
  // ---- torso (tapered, shaded) ----
  const shL = rot(-1.32 * u, -2.92 * u), shR = rot(1.32 * u, -2.92 * u);
  const wL = rot(-0.92 * u, -1.35 * u), wR = rot(0.92 * u, -1.35 * u);
  const hpL = rot(-0.62 * u, 0.18 * u), hpR = rot(0.62 * u, 0.18 * u);
  ctx.beginPath();
  ctx.moveTo(shL[0], shL[1]); ctx.lineTo(shR[0], shR[1]);
  ctx.quadraticCurveTo(wR[0] + u * 0.08, wR[1], hpR[0], hpR[1]);
  ctx.lineTo(hpL[0], hpL[1]);
  ctx.quadraticCurveTo(wL[0] - u * 0.08, wL[1], shL[0], shL[1]);
  ctx.closePath();
  ctx.fillStyle = sty.shirt; ctx.fill();
  ctx.fillStyle = pGrad(ctx, 0, shL[1], 0, hpL[1], [[0, 'rgba(255,255,255,0.20)'], [0.45, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.26)']]); ctx.fill();
  ctx.strokeStyle = 'rgba(8,8,26,0.45)'; ctx.lineWidth = u * 0.20; ctx.stroke();
  // waist band
  bone(hpL[0], hpL[1], hpR[0], hpR[1], u * 0.62, sty.pants, false);
  // ---- arms ----
  const hands = [];
  for (const sd of [-1, 1]){
    const shoulder = rot(sd * 1.30 * u, -2.86 * u);
    let hx, hy, elbowLocal = null;
    if (P.demo === 'clap'){
      hx = sd * 2.0 * u * (1 - P.clap); hy = -2.86 * u - (2.15 + 0.55 * P.clap) * u;
    } else if ((P.hips || 0) > 0.001){
      const a = (sd < 0 ? P.aL : P.aR) * Math.PI / 180;
      const dx = sd * Math.sin(a) * 2.9 * u, dy = -2.86 * u + Math.cos(a) * 2.9 * u;
      hx = lerp(dx, sd * 1.02 * u, P.hips); hy = lerp(dy, -0.30 * u, P.hips);
      elbowLocal = [lerp((sd * 1.30 * u + dx) * 0.5, sd * 2.45 * u, P.hips), lerp((-2.86 * u + dy) * 0.5, -1.30 * u, P.hips)];
    } else if (P.demo === 'punch' && sd === P.punch){
      hx = sd * 3.0 * u; hy = -2.55 * u;
    } else if (P.demo === 'punch'){
      hx = sd * 0.55 * u; hy = 0.05 * u;
    } else if (P.circ != null){
      const ph = P.circ * TAU * (sd < 0 ? -1 : 1);
      hx = sd * 2.05 * u + Math.cos(ph) * 1.45 * u; hy = -2.86 * u + Math.sin(ph) * 1.85 * u + 0.55 * u;
    } else {
      const a = (sd < 0 ? P.aL : P.aR) * Math.PI / 180;
      hx = sd * Math.sin(a) * 2.9 * u; hy = -2.86 * u + Math.cos(a) * 2.9 * u;
    }
    const hand = rot(hx, hy), elbow = elbowLocal ? rot(elbowLocal[0], elbowLocal[1]) : ik(shoulder[0], shoulder[1], hand[0], hand[1], 1.55 * u, 1.45 * u, sd);
    bone(shoulder[0], shoulder[1], elbow[0], elbow[1], u * 0.86, sty.shirt);
    bone(elbow[0], elbow[1], hand[0], hand[1], u * 0.78, sty.shirt);
    ctx.fillStyle = sty.skin; ctx.beginPath(); ctx.arc(hand[0], hand[1], u * 0.62, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(8,8,26,0.35)'; ctx.lineWidth = u * 0.12; ctx.stroke();
    hands.push([hand[0], hand[1]]);
  }
  // ---- neck + head ----
  const neck = rot(0, -3.12 * u), head = rot(0.05 * u, -4.28 * u), hr = 1.08 * u;
  bone(neck[0], neck[1], head[0], head[1] + hr * 0.5, u * 0.78, sty.skin, false);
  ctx.beginPath(); ctx.arc(head[0], head[1], hr, 0, TAU);
  ctx.strokeStyle = 'rgba(8,8,26,0.45)'; ctx.lineWidth = u * 0.24; ctx.stroke();
  ctx.fillStyle = sty.skin; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.arc(head[0] - hr * 0.32, head[1] - hr * 0.30, hr * 0.44, 0, TAU); ctx.fill();
  // hair
  ctx.fillStyle = sty.hair; ctx.beginPath(); ctx.arc(head[0], head[1] - hr * 0.07, hr * 1.02, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  // eyes (with a slow blink) and a smile
  const blink = Math.sin(t * 1.7 + 0.6) > 0.985 ? 0.12 : 1, gaze = clamp((P.dx || 0) * 0.05, -0.05, 0.05) * hr;
  ctx.fillStyle = '#2a1b12';
  ctx.beginPath(); ctx.ellipse(head[0] - hr * 0.36 + gaze, head[1] + hr * 0.06, hr * 0.10, hr * 0.14 * blink, 0, 0, TAU);
  ctx.ellipse(head[0] + hr * 0.36 + gaze, head[1] + hr * 0.06, hr * 0.10, hr * 0.14 * blink, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#2a1b12'; ctx.lineWidth = Math.max(2, hr * 0.09); ctx.beginPath(); ctx.arc(head[0], head[1] + hr * 0.20, hr * 0.34, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.fillStyle = 'rgba(255,110,110,0.30)'; ctx.beginPath(); ctx.arc(head[0] - hr * 0.58, head[1] + hr * 0.34, hr * 0.16, 0, TAU); ctx.arc(head[0] + hr * 0.58, head[1] + hr * 0.34, hr * 0.16, 0, TAU); ctx.fill();
  if (sty.band){ ctx.fillStyle = sty.band; ctx.fillRect(head[0] - hr * 1.02, head[1] - hr * 0.44, hr * 2.04, hr * 0.19); }
  // a little sparkle when the clap really meets
  if (P.demo === 'clap' && P.clap > 0.88){
    const mx = (hands[0][0] + hands[1][0]) / 2, my = (hands[0][1] + hands[1][1]) / 2;
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#ffe98a';
    for (let i = 0; i < 6; i++){ const a = i / 6 * TAU; ctx.beginPath(); ctx.arc(mx + Math.cos(a) * u * 1.0, my + Math.sin(a) * u * 1.0, u * 0.16, 0, TAU); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
  return hands;
}
/* ---------------- workout scene ---------------- */
Object.assign(scenes.fit, {
  capFx(){ if (this.fx.length > FITFX.maxFx) this.fx.splice(0, this.fx.length - FITFX.maxFx); },
  repFx(){
    const box = this.bodyBox(), x0 = box[0] + box[2] * 0.5, y0 = box[1] + box[3] * 0.34;
    const cx = W * 0.835, cy = H * 0.4;
    const cols = this.senior ? ['#9be3d0', '#fff1c0', '#ffffff'] : ['#ffd23f', '#5be3a8', '#ff6b9a', '#7ab8ff', '#ff9a3f'];
    for (let k = 0; k < FITFX.orbN; k++){
      const life = 0.42 + k * 0.035;
      this.fx.push({ k:'orb', x0:x0 + rand(-0.16, 0.16) * box[2], y0:y0 + rand(-0.18, 0.18) * box[3], x1:cx + rand(-0.2, 0.2) * H * 0.1, y1:cy + rand(-0.2, 0.2) * H * 0.1, life, max:life, c:pick(cols), arc:rand(-0.18, 0.18) * H });
    }
    for (let k = 0; k < FITFX.sparkN; k++){
      const a = rand(0, TAU), sp = H * rand(0.35, 1.0), life = rand(0.3, 0.6);
      this.fx.push({ k:'spark', x:cx + Math.cos(a) * H * 0.14, y:cy + Math.sin(a) * H * 0.14, vx:Math.cos(a) * sp, vy:Math.sin(a) * sp - H * 0.18, life, max:life, c:this.senior ? '155,227,208' : '255,210,80' });
    }
    this.fx.push({ k:'ring', x:cx, y:cy, r0:H * 0.15, r1:H * 0.28, life:0.42, max:0.42, c:this.senior ? '155,227,208' : '255,210,80' });
    this.fx.push({ k:'plus', x:x0 + rand(-0.1, 0.1) * box[2], y:box[1] + box[3] * 0.18, life:0.85, max:0.85 });
    this.capFx();
  },
  doneFx(){
    for (let k = 0; k < 5; k++) this.fx.push({ k:'ring', x:W / 2, y:H * 0.4, r0:H * 0.05, r1:H * (0.5 + k * 0.15), life:0.6 + k * 0.1, max:0.6 + k * 0.1, c:'255,230,140' });
    for (let k = 0; k < 22; k++){ const a = rand(0, TAU), sp = H * rand(0.5, 1.4), life = rand(0.5, 1.0); this.fx.push({ k:'spark', x:W / 2, y:H * 0.4, vx:Math.cos(a) * sp, vy:Math.sin(a) * sp, life, max:life, c:'255,236,150' }); }
    this.capFx();
  },
  stepFitFx(dt){
    if (!this.fx.length) return;
    for (const f of this.fx){
      f.life -= dt;
      if (f.k === 'spark'){ f.x += f.vx * dt; f.y += f.vy * dt; f.vy += H * 0.9 * dt; f.vx *= 0.985; }
    }
    this.fx = this.fx.filter(f => f.life > 0);
  },
  drawFitFx(){
    for (const f of this.fx){
      const u = clamp(f.life / f.max, 0, 1), k = 1 - u;
      if (f.k === 'orb'){
        const e = k * k * (3 - 2 * k), x = lerp(f.x0, f.x1, e), y = lerp(f.y0, f.y1, e) - Math.sin(k * Math.PI) * (H * 0.10 + f.arc);
        ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,255,255'), x, y, H * 0.055, 0.55 * u);
        ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(x, y, H * 0.0085, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
      } else if (f.k === 'ring'){
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = u; ctx.strokeStyle = `rgba(${f.c},1)`; ctx.lineWidth = H * 0.012 * u;
        ctx.beginPath(); ctx.arc(f.x, f.y, lerp(f.r1, f.r0, u), 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      } else if (f.k === 'plus'){
        ctx.globalAlpha = Math.min(1, u * 2); rText('+1', f.x, f.y - k * H * 0.08, H * 0.06 * (1 + Math.max(0, 0.2 - k) * 2), '#ffe14a', 'center', 900); ctx.globalAlpha = 1;
      } else if (f.k === 'spark'){
        ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${f.c},${u})`; ctx.lineWidth = Math.max(1.5, H * 0.005 * u);
        ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - f.vx * 0.02, f.y - f.vy * 0.02); ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
      }
    }
  },
  drawPlayer(box, alpha = 0.95){
    const col = this.senior ? '#9be3d0' : '#7ab8ff', rgb = this.senior ? '155,227,208' : '122,184,255';
    const beat = Math.pow(1 - ((sceneT * this.bpm / 60) % 1), 3), r = H * 0.025;
    rGlass(box[0], box[1], box[2], box[3], r, 'rgba(8,12,40,0.38)');
    ctx.save(); roundRect(box[0], box[1], box[2], box[3], r); ctx.clip();
    // floor glow + soft vignette
    ctx.fillStyle = pRad(ctx, box[0] + box[2] / 2, box[1] + box[3] * 0.86, 0, box[0] + box[2] / 2, box[1] + box[3] * 0.86, box[2] * 0.62, [[0, `rgba(${rgb},${0.16 + 0.06 * beat})`], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(box[0], box[1], box[2], box[3]);
    ctx.fillStyle = pGrad(ctx, 0, box[1], 0, box[1] + box[3], [[0, 'rgba(255,255,255,0)'], [1, `rgba(${rgb},0.12)`]]); ctx.fillRect(box[0], box[1], box[2], box[3]);
    // faint measuring grid
    ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 1;
    for (let x = box[0]; x < box[0] + box[2]; x += box[2] / 8){ ctx.beginPath(); ctx.moveTo(x, box[1]); ctx.lineTo(x, box[1] + box[3]); ctx.stroke(); }
    for (let y = box[1] + box[3] / 4; y < box[1] + box[3]; y += box[3] / 4){ ctx.beginPath(); ctx.moveTo(box[0], y); ctx.lineTo(box[0] + box[2], y); ctx.stroke(); }
    // the player, softened and glowing
    drawGhostNeon(box, this.joy > 0.3 ? '#ffe14a' : col, alpha, '#ffffff', 1);
    // slow scanline
    const sy = box[1] + ((sceneT * FITFX.scanSpeed) % 1) * box[3];
    ctx.fillStyle = pGrad(ctx, 0, sy - box[3] * 0.04, 0, sy + box[3] * 0.04, [[0, 'rgba(255,255,255,0)'], [0.5, `rgba(255,255,255,${0.06 + 0.04 * beat})`], [1, 'rgba(255,255,255,0)']]);
    ctx.fillRect(box[0], sy - box[3] * 0.04, box[2], box[3] * 0.08);
    ctx.restore();
    // glowing frame + corner brackets
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = this.joy > 0.3 ? `rgba(255,225,74,${0.75 * this.joy})` : `rgba(${rgb},${0.24 + 0.26 * beat})`;
    ctx.lineWidth = H * 0.006; roundRect(box[0], box[1], box[2], box[3], r); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = `rgba(${rgb},0.85)`; ctx.lineWidth = Math.max(2, H * 0.005); ctx.lineCap = 'round';
    const cl = Math.min(box[2], box[3]) * 0.09;
    for (const [bx, by, sx, sy2] of [[box[0], box[1], 1, 1], [box[0] + box[2], box[1], -1, 1], [box[0], box[1] + box[3], 1, -1], [box[0] + box[2], box[1] + box[3], -1, -1]]){
      ctx.beginPath(); ctx.moveTo(bx + sx * cl, by); ctx.lineTo(bx, by); ctx.lineTo(bx, by + sy2 * cl); ctx.stroke();
    }
    if (!(motionLive() && I.present)) text(motionLive() ? 'I can’t see you' : 'Keyboard mode: press R to count a rep', box[0] + box[2] / 2, box[1] + box[3] / 2, H * 0.03, '#ffc24a', 'center', 700);
  },
  panel(x, y, w, h, a = 0.35){ rGlass(x, y, w, h, H * 0.025, `rgba(8,12,40,${a + 0.05})`); },
  scrim(a = 0.34){ ctx.fillStyle = pGrad(ctx, 0, 0, 0, H * 0.34, [[0, `rgba(4,6,20,${a})`], [1, 'rgba(4,6,20,0)']]); ctx.fillRect(0, 0, W, H * 0.34); },
  drawCoachPanel(x, y, w, h, ex, label){
    this.panel(x, y, w, h, 0.30);
    ctx.save(); roundRect(x, y, w, h, H * 0.025); ctx.clip();
    // soft stage light behind the coach
    const cx = x + w / 2, gy = y + h * 0.9;
    ctx.fillStyle = pRad(ctx, cx, gy - h * 0.35, 0, cx, gy - h * 0.35, h * 0.55, [[0, this.senior ? 'rgba(255,240,200,0.22)' : 'rgba(255,120,240,0.18)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.ellipse(cx, gy, w * 0.36, h * 0.035, 0, 0, TAU); ctx.fill();
    const P = fitPose(ex.demo, sceneT, this.senior);
    fitCoach(cx, gy, Math.min(h * 0.72, w * 1.15), P, this.sty, FITFX.coachGlow);
    // scanline sweep for a "live demo" feel
    const sy = y + ((sceneT * FITFX.scanSpeed * 0.7) % 1) * h;
    ctx.fillStyle = pGrad(ctx, 0, sy - h * 0.03, 0, sy + h * 0.03, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,0.07)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(x, sy - h * 0.03, w, h * 0.06);
    ctx.restore();
    text(label, x + w / 2, y + h * 0.065, H * 0.026 * this.fs, '#d6defc', 'center', 700);
  },
  drawWork(now){
    const ex = this.cur, fs = this.fs, cheer = this.state === 'cheer', t = sceneT, senior = this.senior;
    const col = senior ? '#9be3d0' : '#ffb36b';
    // heading band
    ctx.fillStyle = 'rgba(4,6,20,0.26)'; ctx.fillRect(0, 0, W, H * 0.175);
    ctx.fillStyle = pGrad(ctx, 0, H * 0.162, 0, H * 0.175, [[0, 'rgba(255,255,255,0.10)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(0, H * 0.162, W, H * 0.013);
    text(ex.name, W / 2, H * 0.062, H * 0.064 * fs, pGrad(ctx, 0, H * 0.02, 0, H * 0.095, [[0, '#ffffff'], [1, col]]));
    this.wrap(ex.tip, W * 0.5 - W * 0.29, H * 0.118, W * 0.58, H * 0.026 * fs, '#d6defc');
    if (!cheer){
      const k = clamp(this.workT / ex.cap, 0, 1), bw = W * 0.4, bx = W * 0.3, by = H * 0.152, bh = H * 0.009;
      roundRect(bx, by, bw, bh, bh / 2); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill();
      roundRect(bx, by, Math.max(bh, bw * (1 - k)), bh, bh / 2); ctx.fillStyle = k > 0.8 ? '#ff9a6b' : senior ? '#9be3d0' : '#7ab8ff'; ctx.fill();
    }
    this.drawCoachPanel(W * 0.03, H * 0.18, W * 0.22, H * 0.68, ex, 'Follow me!');
    const box = this.bodyBox(); this.drawPlayer(box);
    // beat halo around the player
    const beat = (t * this.bpm / 60) % 1;
    ctx.globalAlpha = 0.10 * (1 - beat); ctx.strokeStyle = '#fff'; ctx.lineWidth = H * 0.01;
    ctx.beginPath(); ctx.arc(box[0] + box[2] / 2, box[1] + box[3] / 2, box[2] * (0.5 + beat * 0.12), 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
    // rep gauge
    const cx = W * 0.835, cy = H * 0.4, rr = H * 0.14 * (1 + this.ringPulse * 0.08), prog = clamp(this.reps / ex.target, 0, 1);
    const gc = prog >= 1 ? '#4fd27a' : col;
    ctx.fillStyle = pRad(ctx, cx - rr * 0.3, cy - rr * 0.4, rr * 0.1, cx, cy, rr * 1.18, [[0, 'rgba(72,86,150,0.75)'], [1, 'rgba(6,8,26,0.88)']]);
    ctx.beginPath(); ctx.arc(cx, cy, rr * 1.18, 0, TAU); ctx.fill();
    const ticks = Math.min(40, Math.max(8, ex.target));
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = Math.max(1, H * 0.0025);
    for (let i = 0; i < ticks; i++){ const a = -Math.PI / 2 + i / ticks * TAU; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * rr * 1.07, cy + Math.sin(a) * rr * 1.07); ctx.lineTo(cx + Math.cos(a) * rr * 1.14, cy + Math.sin(a) * rr * 1.14); ctx.stroke(); }
    ctx.lineWidth = H * 0.03; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.stroke();
    if (prog > 0){
      const a2 = -Math.PI / 2 + TAU * prog;
      ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = gc; ctx.globalAlpha = 0.32; ctx.lineWidth = H * 0.055; ctx.beginPath(); ctx.arc(cx, cy, rr, -Math.PI / 2, a2); ctx.stroke(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = gc; ctx.lineWidth = H * 0.03; ctx.beginPath(); ctx.arc(cx, cy, rr, -Math.PI / 2, a2); ctx.stroke();
      rStamp(rGlowSpr('255,255,255'), cx + Math.cos(a2) * rr, cy + Math.sin(a2) * rr, H * 0.09, 0.85);
    }
    const shown = ex.time ? Math.floor(this.reps) : this.reps;
    text(String(shown), cx, cy - rr * 0.03, H * 0.135 * (1 + this.ringPulse * 0.12), pGrad(ctx, 0, cy - rr * 0.55, 0, cy + rr * 0.42, [[0, '#ffffff'], [1, gc]]));
    rText(ex.time ? `of ${ex.target} seconds` : `of ${ex.target}`, cx, cy + rr * 0.63, H * 0.03 * fs, '#d6defc', 'center', 700);
    // small progress pips
    const pipN = Math.min(12, ex.target);
    for (let i = 0; i < pipN; i++){
      const on = this.reps / ex.target >= (i + 1) / pipN;
      ctx.beginPath(); ctx.arc(cx - (pipN - 1) * H * 0.014 + i * H * 0.028, cy + rr * 1.42, H * 0.006, 0, TAU);
      ctx.fillStyle = on ? gc : 'rgba(255,255,255,0.22)'; ctx.fill();
    }
    drawMascot(cx, H * 0.72, H * 0.075 * fs, this.mode, sceneT, this.joy);
    this.drawFitFx();
    if (cheer) this.drawCheer();
  },
  drawCheer(){
    const ex = this.cur, ok = this.results.length > 0 && this.results[this.results.length - 1].done, t = this.stateT;
    ctx.fillStyle = 'rgba(6,8,30,0.62)'; ctx.fillRect(0, 0, W, H);
    if (ok){
      ctx.save(); ctx.translate(W / 2, H * 0.45); ctx.rotate(t * 0.4); ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 14; k++){ ctx.rotate(TAU / 14); ctx.fillStyle = pGrad(ctx, 0, 0, H * 0.72, 0, [[0, 'rgba(255,220,120,0.22)'], [1, 'rgba(255,220,120,0)']]); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(H * 0.72, -H * 0.065); ctx.lineTo(H * 0.72, H * 0.065); ctx.closePath(); ctx.fill(); }
      ctx.restore(); ctx.globalCompositeOperation = 'source-over';
    }
    const sc = 0.85 + 0.15 * Math.min(1, t * 5) + (t < 0.2 ? (0.2 - t) * 2 : 0);
    text(ok ? (this.senior ? 'Well done!' : 'AWESOME!') : 'Good try!', W / 2, H * 0.26, H * 0.12 * sc, pGrad(ctx, 0, H * 0.2, 0, H * 0.34, ok ? [[0, '#ffffff'], [1, '#4fd27a']] : [[0, '#ffffff'], [1, '#ffd98a']]));
    rText(ex.name, W / 2, H * 0.37, H * 0.04, '#d6defc', 'center', 700);
    rText(`${this.reps} ${ex.time ? 'seconds' : 'reps'}`, W / 2, H * 0.43, H * 0.028, '#aab6e8', 'center', 600);
    for (let i = 0; i < 3; i++){
      const on = i < this.stars, k = clamp((t - 0.5 - i * 0.25) * 4, 0, 1), sc2 = on ? (k < 1 ? 0.3 + 1.1 * k : 1.1 - 0.1 * Math.min(1, (t - 0.5 - i * 0.25 - 0.25) * 6)) : 1;
      const x = W / 2 + (i - 1) * H * 0.19, y = H * 0.56;
      if (on && k > 0.05){ ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,210,80'), x, y, H * 0.35 * sc2, 0.6); ctx.globalCompositeOperation = 'source-over'; }
      drawStar(x, y, H * 0.08 * sc2 * (on ? k : 1), '#ffd23f', on ? (k > 0.05 ? 1 : 0) : 0);
      if (on && k > 0.05){ ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(x - H * 0.02, y - H * 0.03, H * 0.02 * sc2, H * 0.01 * sc2, -0.6, 0, TAU); ctx.fill(); }
    }
  },
  drawSessionBar(){
    const n = this.list.length, bw = W * 0.5, x0 = W / 2 - bw / 2, y = H * 0.93, seg = bw / n;
    for (let i = 0; i < n; i++){
      const r = this.results[i], cur = i === this.idx && this.state !== 'cal', x = x0 + i * seg + 3, w = seg - 6, h = H * 0.02;
      roundRect(x, y, w, h, h / 2); ctx.fillStyle = r ? pGrad(ctx, 0, y, 0, y + h, r.done ? [[0, '#8dffb0'], [1, '#1f9a55']] : [[0, '#ffe08a'], [1, '#c98a00']]) : cur ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.18)'; ctx.fill();
      if (cur && this.state === 'work'){ const k = clamp(this.reps / this.cur.target, 0, 1); roundRect(x, y, Math.max(h, w * k), h, h / 2); ctx.fillStyle = this.senior ? '#9be3d0' : '#ffb36b'; ctx.fill(); }
      if (cur){ ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; roundRect(x, y, w, h, h / 2); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
    }
    const total = this.results.reduce((s, r) => s + r.stars, 0);
    rGlass(W * 0.97 - H * 0.19, H * 0.022, H * 0.19, H * 0.068, H * 0.034);
    drawStar(W * 0.97 - H * 0.145, H * 0.056, H * 0.026, '#ffd23f');
    rText(String(total), W * 0.97 - H * 0.105, H * 0.057, H * 0.04, '#ffe14a', 'left', 900);
  },
  drawCheck(){
    const fs = this.fs, senior = this.senior;
    this.scrim(this.senior ? 0.34 : 0.28);
    text(senior ? 'Seniors Workout' : 'Kids Workout', W / 2, H * 0.08, H * 0.07 * fs, senior ? '#9be3d0' : '#ffb36b');
    text('Let’s check the camera can see all of you', W / 2, H * 0.145, H * 0.032 * fs, '#d6defc', 'center', 600);
    const box = this.bodyBox(); box[0] = W * 0.08; box[2] = Math.min(W * 0.3, H * 0.55); box[3] = box[2] * 1.15;
    this.drawPlayer(box);
    // camera framing corners
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = Math.max(2, H * 0.0045); ctx.lineCap = 'round';
    const cl = box[2] * 0.1;
    for (const [bx, by, sx, sy2] of [[box[0] - H * 0.012, box[1] - H * 0.012, 1, 1], [box[0] + box[2] + H * 0.012, box[1] - H * 0.012, -1, 1], [box[0] - H * 0.012, box[1] + box[3] + H * 0.012, 1, -1], [box[0] + box[2] + H * 0.012, box[1] + box[3] + H * 0.012, -1, -1]]){
      ctx.beginPath(); ctx.moveTo(bx + sx * cl, by); ctx.lineTo(bx, by); ctx.lineTo(bx, by + sy2 * cl); ctx.stroke();
    }
    const sk = I.sk, vis = (...ids) => !!(sk && motionLive() && ids.every(i => sk[i * 3 + 2] > 0.5 && sk[i * 3] > 0.01 && sk[i * 3] < 0.99 && sk[i * 3 + 1] > 0.01 && sk[i * 3 + 1] < 0.99));
    const items = [['Head', vis(0)], ['Shoulders and arms', vis(11, 12, 13, 14)], ['Hips', vis(23, 24)], ['Knees', vis(25, 26)], ['Feet', vis(27, 28)]];
    this.allSeen = items.every(i => i[1]); this.upperSeen = items.slice(0, 3).every(i => i[1]);
    const lx = W * 0.46, y0 = H * 0.245;
    this.panel(lx - W * 0.02, y0 - H * 0.05, W * 0.5, H * 0.46, 0.3);
    items.forEach(([n, ok], i) => {
      const yy = y0 + i * H * 0.072;
      ctx.beginPath(); ctx.arc(lx + H * 0.03, yy, H * 0.026, 0, TAU); ctx.fillStyle = ok ? 'rgba(79,210,122,0.22)' : 'rgba(255,194,74,0.16)'; ctx.fill();
      text(ok ? '✓' : '○', lx + H * 0.03, yy, H * 0.042 * fs, ok ? '#4fd27a' : '#ffc24a', 'center');
      text(n, lx + H * 0.09, yy, H * 0.04 * fs, '#fff', 'left', 700);
    });
    const msg = !motionLive() ? 'No tablet connected — you can still try it with the keyboard (R = count a rep).'
      : this.allSeen ? 'Perfect — all of you is in view!' : this.upperSeen ? 'Step back a little so your knees and feet fit — or just start: I’ll use arm moves only.' : 'Step back until your head, shoulders and hips are in view.';
    this.wrap(msg, lx, y0 + items.length * H * 0.072 + H * 0.005, W * 0.44, H * 0.026 * fs, this.allSeen ? '#9be3a8' : '#ffd98a');
    if (senior) this.wrap('Please stand near a sturdy chair or wall. Go at your own pace and stop if you feel unwell.', W * 0.08, H * 0.735, W * 0.84, H * 0.03 * fs, '#fff1c9');
    else this.wrap('Clear some space around you — you’ll be moving a lot!', W * 0.08, H * 0.735, W * 0.84, H * 0.03, '#fff1c9');
    this.buttons[0].label = this.allSeen || !motionLive() ? 'Start workout' : 'Start anyway';
    drawMascot(W * 0.91, H * 0.1, H * 0.06 * fs, this.mode, sceneT, 0.3);
  },
  drawCal(){
    const k = Math.min(1, this.stateT / 3.6), cx = W / 2, cy = H * 0.6, rr = H * 0.13;
    this.scrim(this.senior ? 0.3 : 0.24);
    text('Stand tall and relax', W / 2, H * 0.28, H * 0.07 * this.fs);
    text('Hold still for a moment so I can learn your body', W / 2, H * 0.38, H * 0.034 * this.fs, '#d6defc', 'center', 600);
    ctx.fillStyle = pRad(ctx, cx, cy, 0, cx, cy, rr * 2.4, [[0, this.senior ? 'rgba(155,227,208,0.18)' : 'rgba(255,180,100,0.18)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H);
    ctx.lineWidth = H * 0.025; ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.4; ctx.lineWidth = H * 0.05; ctx.strokeStyle = '#4fd27a'; ctx.beginPath(); ctx.arc(cx, cy, rr, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.lineWidth = H * 0.025; ctx.strokeStyle = '#4fd27a'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, rr, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();
    for (let i = 0; i < 3; i++){ const a = -Math.PI / 2 + TAU * k * (i + 1) / 3; ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, H * 0.007, 0, TAU); ctx.fill(); }
    drawMascot(cx, cy, H * 0.075, this.mode, sceneT, 0.2);
    const br = 0.5 + 0.5 * Math.sin(sceneT * 1.8);
    rText(k >= 1 ? 'Ready!' : 'Learning your shape…', cx, cy + rr * 1.55, H * 0.038 * (1 + br * 0.04), k >= 1 ? '#9be3a8' : '#ffe9a0', 'center', 700);
  },
  drawRest(){
    const ex = this.list[this.idx], left = Math.max(0, this.restLen - this.stateT), fs = this.fs, first = this.idx === 0, senior = this.senior;
    this.scrim(this.senior ? 0.34 : 0.28);
    text(first ? 'Get ready!' : senior ? 'Rest and breathe' : 'Quick break!', W / 2, H * 0.085, H * 0.07 * fs, senior ? '#9be3d0' : '#ffd98a');
    rText(first ? 'First move coming up' : `Move ${this.idx + 1} of ${this.list.length}`, W / 2, H * 0.148, H * 0.028 * fs, '#aab6e8', 'center', 600);
    const cw = Math.min(W * 0.3, H * 0.62); this.drawCoachPanel(W * 0.08, H * 0.17, cw, H * 0.68, ex, 'Next up');
    const rx = W * 0.08 + cw + W * 0.05;
    this.panel(rx - W * 0.02, H * 0.21, W * 0.45, H * 0.58, 0.28);
    text(ex.name, rx, H * 0.28, H * 0.065 * fs, '#fff', 'left');
    this.wrap(ex.tip, rx, H * 0.36, W * 0.33, H * 0.036 * fs, '#d6defc');
    text(ex.time ? `Goal: ${ex.target} seconds` : `Goal: ${ex.target} ${ex.id === 'jacks' ? 'jumping jacks' : 'reps'}`, rx, H * 0.54, H * 0.04 * fs, '#ffe14a', 'left');
    if (ex.legs || (!this.legsOK && /knee|march/.test(ex.kind))) text(this.legsOK ? '' : 'Arms-only mode: I’ll count your movement', rx, H * 0.60, H * 0.026, '#ffd98a', 'left', 600);
    if (ex.id === 'balance') text('Hold on to a sturdy chair or wall!', rx, H * 0.60, H * 0.03 * fs, '#fff1c9', 'left', 700);
    text(FIT_TIPS[this.mode][this.tipI], rx, H * 0.69, H * 0.03 * fs, '#9be3d0', 'left', 600);
    // countdown dial
    const cx = W * 0.87, cy = H * 0.5, rr = H * 0.1, k = this.restLen ? this.stateT / this.restLen : 0;
    const urgent = left < 3.2, accent = urgent ? '#ff9a6b' : '#ffe14a';
    ctx.fillStyle = pRad(ctx, cx, cy, 0, cx, cy, rr * 1.9, [[0, urgent ? 'rgba(255,120,80,0.25)' : 'rgba(255,225,120,0.20)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(cx - rr * 2, cy - rr * 2, rr * 4, rr * 4);
    ctx.fillStyle = 'rgba(8,10,30,0.62)'; ctx.beginPath(); ctx.arc(cx, cy, rr * 1.12, 0, TAU); ctx.fill();
    ctx.lineWidth = H * 0.02; ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; ctx.lineWidth = H * 0.045; ctx.strokeStyle = accent; ctx.beginPath(); ctx.arc(cx, cy, rr, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.lineWidth = H * 0.02; ctx.strokeStyle = accent; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, rr, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();
    text(String(Math.ceil(left)), cx, cy, H * 0.11 * (urgent && left < 1 ? 1.08 : 1), urgent ? '#ffd7c2' : '#fff');
    if (left < 3.2) rText(left < 0.6 ? 'GO!' : 'Get set…', cx, cy + rr * 1.55, H * 0.04, '#ffb36b', 'center', 800);
    drawMascot(cx, cy - rr * 1.9, H * 0.07, this.mode, sceneT, 0.3);
  },
});

/* Fit-only wrappers: keep smoothing fresh, step effects, and a gentle break chime. */
(function(){
  const baseUpdate = scenes.fit.update;
  scenes.fit.update = function(dt){ if (this.fx) this.stepFitFx(dt); baseUpdate.call(this, dt); };
  const baseEnter = scenes.fit.enter;
  scenes.fit.enter = function(d){ FGS.reset(); baseEnter.call(this, d); };
  const baseExit = scenes.fit.exit;
  scenes.fit.exit = function(){ Voice.stop(); FGS.reset(); baseExit.call(this); };
  const baseRest = scenes.fit.startRest;
  scenes.fit.startRest = function(){ baseRest.call(this); fSnd.rest(this.senior); if (this.restLen > 7) fSnd.breathe(); };
})();
/* =====================================================================
   WORKOUT PICKER — same choices, brighter stage
   ===================================================================== */
scenes.fithub.enter = function(){
  this.len = +store.get('mp-fitlen', 1); this.focus = 0; this.mode = null;
  const card = i => () => { const w = Math.min(W * 0.3, H * 0.62), h = H * 0.5, gap = W * 0.04; return [W / 2 - w - gap / 2 + i * (w + gap), H * 0.18, w, h]; };
  const icon = mode => (x, y, w, h) => { const P = fitPose(mode === 'kids' ? 'jacks' : 'reach', sceneT, mode === 'senior'); fitCoach(x + w / 2, y + h * 0.62, h * 0.56, P, COACH_STYLE[mode], 0.65); };
  const chip = i => () => { const w = Math.min(W * 0.19, H * 0.36), gap = W * 0.015; return [W / 2 - (w * 3 + gap * 2) / 2 + i * (w + gap), H * 0.765, w, H * 0.11]; };
  const setLen = i => () => { this.len = i; store.set('mp-fitlen', String(i)); };
  this.buttons = [
    HoverButton('Kids', 'Energetic · jumping · running', card(0), () => go('fit', { mode:'kids', len:this.len }), '#ff7a2f', { draw:icon('kids'), best:'fitkids' }),
    HoverButton('Seniors', 'Gentle · standing · no jumping', card(1), () => go('fit', { mode:'senior', len:this.len }), '#4aa3a0', { draw:icon('senior'), best:'fitsenior' }),
    HoverButton('Quick', '4 moves · ~3 min', chip(0), setLen(0), '#8f9bd6'),
    HoverButton('Normal', '6 moves · ~6 min', chip(1), setLen(1), '#8f9bd6'),
    HoverButton('Long', '8 moves · ~10 min', chip(2), setLen(2), '#8f9bd6'),
    HoverButton('Back', '', () => [W * 0.03, H * 0.88, Math.min(W * 0.14, H * 0.3), H * 0.08], () => go('menu'), '#5b8cff'),
  ];
  this.buttons.forEach(b => { if (b.label === 'Back') b.small = true; });
};
scenes.fithub.draw = function(){
  fitBackground('kids', sceneT);
  ctx.fillStyle = pGrad(ctx, 0, 0, 0, H * 0.22, [[0, 'rgba(4,6,20,0.55)'], [1, 'rgba(4,6,20,0)']]); ctx.fillRect(0, 0, W, H * 0.22);
  text('Fit Zone', W / 2, H * 0.09, H * 0.085);
  text('Pick your workout — the TV will coach you through it', W / 2, H * 0.155, H * 0.032, '#d6defc', 'center', 600);
  drawButtons(this.buttons);
  text('How long?', W / 2, H * 0.735, H * 0.028, '#d6defc', 'center', 700);
  text('Stand about 2–3 metres from the tablet so your whole body fits in view', W / 2, H * 0.935, H * 0.027, '#c9d2ff', 'center', 600);
};

/* =====================================================================
   RESULTS — a proper little medal ceremony
   ===================================================================== */
scenes.fitdone.draw = function(){
  const d = this.d, pct = d.stars / Math.max(1, d.maxStars), t = sceneT;
  fitBackground(d.mode, t);
  ctx.fillStyle = 'rgba(4,6,20,0.28)'; ctx.fillRect(0, 0, W, H);
  if (pct >= 0.5){
    ctx.save(); ctx.translate(W / 2, H * 0.23); ctx.rotate(t * 0.18); ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 20; k++){ ctx.rotate(TAU / 20); ctx.fillStyle = pGrad(ctx, 0, 0, H * 0.55, 0, [[0, 'rgba(255,225,130,0.14)'], [1, 'rgba(255,225,130,0)']]); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(H * 0.55, -H * 0.05); ctx.lineTo(H * 0.55, H * 0.05); ctx.closePath(); ctx.fill(); }
    ctx.restore(); ctx.globalCompositeOperation = 'source-over';
  }
  text(pct >= 0.85 ? 'Champion!' : pct >= 0.5 ? 'Great workout!' : 'Nice effort!', W / 2, H * 0.095, H * 0.09, '#ffe14a');
  for (let i = 0; i < 3; i++){
    const on = pct >= (i + 1) / 3 - 0.18, k = clamp((t - 0.3 - i * 0.3) * 4, 0, 1), x = W / 2 + (i - 1) * H * 0.15, y = H * 0.23;
    if (on && k > 0.05){ ctx.globalCompositeOperation = 'lighter'; rStamp(rGlowSpr('255,210,80'), x, y, H * 0.3, 0.55); ctx.globalCompositeOperation = 'source-over'; }
    drawStar(x, y, H * 0.065 * (on ? 0.3 + 0.7 * k : 1), '#ffd23f', on && k > 0.05 ? 1 : 0);
  }
  const chipW = Math.min(W * 0.2, H * 0.42), gap = W * 0.02;
  const stats = [[`${d.stars}/${d.maxStars}`, 'stars'], [String(d.reps), 'reps'], [String(this.best), 'best score']];
  stats.forEach(([v, l], i) => {
    const x = W / 2 - (chipW * 3 + gap * 2) / 2 + i * (chipW + gap);
    rGlass(x, H * 0.305, chipW, H * 0.088, H * 0.022, 'rgba(8,12,40,0.45)');
    text(v, x + chipW / 2, H * 0.342, H * 0.04, '#fff');
    rText(l, x + chipW / 2, H * 0.375, H * 0.022, '#aab6e8', 'center', 700);
  });
  rText(this.newBest ? '★ New personal best!' : `Best score: ${this.best}`, W / 2, H * 0.435, H * 0.03, this.newBest ? '#7dffb0' : '#c9d2ff', 'center', 800);
  const cols = d.results.length > 4 ? 2 : 1, rowH = H * 0.062, startY = H * 0.49;
  d.results.forEach((r, i) => {
    const col = cols === 2 ? i % 2 : 0, row = cols === 2 ? Math.floor(i / 2) : i;
    const w = cols === 2 ? W * 0.42 : W * 0.56, x = W / 2 + (cols === 2 ? (col ? 1 : -1) * W * 0.22 : 0) - w / 2, y = startY + row * rowH;
    rGlass(x, y - rowH * 0.44, w, rowH * 0.86, rowH * 0.3, 'rgba(8,12,40,0.38)');
    text(r.ex.name, x + W * 0.015, y, H * 0.026, r.done ? '#fff' : '#ffd98a', 'left', 700);
    for (let s = 0; s < 3; s++) drawStar(x + w - H * 0.042 - s * H * 0.04, y, H * 0.016, '#ffd23f', s < r.stars ? 1 : 0);
  });
  drawParts(this.parts);
  drawButtons(this.buttons);
  drawMascot(W * 0.1, H * 0.26, H * 0.08, d.mode, t, 1); drawMascot(W * 0.9, H * 0.26, H * 0.08, d.mode, t + 1, 1);
};


