/* =====================================================================
   TIGHTROPE — walk a high wire across five crossings. Lean your body left/right to keep the walker upright:
   when the walker tips one way, lean the other way. Wind gusts (with a warning arrow) push you.
   Hold your ARMS OUT like wings and you're much steadier. Along the rope: reach up for lanterns,
   lift a knee to step over knots, squat to duck under birds (only when the tablet can see your legs).
   Classic: 3 hearts, falling costs one, the crossings loop and get windier.
   Gentle (seniors): you can't fall — a big wobble just pauses you — calmer wind, no birds or knots, arms-out sparkle zones.
   Rules here; drawing and sound in 88b_ropeart.js.
   ===================================================================== */
const TR_LEVELS = [
  { name:'Canyon Sunrise', scene:'canyon', len:55, G:0.6,  c:1.4,  base:0.3,  gust:0.9,  every:6.0, noise:0.45 },
  { name:'City Skyline',   scene:'city',   len:65, G:0.65, c:1.38, base:0.35, gust:1.0,  every:5.5, noise:0.5 },
  { name:'Circus Big Top', scene:'circus', len:70, G:0.7,  c:1.35, base:0.38, gust:1.05, every:5.0, noise:0.5, indoor:true },
  { name:'Waterfall Gorge',scene:'falls',  len:80, G:0.75, c:1.32, base:0.42, gust:1.15, every:4.8, noise:0.52 },
  { name:'Starry Peaks',   scene:'night',  len:90, G:0.8,  c:1.3,  base:0.45, gust:1.25, every:4.5, noise:0.55 },
];
const TR_CFG = {
  classic:{ name:'Classic', sub:'3 hearts · gusts · knots & birds', col:'#ffb02e', C:'kids',   K:5, fallAt:0.78, speed:2.4, hard:1 },
  gentle: { name:'Gentle',  sub:'No falling · calm breeze · seniors welcome', col:'#4aa3a0', C:'senior', K:5, fallAt:0, speed:1.7, hard:0.6 },
};
const TR_DANGER = 0.42;

scenes.rope = {
  game:true, music:'rope', ownCursors:true, hint:'Lean the opposite way to the wobble · arms out = steadier',
  enter(){
    Object.assign(this, { state:'pick', stateT:0, mode:null, M:null, C:null, li:0, lap:0, lv:null, z:0, th:0, om:0, wind:0, windT:0, noise:0, gT:4, gPh:9, gDir:1,
      lives:3, score:0, coinN:0, lanterns:0, lanternsAll:0, cleared:0, falls:0, levelsDone:0, green:0, greenT:0, stepZ:0, stepN:0, calm:0, u:0, arms:0, reachT:-9,
      leanBase:0, leanVotes:[], legsOK:true, legsVotes:[], items:[], dst:{ base:0 }, rel0:0, f:null, best:+store.get('mp-best-rope', 0), clock:0, fallSide:1, lvGreen:0, lvTime:0, zoneT:0 });
    this.trInit && this.trInit();
    const card = i => () => { const w = Math.min(W * 0.3, H * 0.55), gap = W * 0.04, tot = 2 * w + gap; return [W / 2 - tot / 2 + i * (w + gap), H * 0.25, w, H * 0.5]; };
    this.pickButtons = [
      HoverButton('Classic', TR_CFG.classic.sub, card(0), () => this.begin('classic'), TR_CFG.classic.col, { draw:(x, y, w, h) => this.drawModeIcon('classic', x, y, w, h) }),
      HoverButton('Gentle', TR_CFG.gentle.sub, card(1), () => this.begin('gentle'), TR_CFG.gentle.col, { draw:(x, y, w, h) => this.drawModeIcon('gentle', x, y, w, h) }),
      HoverButton('Back', '', () => [W * 0.03, H * 0.88, Math.min(W * 0.14, H * 0.3), H * 0.08], () => go('menu'), '#5b8cff'),
    ];
    this.buttons = this.pickButtons;
    Music.setLevel(0.5);
  },
  exit(){ pSlideStop(this); Music.setLevel(1); },
  keys(k){ if (this.state === 'pick') { const i = { '1':0, '2':1 }[k]; if (i !== undefined) this.pickButtons[i].action(); } },
  begin(mode){
    this.mode = mode; this.M = TR_CFG[mode]; this.C = POSECFG[this.M.C]; this.FC = FITCFG[this.M.C]; this.buttons = null;
    this.state = 'ready'; this.stateT = 0; this.leanVotes = []; this.legsVotes = [];
    if (motionLive()) sendTracker({ t:'calibrate' });
    SFX.select();
  },
  set(st){ this.state = st; this.stateT = 0; },
  // the crossing: its physics (harder each loop) and what waits along the rope
  startLevel(){
    const base = TR_LEVELS[this.li], k = (1 + this.lap * 0.08) * this.M.hard, gentle = this.mode === 'gentle';
    this.lv = Object.assign({}, base, { G:base.G * (gentle ? 0.55 : 1 + this.lap * 0.05), c:base.c * (gentle ? 1.25 : 1), base:base.base * k, gust:base.gust * k, every:base.every / (gentle ? 0.8 : 1 + this.lap * 0.05), noise:base.noise * (gentle ? 0.65 : 1) });
    this.z = 0; this.th = 0; this.om = 0; this.wind = 0; this.gPh = 9; this.gT = 3.5; this.calm = 1.5; this.lvGreen = 0; this.lvTime = 0; this.lvLant = 0; this.lvLantAll = 0;
    const R = mulberry32(31 + this.li * 7 + this.lap * 101), items = [], legs = this.legsOK && !gentle;
    for (let z = 10; z < this.lv.len - 7; z += 8 + R() * 5) {
      let type = 'lantern';
      if (gentle) type = R() < 0.4 ? 'zone' : 'lantern';
      else { const r = R(); type = r < 0.45 ? 'lantern' : r < 0.72 && legs ? 'knot' : r < 1 && legs ? 'bird' : 'lantern'; }
      items.push({ z, type, st:'wait', side:R() < 0.5 ? -1 : 1, ph:R() * TAU, h:0.8 + R() * 0.3 });
      if (type === 'lantern') this.lvLantAll++;
    }
    this.items = items; this.lanternsAll += this.lvLantAll;
    this.set('intro'); this.onLevel && this.onLevel();
  },
  // inputs from the body (or keyboard: ←/→ lean, ↑ reach / step, ↓ duck)
  readBody(dt){
    const f = I.ex && motionLive() ? poseF(I.ex) : null; this.f = f;
    if (f) {
      this.rel0 = poseBase(this.dst, f.drop, dt);
      this.u = clamp(f.lean - this.leanBase, -0.45, 0.45);
      const o = poseScore('out', f, this.C).s; this.arms += (clamp((o - 0.45) / 0.5, 0, 1) - this.arms) * Math.min(1, dt * 8);
      this.reach = Math.min(f.wly, f.wry) < this.C.up;
      this.knee = Math.max(f.kuL, f.kuR) > this.C.knee;
      this.duck = f.squatK != null ? f.squatK > this.C.squatK : this.rel0 > this.C.squat;
    } else {
      this.u += (laneInput() * 0.24 - this.u) * Math.min(1, dt * 8); this.arms = 0.35;
      if (takeJump()) this.reachT = this.clock + 0.6;
      this.reach = this.knee = this.clock < this.reachT; this.duck = duckInput();
    }
  },
  physics(dt){
    const L = this.lv, P = this.M, calm = this.calm > 0 ? 0.25 : 1;
    // wind: a slow sway plus telegraphed gusts (1.2 s warning, 0.6 s ramp, ~1 s hold, fade)
    this.windT += dt; this.gT -= dt;
    if (this.gT <= 0 && this.calm <= 0) { this.gT = L.every * rand(0.7, 1.3); this.gDir = Math.random() < 0.5 ? -1 : 1; this.gPh = 0; this.onGustWarn && this.onGustWarn(this.gDir); }
    this.gPh += dt; const g = this.gPh;
    this.gEnv = g < 1.2 ? 0 : g < 1.8 ? (g - 1.2) / 0.6 : g < 2.8 ? 1 : g < 3.6 ? 1 - (g - 2.8) / 0.8 : 0;
    this.gWarn = g < 1.2;
    this.wind = (L.base * Math.sin(this.windT * 0.37) * Math.sin(this.windT * 0.13 + 1) + this.gDir * this.gEnv * L.gust) * calm;
    this.noise += (-this.noise * 0.8 + (Math.random() - 0.5) * L.noise * 6 * calm) * dt;
    const c = L.c * (1 + 1.1 * this.arms), wEff = this.wind * (1 - 0.3 * this.arms);
    const acc = L.G * Math.sin(this.th) * calm + wEff + this.noise + P.K * this.u - c * this.om;
    this.om += acc * dt; this.th += this.om * dt;
    if (this.mode === 'gentle' && Math.abs(this.th) > 0.62) { this.th = Math.sign(this.th) * 0.62; this.om *= -0.3; this.onBigWobble && this.onBigWobble(); }
  },
  update(dt){
    this.clock += dt; this.stateT += dt; this.calm = Math.max(0, this.calm - dt);
    this.trStep && this.trStep(dt);
    if (this.state === 'pick') { updateButtons(this.pickButtons, dt, sceneT); return; }
    this.readBody(dt);
    if (this.state === 'ready') {
      const f = this.f; if (f) { this.leanVotes.push(f.lean); if (f.legs > 0) this.legsVotes.push(f.legs > 0.5 ? 1 : 0); }
      if (this.stateT > 3.4) {
        const v = this.leanVotes.slice(-40); this.leanBase = v.length ? clamp(v.reduce((a, b) => a + b, 0) / v.length, -0.12, 0.12) : 0;
        this.legsOK = !motionLive() ? true : (this.legsVotes.length > 5 && this.legsVotes.reduce((a, b) => a + b, 0) / this.legsVotes.length > 0.6);
        this.li = 0; this.lap = 0; this.startLevel();
      }
      return;
    }
    if (this.state === 'intro') { this.physics(dt * 0.3); this.th *= 0.97; this.om *= 0.9; if (this.stateT > 2.6) { this.set('walk'); this.onWalk && this.onWalk(); } return; }
    if (this.state === 'arrive') { this.th *= 0.92; this.om *= 0.85; if (this.stateT > 4.2) this.nextLevel(); return; }
    if (this.state === 'fall') {
      if (this.stateT > 2.6) {
        if (this.lives <= 0) { this.gameOver(); return; }
        this.th = 0; this.om = 0; this.calm = 2.5; this.set('walk'); this.onRespawn && this.onRespawn();
      }
      return;
    }
    if (this.state !== 'walk') return;
    this.physics(dt);
    this.lvTime += dt;
    const a = Math.abs(this.th);
    if (a < 0.2) { this.lvGreen += dt; this.greenT += dt; if (this.greenT > 6) { this.greenT = 0; this.score += 50; this.onSteady && this.onSteady(); } } else this.greenT = 0;
    // fall?
    if (this.M.fallAt && a > this.M.fallAt) { this.lives--; this.falls++; this.fallSide = Math.sign(this.th); this.set('fall'); this.onFall && this.onFall(); return; }
    // walk forward: slower when wobbly, stop to windmill when it's bad
    const sp = this.M.speed * clamp(1 - a / 0.55, 0.12, 1) * (a > TR_DANGER ? 0.3 : 1) * (this.calm > 1.5 ? 0.5 : 1);
    this.z += sp * dt; this.totalM = (this.totalM || 0) + sp * dt; this.score += sp * dt * 10; this.speed = sp;
    if (this.z - this.stepZ > 0.55) { this.stepZ = this.z; this.stepN++; this.onStep && this.onStep(); }
    // things along the rope
    for (const it of this.items) {
      if (it.st !== 'wait') continue;
      const d = this.z - it.z;
      if (it.type === 'lantern') { if (d > -1.6 && d < 1.0 && this.reach) { it.st = 'got'; this.lanterns++; this.lvLant++; this.score += 100; this.onItem && this.onItem(it, true); } else if (d >= 1.0) { it.st = 'miss'; this.onItem && this.onItem(it, false); } }
      else if (it.type === 'knot') { if (d > -1.0 && d < 0.3 && this.knee) { it.st = 'got'; this.cleared++; this.score += 60; this.onItem && this.onItem(it, true); } else if (d >= 0.3) { it.st = 'miss'; this.om += (Math.random() < 0.5 ? -1 : 1) * 1.1; this.onItem && this.onItem(it, false); } }
      else if (it.type === 'bird') { if (d > -0.9 && d < 0.25 && this.duck) { it.st = 'got'; this.cleared++; this.score += 60; this.onItem && this.onItem(it, true); } else if (d >= 0.25) { it.st = 'miss'; this.om += it.side * 1.4; this.onItem && this.onItem(it, false); } }
      else if (it.type === 'zone') { if (d >= 0 && d < 6) { if (this.arms > 0.6) { this.zoneT += dt; if (this.zoneT > 0.5) { this.zoneT = 0; this.score += 20; this.onZone && this.onZone(it); } } } else if (d >= 6) it.st = 'got'; }
    }
    if (this.z >= this.lv.len) this.arrive();
  },
  arrive(){
    this.set('arrive'); this.levelsDone++;
    const greenPct = this.lvTime ? this.lvGreen / this.lvTime : 0, bonus = 300 * (this.li + 1 + this.lap * 5) + Math.round(greenPct * 200);
    this.score += bonus; this.lvBonus = bonus; this.lvGreenPct = greenPct;
    const c = 2 + Math.floor(this.lvLant / 2) + (this.lap > 0 ? 1 : 0); this.coinN += earnCoins(c); this.lvCoins = c;
    this.onArrive && this.onArrive();
  },
  nextLevel(){
    this.li++;
    if (this.li >= TR_LEVELS.length) { if (this.mode === 'gentle') { this.gameOver(true); return; } this.li = 0; this.lap++; }
    this.startLevel();
  },
  gameOver(done){
    const lvl = this.levelsDone;
    go('over', { game:'rope', score:Math.round(this.score), detail:`${done ? 'All 5 crossings!' : lvl + ' crossing' + (lvl === 1 ? '' : 's')} · ${this.lanterns} lanterns · ${Math.round(this.totalM || 0)} m walked · ${this.falls} fall${this.falls === 1 ? '' : 's'}`, coins:this.coinN });
  },
  rescale(sc){ for (const o of this.fx || []) sc(o, true); },
};
