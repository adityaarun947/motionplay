/* =====================================================================
   SIMON SAYS MOVES — Simon (the star) and a coach show a sequence of moves; you copy it from memory.
   Each round adds one more move. Each move has its own note, so every sequence is a little melody.
   Tuning: moves are checked with the same body measurements as Fit Zone (I.ex) and must be held briefly.
   A failed attempt gets one free retry; the second failure costs a heart. 3 hearts.
   Modes: Classic · Kids (adds Wave and Spin) · Seniors (standing moves only, more time).
   ===================================================================== */
const SIM_NOTES = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 1976, 2093, 2349];   // C-major pentatonic, so any order sounds nice
const SIM_N = { aL:8, aR:8, kL:0, kR:0, spread:3, up:0, dx:0, lean:0, squat:0, circ:null, clap:0, hips:0 };
// tier = the round from which the move can appear · legs = needs the tablet to see the legs · senior = allowed in Seniors mode · kids = only in Kids mode
const SIM_MOVES = [
  { id:'lArm',  say:'LEFT ARM UP',     col:'#ff6b6b', tier:1, senior:true,  pose:(p, t) => ({ aL:8 + 160 * p }) },
  { id:'rArm',  say:'RIGHT ARM UP',    col:'#ffb02e', tier:1, senior:true,  pose:(p, t) => ({ aR:8 + 160 * p }) },
  { id:'hips',  say:'HANDS ON HIPS',   col:'#4fd27a', tier:1, senior:true,  pose:(p, t) => ({ hips:p > 0.4 ? 1 : 0 }) },
  { id:'kneeL', say:'LEFT KNEE UP',    col:'#4db8ff', tier:1, senior:false, legs:true, pose:(p, t) => ({ kL:0.9 * p, aL:20, aR:20 }) },
  { id:'kneeR', say:'RIGHT KNEE UP',   col:'#b46bff', tier:1, senior:false, legs:true, pose:(p, t) => ({ kR:0.9 * p, aL:20, aR:20 }) },
  { id:'both',  say:'BOTH ARMS UP',    col:'#ff7ad9', tier:3, senior:true,  pose:(p, t) => ({ aL:8 + 165 * p, aR:8 + 165 * p }) },
  { id:'out',   say:'ARMS OUT WIDE',   col:'#3ee0c0', tier:3, senior:true,  pose:(p, t) => ({ aL:8 + 84 * p, aR:8 + 84 * p }) },
  { id:'clap',  say:'CLAP OVERHEAD',   col:'#ffe14a', tier:3, senior:true,  event:true, pose:(p, t) => ({ aL:8 + 158 * p, aR:8 + 158 * p, clap:p > 0.8 ? (1 + Math.cos(t * 12)) / 2 : 0 }) },
  { id:'leanL', say:'LEAN LEFT',       col:'#7fe6ff', tier:5, senior:true,  pose:(p, t) => ({ lean:-17 * p, aL:20, aR:20, dx:-0.5 * p }) },
  { id:'leanR', say:'LEAN RIGHT',      col:'#ff9a3f', tier:5, senior:true,  pose:(p, t) => ({ lean:17 * p, aL:20, aR:20, dx:0.5 * p }) },
  { id:'squat', say:'SQUAT DOWN',      col:'#9be36f', tier:7, senior:false, pose:(p, t) => ({ squat:p, aL:8 + 50 * p, aR:8 + 50 * p, spread:3 + 6 * p }) },
  { id:'jump',  say:'JUMP!',           col:'#ff5a8a', tier:7, senior:false, event:true, pose:(p, t) => ({ up:Math.max(0, Math.sin(t * 7)) * 2 * p, aL:8 + 150 * p, aR:8 + 150 * p }) },
  { id:'wave',  say:'WAVE HELLO',      col:'#ffd23f', tier:3, senior:false, kids:true, event:true, pose:(p, t) => ({ aR:150 * p + 8 + Math.sin(t * 11) * 22 * p }) },
  { id:'spin',  say:'SPIN AROUND',     col:'#c9a0ff', tier:6, senior:false, kids:true, event:true, pose:(p, t) => ({ aL:60, aR:60, spin:p }) },
];
const SIM_MODES = {
  classic: { name:'Classic', sub:'Arms · hips · knees · leans · jumps', col:'#4fd27a', C:'kids',   show:2.0, win:4.4, winMin:2.6, hold:0.22 },
  kids:    { name:'Kids',    sub:'Adds Wave and Spin · more time',        col:'#ff9a3f', C:'kids',   show:2.1, win:5.0, winMin:3.0, hold:0.2 },
  senior:  { name:'Seniors', sub:'Standing moves only · gentle pace',     col:'#4aa3a0', C:'senior', show:2.6, win:6.5, winMin:4.2, hold:0.35 },
};

/* ---------------------------------------------------------------------
   LOOK & SOUND (v14) — stage dressing only.
   Nothing here changes a move, a timer, a pose threshold, the score, the
   coins or the sequence. It only draws and plays extra layers.
   --------------------------------------------------------------------- */
const SIMFX = {
  notes:   9,        // drifting music glyphs in the backdrop
  motes:   14,       // slow dust specks
  ripple:  0.5,      // life of a note ripple, seconds
  sweep:   0.75,     // life of the round-clear light sweep
  streakAt:[3, 5, 8],// visual streak milestones (no score change)
  cap:     60,       // hard cap on live decoration objects
};

// which instrument family a move belongs to (sound colour only)
function simFamily(id){
  if (id === 'kneeL' || id === 'kneeR' || id === 'squat' || id === 'jump') return 'legs';
  if (id === 'leanL' || id === 'leanR' || id === 'spin') return 'air';
  if (id === 'clap' || id === 'wave') return 'hand';
  return 'arm';
}

/* Extra sound layers that sit *under* the melody. The melody note itself is
   still the plain tone() call in playNote(), so the tune is unchanged. */
const smSnd = {
  texture(m, senior){
    const f = simFamily(m.id), v = senior ? 0.6 : 1;
    if (f === 'legs'){ zTone(110, 0.16, 'sine', 0.09 * v, { to:70, att:0.004 }); zNoiseBurst(0.1, 0.045 * v, 'lowpass', 380); }
    else if (f === 'air'){ zNoiseBurst(0.34, 0.05 * v, 'bandpass', 500, { to:1900, q:0.8, att:0.12 }); }
    else if (f === 'hand'){ zTone(1760, 0.1, 'sine', 0.045 * v, { att:0.002 }); zNoiseBurst(0.07, 0.03 * v, 'highpass', 5200); }
    else { zTone(1320, 0.12, 'triangle', 0.04 * v, { delay:0.02, att:0.002 }); }
  },
  turn(senior){
    const base = senior ? 494 : 587;
    zTone(base, 0.22, 'sine', 0.05, { att:0.01 });
    zTone(base * 1.5, 0.26, 'sine', 0.04, { delay:0.05, att:0.01 });
    zTone(base * 2, 0.3, 'sine', 0.03, { delay:0.1, att:0.01 });
  },
  perfect(senior){
    const f = senior ? 1047 : 1319;
    [0, 4, 7, 12].forEach((s, i) => zTone(f * Math.pow(2, s / 12), 0.3, 'sine', 0.035, { delay:i * 0.045, att:0.005 }));
  },
  streak(senior){
    const f = senior ? 523 : 659;
    [0, 4, 7].forEach((s, i) => zTone(f * Math.pow(2, s / 12) * 2, 0.18, 'triangle', 0.045, { delay:i * 0.06, att:0.004 }));
  },
  heart(){
    zTone(160, 0.3, 'sine', 0.1, { to:90, att:0.005 });
    zTone(240, 0.18, 'triangle', 0.06, { to:150, delay:0.02 });
    zNoiseBurst(0.16, 0.05, 'lowpass', 600);
  },
  tick(n){
    const f = n === 1 ? 990 : 660;
    zTone(f, 0.1, 'triangle', 0.07, { att:0.002 });
    zTone(f * 2, 0.07, 'sine', 0.025, { att:0.002 });
  },
  clear(senior){
    const f = senior ? 784 : 1047;
    [0, 7, 12, 16].forEach((s, i) => zTone(f * Math.pow(2, s / 12), 0.5, 'sine', 0.035, { delay:0.05 + i * 0.06, att:0.004 }));
    zNoiseBurst(0.5, 0.05, 'highpass', 6000, { att:0.1 });
  },
  start(){ zNoiseBurst(0.5, 0.05, 'bandpass', 400, { to:2400, q:0.9, att:0.15 }); },
};

scenes.simon = {
  game:true, music:'simon', hint:'Watch Simon and the coach, then copy the moves in the same order',
  enter(){
    Object.assign(this, { state:'pick', stateT:0, parts:[], pops:[], mode:null, M:null, C:null, senior:false, round:0, score:0, lives:3, seq:[], si:0, attempt:0, coinN:0, movesDone:0,
      legsOK:true, legsVotes:[], pool:[], shake:0, flash:0, joy:0, clock:0, holdT:0, rel:true, hintOn:false, msg:null, showStart:0, cur:null, best:+store.get('mp-best-simon', 0),
      dst:{ base:0, jumpUntil:-9, jumpLast:-9, waveUntil:-9, spinUntil:-9, clapUntil:-9, dir:0, ext:0, rev:0, revT:0 }, f:null, match:0, PC:null,
      fx:[], streak:0, _perfect:false, _cd:0 });
    Music.setLevel(0.3);
    const card = i => () => { const w = Math.min(W * 0.27, H * 0.52), gap = W * 0.025, tot = 3 * w + 2 * gap; return [W / 2 - tot / 2 + i * (w + gap), H * 0.22, w, H * 0.52]; };
    const icon = (demo, sty) => (x, y, w, h) => drawCoach(x + w / 2, y + h * 0.62, h * 0.5, coachPose(demo, sceneT, false), sty);
    this.pickButtons = [
      HoverButton('Classic', SIM_MODES.classic.sub, card(0), () => this.begin('classic'), SIM_MODES.classic.col, { draw:icon('reach', COACH_STYLE.kids) }),
      HoverButton('Kids', SIM_MODES.kids.sub, card(1), () => this.begin('kids'), SIM_MODES.kids.col, { draw:icon('jacks', COACH_STYLE.kids) }),
      HoverButton('Seniors', SIM_MODES.senior.sub, card(2), () => this.begin('senior'), SIM_MODES.senior.col, { draw:icon('armsout', COACH_STYLE.senior) }),
      HoverButton('Back', '', () => [W * 0.03, H * 0.88, Math.min(W * 0.14, H * 0.3), H * 0.08], () => go('menu'), '#5b8cff'),
    ];
  },
  exit(){ Music.setLevel(1); Voice.stop(); },
  keys(k){
    if (this.state === 'pick') { const i = { '1':0, '2':1, '3':2 }[k]; if (i !== undefined) this.pickButtons[i].action(); }
    else if (k === ' ' || k === 'Enter' || k === 'r' || k === 'R') this.kbDone = true;     // no tablet: Space counts the current move
  },
  begin(mode){
    this.mode = mode; this.M = SIM_MODES[mode]; this.C = FITCFG[this.M.C]; this.PC = POSECFG[this.M.C]; this.senior = mode === 'senior';
    this.state = 'ready'; this.stateT = 0; this.legsVotes = [];
    this.fx.length = 0; this.streak = 0; this._perfect = false; this._cd = 0;
    if (motionLive()) sendTracker({ t:'calibrate' });
    SFX.select(); smSnd.start();
  },
  set(st){ this.state = st; this.stateT = 0; },
  moveOf(id){ return SIM_MOVES.find(m => m.id === id); },
  buildPool(){
    const legs = this.legsOK;
    this.pool = SIM_MOVES.filter(m => (!m.legs || legs) && (!this.senior || m.senior) && (!m.kids || this.mode === 'kids') && (!(m.id === 'squat' || m.id === 'jump') || legs || true));
  },
  newSequence(){
    const n = Math.min(12, this.round + 1), avail = this.pool.filter(m => m.tier <= this.round + 1);
    // newer moves are a bit more likely, so a new move shows up soon after it unlocks
    const wt = m => 1 + (m.tier > this.round - 2 ? 1.4 : 0), seq = [];
    for (let i = 0; i < n; i++) {
      let tries = 0, m;
      do { const tot = avail.reduce((a, x) => a + wt(x), 0); let r = Math.random() * tot; m = avail[0]; for (const x of avail) { r -= wt(x); if (r <= 0) { m = x; break; } } tries++; } while (seq.length && m.id === seq[seq.length - 1].id && tries < 6 && avail.length > 1);
      seq.push(m);
    }
    this.seq = seq;
  },
  startRound(){ this.newSequence(); this.attempt = 0; this.beginShow(`Round ${this.round}`); },
  beginShow(banner){ this.msg = { text:banner, t:0 }; this.si = 0; this.set('intro'); },
  showLen(){ return Math.max(1.1, this.M.show - Math.min(0.8, this.round * 0.07)); },
  winLen(){ return Math.max(this.M.winMin, this.M.win - this.round * 0.14); },

  /* ---- decoration helpers (v14). Sizes are fractions of H so resizing stays honest ---- */
  playerBox(){ const s = Math.min(W * 0.36, H * 0.66); return [W * 0.56, H * 0.17, s, s * 1.03]; },
  readyBox(){ const s = Math.min(W * 0.34, H * 0.62); return [W * 0.5, H * 0.17, s, s * 1.05]; },
  _fx(o){ o.t = 0; if (this.fx.length >= SIMFX.cap) this.fx.shift(); this.fx.push(o); },
  _ripple(x, y, c, r0, r1, life = SIMFX.ripple, w = 0.006){ this._fx({ k:'ripple', x, y, c, r0, r1, life, max:life, w }); },
  _note(x, y, c, glyph = '♪', life = 1.1, sway = 1){ this._fx({ k:'note', x, y, c, glyph, life, max:life, sway }); },
  _glow(box, c, life = 0.45){ this._fx({ k:'glow', x:box[0], y:box[1], w:box[2] / H, h:box[3] / H, c, life, max:life }); },
  _sweep(c, life = SIMFX.sweep){ this._fx({ k:'sweep', c, life, max:life }); },
  stepFx(dt){ for (const f of this.fx) f.t += dt; this.fx = this.fx.filter(f => f.t < f.life); },
  drawFx(){
    for (const f of this.fx) {
      const k = clamp(f.t / f.life, 0, 1), u = 1 - k;
      if (f.k === 'ripple'){
        const rr = lerp(f.r0, f.r1, 1 - u * u) * H;
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = f.c; ctx.lineWidth = Math.max(1, H * f.w * (0.35 + u));
        ctx.globalAlpha = u * 0.85; ctx.beginPath(); ctx.arc(f.x, f.y, rr, 0, TAU); ctx.stroke();
        ctx.globalAlpha = u * 0.30; ctx.beginPath(); ctx.arc(f.x, f.y, rr * 0.7, 0, TAU); ctx.stroke();
      } else if (f.k === 'note'){
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(1, u * 1.8);
        ctx.fillStyle = f.c; ctx.font = `700 ${H * 0.052}px system-ui, sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(f.glyph, f.x + Math.sin(k * 6.2) * H * 0.022 * f.sway, f.y - k * H * 0.18);
        ctx.textBaseline = 'alphabetic';
      } else if (f.k === 'glow'){
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = u * 0.55; ctx.strokeStyle = f.c; ctx.lineWidth = H * 0.009 * (0.4 + u);
        roundRect(f.x, f.y, f.w * H, f.h * H, H * 0.025); ctx.stroke();
        ctx.globalAlpha = u * 0.16; ctx.fillStyle = f.c; ctx.fill();
      } else if (f.k === 'sweep'){
        const x = lerp(-W * 0.35, W * 1.25, k);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.sin(k * Math.PI) * 0.2;
        ctx.translate(x, H * 0.5); ctx.rotate(-0.42);
        const gr = ctx.createLinearGradient(0, -H, 0, H);
        gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, f.c); gr.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gr; ctx.fillRect(-W * 0.05, -H, W * 0.1, H * 2);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  },
  drawSimonAura(x, y, r){
    const beat = (sceneT * (this.state === 'show' ? 2.2 : 0.9)) % 1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = H * 0.005;
    ctx.globalAlpha = 0.12 + 0.14 * (1 - beat);
    ctx.beginPath(); ctx.arc(x, y, r * (1.25 + beat * 0.4), 0, TAU); ctx.stroke();
    ctx.globalAlpha = 0.08; ctx.beginPath(); ctx.arc(x, y, r * 1.85, 0, TAU); ctx.stroke();
    for (let i = 0; i < 5; i++){
      const a = sceneT * 0.8 + i * TAU / 5;
      ctx.globalAlpha = 0.35 + 0.35 * (0.5 + 0.5 * Math.sin(sceneT * 2.6 + i));
      ctx.fillStyle = '#fff6c9';
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 1.4, H * 0.006, 0, TAU); ctx.fill();
    }
    ctx.restore();
  },

  // ---- move detection: the same I.ex measurements Fit Zone uses ----
  track(f, dt){
    const d = this.dst, C = this.C, now = this.clock;
    this.rel0 = poseBase(d, f.drop, dt);
    if (this.rel0 < -C.jumpOn && now - d.jumpLast > 0.35) { d.jumpLast = now; d.jumpUntil = now + 0.6; }
    const wy = Math.min(f.wly, f.wry), wx = f.wly <= f.wry ? f.wlx : f.wrx;      // the higher hand
    if (wy < 0.1) {   // a hand at shoulder height or above, swinging side to side = a wave
      if (d.dir === 0) { d.dir = 1; d.ext = wx; }
      const mv = wx - d.ext;
      if (d.dir > 0 && mv < -0.12) { d.dir = -1; d.ext = wx; d.rev++; d.revT = now; } else if (d.dir < 0 && mv > 0.12) { d.dir = 1; d.ext = wx; d.rev++; d.revT = now; }
      else if (d.dir > 0 && wx > d.ext) d.ext = wx; else if (d.dir < 0 && wx < d.ext) d.ext = wx;
      if (now - d.revT > 1.4) d.rev = 0;
      if (d.rev >= 2) { d.waveUntil = now + 0.7; d.rev = 0; }
    } else { d.dir = 0; d.rev = 0; }
    if (f.spin < 0.68) d.spinUntil = now + 0.8;
    if (poseScore('clap', f, this.PC).ok) d.clapUntil = now + 0.6;   // a clap only lasts an instant, so remember it briefly
  },
  // static poses use the shared scored tests (66_pose.js); jump / wave / spin / clap are moments
  mscore(id, f){
    const d = this.dst, now = this.clock;
    if (id === 'jump') return now < d.jumpUntil ? 1 : 0;
    if (id === 'wave') return now < d.waveUntil ? 1 : Math.min(0.8, d.rev * 0.35);
    if (id === 'spin') return now < d.spinUntil ? 1 : clamp((1 - f.spin) / 0.32, 0, 0.9);
    if (id === 'clap') return now < d.clapUntil ? 1 : poseScore('clap', f, this.PC).s * 0.9;
    return poseScore(id, f, this.PC, this.rel0 || 0).s;
  },
  test(id, f){ return this.mscore(id, f) >= 1; },
  nextDemo(){ return this.seq[this.si] },

  update(dt){
    this.parts = stepParts(this.parts, dt); this.pops = stepPops(this.pops, dt); this.stepFx(dt);
    this.clock += dt; this.stateT += dt; this.joy = Math.max(0, this.joy - dt * 1.5); this.shake = Math.max(0, this.shake - dt * 3); this.flash = Math.max(0, this.flash - dt * 2.5);
    if (this.msg) this.msg.t += dt;
    if (this.state === 'pick') { updateButtons(this.pickButtons, dt, sceneT); return; }
    const f = I.ex && motionLive() ? poseF(I.ex) : null;
    this.f = f; if (f && this.PC) this.track(f, dt);

    if (this.state === 'ready') {
      if (f && f.legs > 0) this.legsVotes.push(f.legs > 0.5 ? 1 : 0);
      const cd = Math.max(1, Math.ceil(3.6 - this.stateT));
      if (cd !== this._cd) {
        this._cd = cd; smSnd.tick(cd);
        const rb = this.readyBox(); this._ripple(rb[0] + rb[2] / 2, rb[1] + rb[3] / 2, '#c9a0ff', 0.04, 0.18, 0.5, 0.005);
      }
      if (this.stateT > 3.6) {
        this.legsOK = !motionLive() ? true : (this.legsVotes.length > 5 && this.legsVotes.reduce((a, b) => a + b, 0) / this.legsVotes.length > 0.6);
        this.buildPool(); this.round = 1; SFX.go(); this.startRound();
      }
      return;
    }
    if (this.state === 'intro') { if (this.stateT > 1.2) { this.set('show'); this.si = 0; this.playNote(); } return; }
    if (this.state === 'show') {
      const L = this.showLen();
      if (this.stateT >= L + 0.28) { this.si++; this.stateT = 0; if (this.si >= this.seq.length) { this.si = 0; this.msg = { text:'Your turn!', t:0 }; this.set('go'); SFX.swoosh(); Voice.say('Your turn!', this.senior); } else this.playNote(); }
      return;
    }
    if (this.state === 'go') { if (this.stateT > 1.0) { this.set('echo'); this.holdT = 0; this.kbDone = false; this.rel = true; this.si = 0; this._perfect = false; } return; }
    if (this.state === 'echo') {
      const m = this.seq[this.si], win = this.winLen();
      this.hintOn = this.stateT > win * 0.55;
      let ok = false;
      if (f) {
        this.match += (this.mscore(m.id, f) - this.match) * Math.min(1, dt * 12);
        if (this.match < 0.9) this._perfect = false;
        if (!this._perfect && this.match > 0.985 && !m.event) {
          this._perfect = true; smSnd.perfect(this.senior);
          this._glow(this.playerBox(), m.col, 0.4);
          const pb = this.playerBox(); this._ripple(pb[0] + pb[2] / 2, pb[1] + pb[3] / 2, '#fff', 0.05, 0.2, 0.4, 0.005);
        }
        const on = this.test(m.id, f);
        if (!this.rel) { if (!on) this.rel = true; this.holdT = 0; }
        else if (m.event) ok = on;
        else { this.holdT = on ? this.holdT + dt : 0; ok = this.holdT >= this.M.hold; }
      } else if (this.kbDone) ok = true;
      this.kbDone = false;
      if (ok) {
        const gained = 10 + 2 * this.round;        // same value as before — only named so it can be shown
        this.score += gained; this.movesDone++; this.joy = 1; this.streak++;
        tone(SIM_NOTES[SIM_MOVES.indexOf(m)], 0.35, 'triangle', 0.12);
        smSnd.texture(m, this.senior);
        burst(this.parts, W * 0.5, H * 0.5, 16, [m.col, '#fff', '#ffe14a'], H * 0.8, H * 0.01, 0.8, 0.7);
        pop(this.pops, W * 0.5, H * 0.44, '✓', m.col, 0.1, 0.7);
        const pb = this.playerBox();
        this._ripple(pb[0] + pb[2] / 2, pb[1] + pb[3] / 2, m.col, 0.05, 0.26, 0.55, 0.007);
        this._glow(pb, m.col, 0.45);
        this._note(pb[0] + pb[2] * 0.5, pb[1] + pb[3] * 0.2, '#fff', '♪', 0.9, 0.6);
        pop(this.pops, pb[0] + pb[2] * 0.18, pb[1] + pb[3] * 0.12, `+${gained}`, '#ffe14a', 0.030, 0.8);
        if (SIMFX.streakAt.indexOf(this.streak) >= 0) {
          smSnd.streak(this.senior);
          for (let i = 0; i < 8; i++) burst(this.parts, W * 0.1, H * 0.2, 1, ['#ffe14a', m.col, '#fff'], H * 0.5, H * 0.008, 0.7, 0.8);
        }
        this.si++; this.stateT = 0; this.holdT = 0; this.match = 0;
        this.rel = this.si >= this.seq.length || this.seq[this.si].id !== m.id;      // same move twice in a row: lower it first
        if (this.si >= this.seq.length) this.roundWin();
      } else if (this.stateT > win) this.miss();
      return;
    }
    if (this.state === 'roundwin') { if (this.stateT > 1.6) { this.round++; this.startRound(); } return; }
    if (this.state === 'retry') { if (this.stateT > 1.8) { this.attempt = 1; this.beginShow('Watch once more'); } return; }
    if (this.state === 'lost') {
      if (this.stateT > 2.0) {
        if (this.lives <= 0) go('over', { game:'simon', score:this.score, detail:`Round ${this.round} · ${this.movesDone} moves copied · ${this.M.name} mode`, coins:this.coinN });
        else { this.newSequence(); this.attempt = 0; this.beginShow(`Round ${this.round}`); }
      }
    }
  },
  playNote(){
    const m = this.seq[this.si];
    tone(SIM_NOTES[SIM_MOVES.indexOf(m)], 0.45, 'triangle', 0.13);
    smSnd.texture(m, this.senior);
    const B = this.coachBox();
    this._ripple(B.cx, H * 0.5, m.col, 0.05, 0.3, 0.55, 0.007);
    this._note(W * 0.2, H * 0.28, m.col, '♪', 1.1, 1);
    this._note(W * 0.2 + H * 0.055, H * 0.31, '#fff', '♫', 1.2, -1);
    const n = this.seq.length, r = Math.min(H * 0.03, W * 0.4 / Math.max(6, n) / 2), gap = r * 2.7, x0 = W / 2 - (n - 1) * gap / 2;
    this._ripple(x0 + this.si * gap, H * 0.075, m.col, r * 0.6, r * 3.4, 0.5, 0.004);
    Voice.say((this.si === 0 ? 'Simon says, ' : '') + m.say.toLowerCase().replace('!', ''), this.senior);
  },
  roundWin(){
    const bonus = 20 * this.round; this.score += bonus; this.joy = 1.5; this.flash = 0.3;
    let c = 0; if (this.round >= 3) c += 1; if (this.round % 5 === 0) c += 3;
    if (c) this.coinN += earnCoins(c);
    SFX.fanfare(); pop(this.pops, W * 0.5, H * 0.3, `Round ${this.round} clear!  +${bonus}${c ? `  ·  ● +${c}` : ''}`, '#ffe14a', 0.06, 1.5);
    for (let i = 0; i < 3; i++) burst(this.parts, W * rand(0.2, 0.8), H * rand(0.2, 0.5), 16, ['#ffe14a', '#ff7ad9', '#7fe6ff', '#fff'], H * 0.8, H * 0.01, 1, 0.8);
    smSnd.clear(this.senior);
    this._sweep('#ffe14a');
    this._ripple(W * 0.5, H * 0.45, '#ffe14a', 0.06, 0.62, 0.9, 0.009);
    this._note(W * 0.5, H * 0.34, '#fff', '★', 1.3, 0.4);
    this.set('roundwin');
  },
  miss(){
    if (this.attempt === 0) { this.msg = { text:'Not quite — free retry!', t:0 }; SFX.land(); this.streak = 0; this._ripple(W * 0.5, H * 0.42, '#ff8a5b', 0.05, 0.4, 0.6, 0.006); this.set('retry'); return; }
    this.lives--; this.shake = 1; this.flash = 0.5; SFX.hit(); smSnd.heart(); this.streak = 0;
    const hx = W * (0.86 + this.lives * 0.045);          // the heart that was just lost
    burst(this.parts, hx, H * 0.07, 16, ['#ff3b6b', '#ff8a9e', '#fff'], H * 0.7, H * 0.008, 0.8, 0.9);
    this._ripple(hx, H * 0.07, '#ff3b6b', 0.02, 0.14, 0.55, 0.005);
    this.msg = { text:this.lives > 0 ? 'Miss!  -1 ♥  New sequence' : 'Out of hearts!', t:0 };
    this.set('lost');
  },
  rescale(sc){ for (const arr of [this.parts, this.pops, this.fx]) for (const o of arr) sc(o, true); },

  /* ---------------- drawing ---------------- */
  bg(){
    ctx.drawImage(cachedLayer('simon-bg', g => {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3a1f7a'); gr.addColorStop(0.55, '#7a2a9a'); gr.addColorStop(1, '#c2457a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(rand(0, W), rand(0, H), rand(H * 0.02, H * 0.09), 0, TAU); g.fill(); }
      const sp = g.createRadialGradient(W * 0.72, H * 0.5, 0, W * 0.72, H * 0.5, H * 0.7); sp.addColorStop(0, 'rgba(255,230,160,0.35)'); sp.addColorStop(1, 'rgba(255,230,160,0)'); g.fillStyle = sp; g.fillRect(0, 0, W, H);
    }), 0, 0);

    // two slow stage spotlights
    const beam = cachedLayer('simon-beam', g => {
      const gr = g.createLinearGradient(0, 0, 0, H * 1.15);
      gr.addColorStop(0, 'rgba(255,255,255,0.34)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.10)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.beginPath();
      g.moveTo(W * 0.46, 0); g.lineTo(W * 0.54, 0); g.lineTo(W * 0.66, H * 1.15); g.lineTo(W * 0.34, H * 1.15); g.closePath(); g.fill();
    });
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 2; i++){
      const a = Math.sin(sceneT * 0.28 + i * 2.1) * (i ? 0.34 : 0.26) + (i ? 0.22 : -0.2);
      ctx.save(); ctx.translate(W * (i ? 0.72 : 0.28), 0); ctx.rotate(a);
      ctx.globalAlpha = i ? 0.075 : 0.095;
      ctx.drawImage(beam, -W * 0.5, 0);
      ctx.restore();
    }
    ctx.restore();

    // drifting music glyphs
    const gn = Math.max(4, Math.round(SIMFX.notes * (quality < 0.8 ? 0.55 : 1)));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < gn; i++){
      const spd = 0.045 + (i % 3) * 0.018;
      const y = H * (1.02 - ((sceneT * spd + i * 0.137) % 1.12));
      const x = W * (0.05 + ((i * 0.271) % 0.9)) + Math.sin(sceneT * 0.7 + i) * W * 0.012;
      ctx.globalAlpha = 0.06 + 0.055 * (0.5 + 0.5 * Math.sin(sceneT * 1.4 + i));
      ctx.fillStyle = ['#ffe14a', '#c9a0ff', '#7fe6ff', '#ff7ad9'][i % 4];
      ctx.font = `700 ${H * (0.026 + (i % 3) * 0.011)}px system-ui, sans-serif`;
      ctx.fillText(i % 2 ? '♪' : '♫', x, y);
    }
    // dust motes
    const mn = Math.max(5, Math.round(SIMFX.motes * (quality < 0.8 ? 0.5 : 1)));
    for (let i = 0; i < mn; i++){
      const x = W * ((i * 0.173 + 0.07) % 0.94) + Math.sin(sceneT * 0.5 + i * 1.3) * W * 0.008;
      const y = H * (1 - ((sceneT * (0.012 + (i % 4) * 0.004) + i * 0.089) % 1.05));
      ctx.globalAlpha = 0.08 + 0.07 * (0.5 + 0.5 * Math.sin(sceneT * 1.1 + i));
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, H * (0.002 + (i % 3) * 0.0012), 0, TAU); ctx.fill();
    }
    ctx.restore(); ctx.globalAlpha = 1; ctx.textBaseline = 'alphabetic';

    // soft vignette for depth
    ctx.drawImage(cachedLayer('simon-vig', g => {
      const v = g.createRadialGradient(W * 0.5, H * 0.48, Math.min(W, H) * 0.25, W * 0.5, H * 0.48, Math.max(W, H) * 0.78);
      v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,0,30,0.42)');
      g.fillStyle = v; g.fillRect(0, 0, W, H);
    }), 0, 0);
  },
  coachBox(){ return { cx:W * 0.72, fy:H * 0.9, h:H * 0.66 }; },
  drawCoachMove(m, t, ghost){
    const B = this.coachBox(), p = Math.min(1, t / 0.4), e = p * p * (3 - 2 * p), P = Object.assign({}, SIM_N, m.pose(e, t));
    ctx.save();
    if (P.spin) { const a = Math.max(0.18, Math.abs(Math.cos(t * 6))); ctx.translate(B.cx, 0); ctx.scale(a, 1); ctx.translate(-B.cx, 0); }
    if (ghost) ctx.globalAlpha = 0.45;
    drawCoach(B.cx, B.fy, B.h, P, this.senior ? COACH_STYLE.senior : COACH_STYLE.kids);
    ctx.restore();
  },
  draw(now){
    this.bg();
    ctx.save();
    if (this.shake > 0) ctx.translate(rand(-1, 1) * this.shake * H * 0.012, rand(-1, 1) * this.shake * H * 0.012);
    if (this.state === 'pick') this.drawPick(); else this.drawGame();
    drawParts(this.parts); this.drawFx(); drawPops(this.pops);
    ctx.restore();
    if (this.flash > 0) { ctx.fillStyle = `rgba(${this.state === 'lost' ? '255,60,60' : '255,240,160'},${this.flash * 0.35})`; ctx.fillRect(0, 0, W, H); }
  },
  drawPick(){
    text('Simon Says Moves', W / 2, H * 0.09, H * 0.08);
    text('Watch the moves, then copy them in the same order. Every round adds one more!', W / 2, H * 0.155, H * 0.03, '#f0e0ff', 'center', 600);
    this.drawSimonAura(W * 0.1, H * 0.2, H * 0.07);
    drawMascot(W * 0.1, H * 0.2, H * 0.07, 'kids', sceneT, 0.4);
    drawButtons(this.pickButtons);
    text('Stand 2–3 metres from the tablet so your whole body fits in view', W / 2, H * 0.935, H * 0.027, '#f0e0ff', 'center', 600);
  },
  simon(joy){ drawMascot(W * 0.2, H * 0.36, H * 0.12, 'kids', sceneT, joy); },
  bubble(lines, col){
    const x = W * 0.04, y = H * 0.52, w = W * 0.36, h = H * 0.3;
    roundRect(x, y, w, h, H * 0.03); ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + w * 0.42, y); ctx.lineTo(x + w * 0.5, y - H * 0.06); ctx.lineTo(x + w * 0.58, y); ctx.fill();
    lines.forEach((l, i) => text(l.t, x + w / 2, y + h * (0.28 + i * 0.4), H * l.s, l.c || '#2a1b4d', 'center', 800));
  },
  dots(){
    const n = this.seq.length, r = Math.min(H * 0.03, W * 0.4 / Math.max(6, n) / 2), gap = r * 2.7, x0 = W / 2 - (n - 1) * gap / 2, y = H * 0.075;
    // the rail the notes sit on
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = Math.max(1, r * 0.16);
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + (n - 1) * gap, y); ctx.stroke();
    for (let i = 0; i < n; i++) {
      const m = this.seq[i], x = x0 + i * gap, done = (this.state === 'echo' || this.state === 'roundwin') && i < this.si || this.state === 'roundwin';
      const cur = (this.state === 'show' && i === this.si) || (this.state === 'echo' && i === this.si);
      if (cur) {   // soft halo behind the live dot
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.22 + 0.16 * (0.5 + 0.5 * Math.sin(sceneT * 6));
        ctx.fillStyle = m.col; ctx.beginPath(); ctx.arc(x, y, r * 2.1, 0, TAU); ctx.fill(); ctx.restore();
      }
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
      if (done) { ctx.fillStyle = m.col; ctx.fill(); } else if (this.state === 'show' && i < this.si) { ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill(); } else { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fill(); }
      ctx.lineWidth = cur ? r * 0.35 : r * 0.15; ctx.strokeStyle = cur ? '#fff' : 'rgba(255,255,255,0.4)'; ctx.stroke();
      if (this.state === 'show' && i === this.si) {
        const k = clamp(this.stateT / this.showLen(), 0, 1);
        ctx.fillStyle = m.col; ctx.beginPath(); ctx.arc(x, y, r * (0.3 + 0.35 * k), 0, TAU); ctx.fill();
      }
      if (done) {   // tiny highlight so cleared notes read at a glance
        ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.22, 0, TAU); ctx.fill();
      }
    }
  },
  drawGame(){
    const fk = Math.min(1, W / (H * 1.3));
    text(`Round ${this.round}`, W * 0.04, H * 0.07, H * 0.05 * fk, '#fff', 'left');
    text(`${this.score} pts  ·  ● ${this.coinN}`, W * 0.04, H * 0.125, H * 0.03 * fk, '#ffe9a8', 'left', 700);
    for (let i = 0; i < 3; i++) text('♥', W * (0.86 + i * 0.045), H * 0.07, H * 0.06 * fk, i < this.lives ? '#ff3b6b' : 'rgba(255,255,255,0.4)');
    if (this.streak >= 3) {   // a quiet visual run counter — no score effect
      const k = Math.min(6, this.streak - 2);
      ctx.save(); ctx.globalAlpha = 0.85;
      for (let i = 0; i < k; i++) drawStar(W * (0.045 + i * 0.028), H * 0.175, H * 0.011, '#ffe14a', 0.7);
      ctx.restore(); ctx.globalAlpha = 1;
    }
    if (this.state !== 'ready') this.dots();
    this.drawSimonAura(W * 0.2, H * 0.36, H * 0.12);
    this.simon(this.joy);
    const st = this.state, m = this.seq[this.si];
    if (st === 'ready') {
      this.bubble([{ t:'Get ready!', s:0.06 }, { t:'Stand back so I can see all of you', s:0.028, c:'#6a3fb5' }]);
      const box = [W * 0.5, H * 0.17, Math.min(W * 0.34, H * 0.62), Math.min(W * 0.34, H * 0.62) * 1.05];
      roundRect(box[0], box[1], box[2], box[3], H * 0.025); ctx.fillStyle = 'rgba(8,12,40,0.35)'; ctx.fill();
      ctx.save(); roundRect(box[0], box[1], box[2], box[3], H * 0.025); ctx.clip(); drawGhostNeon(box, '#c9a0ff', 0.95); ctx.restore();
      text(String(Math.max(1, Math.ceil(3.6 - this.stateT))), box[0] + box[2] / 2, box[1] - H * 0.01, H * 0.06, '#fff');
      if (!(motionLive() && I.present)) text(motionLive() ? 'I can’t see you yet' : 'Keyboard: press Space to do each move', box[0] + box[2] / 2, box[1] + box[3] / 2, H * 0.03, '#ffc24a', 'center', 700);
      return;
    }
    if (st === 'intro' || st === 'go' || st === 'roundwin' || st === 'retry' || st === 'lost') {
      const big = this.msg ? this.msg.text : '';
      this.bubble([{ t:st === 'intro' ? 'Simon says…' : st === 'go' ? 'Your turn!' : big, s:st === 'intro' || st === 'go' ? 0.06 : 0.045, c:st === 'lost' ? '#d6264a' : '#2a1b4d' }, { t:st === 'go' ? `${this.seq.length} moves — same order` : st === 'intro' ? `${this.seq.length} move${this.seq.length > 1 ? 's' : ''} this round` : '', s:0.03, c:'#6a3fb5' }]);
      this.drawCoachIdle();
      return;
    }
    if (st === 'show') {
      const L = this.showLen(), inGap = this.stateT > L;
      this.bubble([{ t:'Simon says:', s:0.035, c:'#6a3fb5' }, { t:m.say, s:Math.min(0.06, 0.62 * W * 0.36 / (m.say.length * H * 0.6)) + 0.01, c:'#2a1b4d' }]);
      if (!inGap) this.drawCoachMove(m, this.stateT, false); else this.drawCoachIdle();
      const k = clamp(this.stateT / L, 0, 1), bw = W * 0.3; ctx.fillStyle = 'rgba(0,0,0,0.25)'; roundRect(W * 0.57, H * 0.93, bw, H * 0.018, H * 0.009); ctx.fill(); ctx.fillStyle = m.col; roundRect(W * 0.57, H * 0.93, Math.max(H * 0.018, bw * k), H * 0.018, H * 0.009); ctx.fill();
      return;
    }
    if (st === 'echo') {
      const win = this.winLen(), k = clamp(1 - this.stateT / win, 0, 1);
      this.bubble([{ t:`Move ${this.si + 1} of ${this.seq.length}`, s:0.04, c:'#2a1b4d' }, { t:this.hintOn ? `Hint: ${m.say}` : 'Do it from memory!', s:this.hintOn ? 0.034 : 0.03, c:this.hintOn ? m.col : '#6a3fb5' }]);
      // you, in a frame, on the right
      const s = Math.min(W * 0.36, H * 0.66), box = [W * 0.56, H * 0.17, s, s * 1.03];
      roundRect(box[0], box[1], box[2], box[3], H * 0.025); ctx.fillStyle = 'rgba(8,12,40,0.35)'; ctx.fill();
      // live match meter: the frame fills with the move's colour as your pose gets closer
      const mt = clamp(this.match, 0, 1);
      ctx.save(); roundRect(box[0], box[1], box[2], box[3], H * 0.025); ctx.clip();
      ctx.fillStyle = pGrad(ctx, 0, box[1] + box[3], 0, box[1], [[0, m.col], [1, 'rgba(0,0,0,0)']]); ctx.globalAlpha = 0.35 * mt; ctx.fillRect(box[0], box[1] + box[3] * (1 - mt), box[2], box[3] * mt); ctx.globalAlpha = 1;
      drawGhostNeon(box, mt >= 0.99 ? '#4fd27a' : m.col, 0.95); ctx.restore();
      ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = m.col; ctx.globalAlpha = 0.25 + 0.6 * mt; ctx.lineWidth = H * (0.004 + 0.006 * mt); roundRect(box[0], box[1], box[2], box[3], H * 0.025); ctx.stroke(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      if (!m.event || m.id === 'clap') { const mw = box[2] * 0.6, mx = box[0] + box[2] * 0.2, my = box[1] + box[3] + H * 0.012; roundRect(mx, my, mw, H * 0.018, H * 0.009); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill(); roundRect(mx, my, Math.max(H * 0.018, mw * mt), H * 0.018, H * 0.009); ctx.fillStyle = mt >= 0.99 ? '#4fd27a' : m.col; ctx.fill(); rText(mt >= 0.99 ? 'HOLD IT!' : `match ${Math.round(mt * 100)}%`, box[0] + box[2] / 2, my + H * 0.04, H * 0.024, '#ffffff', 'center', 800); }
      if (this.hintOn) { ctx.save(); ctx.translate(-W * 0.72 + box[0] + box[2] * 0.02, 0); ctx.globalAlpha = 0.5; ctx.restore(); }
      if (!(motionLive() && I.present)) text(motionLive() ? 'I can’t see you' : 'Keyboard: Space = done', box[0] + box[2] / 2, box[1] + box[3] / 2, H * 0.03, '#ffc24a', 'center', 700);
      // hold ring + time bar
      const bw = box[2]; ctx.fillStyle = 'rgba(0,0,0,0.3)'; roundRect(box[0], H * 0.94, bw, H * 0.022, H * 0.011); ctx.fill(); ctx.fillStyle = k > 0.35 ? '#7fe6ff' : '#ff8a5b'; roundRect(box[0], H * 0.94, Math.max(H * 0.022, bw * k), H * 0.022, H * 0.011); ctx.fill();
      if (this.hintOn) { const B = this.coachBox(); ctx.save(); ctx.translate(-(B.cx - (W * 0.3)), 0); this.drawCoachMove(m, this.stateT, true); ctx.restore(); }
      if (this.rel === false) text('Lower your arms/pose first', box[0] + box[2] / 2, box[1] - H * 0.015, H * 0.026, '#ffc24a', 'center', 700);
    }
  },
  drawCoachIdle(){ const B = this.coachBox(); drawCoach(B.cx, B.fy, B.h, Object.assign({}, SIM_N), this.senior ? COACH_STYLE.senior : COACH_STYLE.kids); },
};
