/* =====================================================================
   POSE RECOGNITION (v14) — one tolerant, scored test per pose, shared by Simon Says (and the Fit Zone thresholds).
   Each test returns a list of "margins": > 0 means that condition is met, -1 means clearly not met.
   poseScore() turns them into { ok, s } where s (0..1) says how close you are — the TV shows it as a match meter.
   Everything is measured in torso lengths (shoulder-to-hip), so it works for kids and adults at any distance.

   v14 changes: loosened hipsAng/hipsOut thresholds substantially so "hands on hips" detects reliably;
   added reach, touchdown, lunge, punch, diagonal arm poses, and cross-arms pose.
   ===================================================================== */
const POSECFG = {
  // hipsAng: required elbow bend — higher = more straight arm required; v14: lowered from 0.9→0.72 so a 90° bent elbow passes
  // hipsOut: how far elbow must extend past wrist (in torso lengths) — v14: lowered from 0.05→0.02 (nearly anything works)
  kids:   { up:-0.32, downOK:0.0, out:0.75, outY:0.6, clapNear:0.5, clapY:-0.1, knee:0.2, kneeOther:0.14, lean:0.13, squat:0.18, squatK:0.13, hipsAng:0.72, hipsOut:0.02 },
  senior: { up:-0.22, downOK:0.05, out:0.65, outY:0.65, clapNear:0.6, clapY:0.0, knee:0.13, kneeOther:0.1, lean:0.1, squat:0.14, squatK:0.09, hipsAng:0.74, hipsOut:0.01 },
};
// the measurements, with fallbacks for an older tracker.html that doesn't send the v13 extras
function poseF(ex){
  const f = exF(ex), n = ex.length;
  f.elL = n > 15 ? ex[15] : f.wlx * 0.6; f.elR = n > 16 ? ex[16] : f.wrx * 0.6; f.spin = n > 17 ? ex[17] : 1;
  f.v2 = n > 26;
  f.elLy = f.v2 ? ex[22] : f.wly * 0.5; f.elRy = f.v2 ? ex[23] : f.wry * 0.5;
  f.angL = f.v2 ? ex[24] : null; f.angR = f.v2 ? ex[25] : null; f.shHalf = f.v2 ? ex[26] : 0.36;
  f.squatK = n > 27 && f.legs > 0.5 ? ex[27] : null;   // leg-fold squat depth (null: legs not seen / old tracker)
  return f;
}
const pGt = (v, thr, tol) => (v - thr) / tol, pLt = (v, thr, tol) => (thr - v) / tol;

// hands on hips, one side (side -1 = your left): wrist at waist height, elbow bent and pointing out past the wrist
// v14: much more tolerant — wrist height window is wider (0.25→1.8 torso), elbow-out check is minimal
function hipsSide(f, C, side){
  const L = side < 0, wx = L ? -f.wlx : f.wrx, wy = L ? f.wly : f.wry, ex = L ? -f.elL : f.elR, ang = L ? f.angL : f.angR;
  // wrist must be somewhere between chest and hip (fairly wide band), not sticking way out to the side
  const m = [pGt(wy, 0.25, 0.3), pLt(wy, 1.8, 0.35), pLt(wx, f.shHalf + 0.8, 0.3), pGt(ex - wx, C.hipsOut, 0.15)];
  // elbow bent OR sticking out — OR just the wrist being near the hip is enough without ang data
  if (ang != null) {
    // ang 0=straight arm, 1=fully folded; we want some bend (ang > hipsAng means less bent, so we check ang < hipsAng for bent)
    // v14: use very generous tolerance (0.25) and treat nearly any outward elbow as hips
    m.push(Math.max(pLt(ang, C.hipsAng, 0.25), pGt(ex - wx, 0.08, 0.15)));
  }
  return m;
}

const POSES = {
  lArm:    (f, C) => [pLt(f.wly, C.up, 0.3), pGt(f.wry, C.downOK, 0.3)],
  rArm:    (f, C) => [pLt(f.wry, C.up, 0.3), pGt(f.wly, C.downOK, 0.3)],
  both:    (f, C) => [pLt(f.wly, C.up, 0.3), pLt(f.wry, C.up, 0.3)],
  out:     (f, C) => [pGt(-f.wlx, C.out, 0.3), pGt(f.wrx, C.out, 0.3), pLt(Math.abs(f.wly), C.outY, 0.3), pLt(Math.abs(f.wry), C.outY, 0.3)],
  clap:    (f, C) => [pLt(Math.abs(f.wlx - f.wrx), C.clapNear, 0.35), pLt(Math.max(f.wly, f.wry), C.clapY, 0.3)],
  hips:    (f, C) => hipsSide(f, C, -1).concat(hipsSide(f, C, 1)),
  kneeL:   (f, C) => [pGt(f.kuL, C.knee, 0.15), pLt(f.kuR, Math.max(C.kneeOther, f.kuL * 0.5), 0.12)],
  kneeR:   (f, C) => [pGt(f.kuR, C.knee, 0.15), pLt(f.kuL, Math.max(C.kneeOther, f.kuR * 0.5), 0.12)],
  leanL:   (f, C) => [pLt(f.lean, -C.lean, 0.1)],
  leanR:   (f, C) => [pGt(f.lean, C.lean, 0.1)],
  squat:   (f, C, rel) => [f.squatK != null ? pGt(f.squatK, C.squatK, 0.08) : pGt(rel, C.squat, 0.12)],
  // --- new poses v14 ---
  // Touchdown: both arms straight UP close together overhead
  touchdown:(f, C) => [pLt(f.wly, C.up, 0.3), pLt(f.wry, C.up, 0.3), pLt(Math.abs(f.wlx - f.wrx), 0.55, 0.3)],
  // Reach left: left arm stretches far out to the left side, right arm stays low
  reachL:  (f, C) => [pGt(-f.wlx, C.out + 0.1, 0.25), pLt(Math.abs(f.wly), C.outY + 0.1, 0.3), pGt(f.wry, 0.1, 0.25)],
  // Reach right: right arm stretches far out to right side, left arm stays low
  reachR:  (f, C) => [pGt(f.wrx, C.out + 0.1, 0.25), pLt(Math.abs(f.wry), C.outY + 0.1, 0.3), pGt(f.wly, 0.1, 0.25)],
  // Cross arms: wrists cross in front of chest (both arms come toward the center, wrists close together vertically)
  cross:   (f, C) => [pLt(Math.abs(f.wlx - f.wrx), 0.35, 0.25), pGt(f.wly, 0.1, 0.25), pGt(f.wry, 0.1, 0.25), pLt(f.wly, 1.0, 0.3), pLt(f.wry, 1.0, 0.3)],
  // Diagonal left-up: left arm goes up-left, right arm goes down-right
  diagL:   (f, C) => [pLt(f.wly, C.up, 0.3), pGt(-f.wlx, C.out * 0.7, 0.3), pGt(f.wry, 0.4, 0.3), pGt(f.wrx, C.out * 0.5, 0.3)],
  // Diagonal right-up: right arm goes up-right, left arm goes down-left
  diagR:   (f, C) => [pLt(f.wry, C.up, 0.3), pGt(f.wrx, C.out * 0.7, 0.3), pGt(f.wly, 0.4, 0.3), pGt(-f.wlx, C.out * 0.5, 0.3)],
};

function poseScore(id, f, C, rel = 0){
  const P = POSES[id]; if (!P || !f) return { ok:false, s:0 };
  return marginScore(P(f, C, rel));
}
// all margins must be met to pass; the meter blends the weakest part with the average so half a pose shows half progress
function marginScore(ms){
  let mn = Infinity, sum = 0; for (const m of ms) { mn = Math.min(mn, m); sum += clamp(1 + m, 0, 1); }
  const ok = mn >= 0; return { ok, s:ok ? 1 : Math.min(0.95, 0.35 * clamp(1 + mn, 0, 1) + 0.65 * sum / ms.length) };
}
// a standing baseline for "how high are your shoulders" that follows you if you settle into a new spot
function poseBase(st, drop, dt){
  if (Math.abs(drop - st.base) < 0.1) { st.base += (drop - st.base) * Math.min(1, dt * 0.6); st.off = 0; }
  else if ((st.off = (st.off || 0) + dt) > 1.8) { st.base = drop; st.off = 0; }   // been somewhere else for a while: re-centre
  return drop - st.base;
}
