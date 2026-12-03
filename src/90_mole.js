/* =====================================================================
   WHACK-A-MOLE  —  2×3 grid, timed / endless, 1 & 2 players
   ===================================================================== */

/* ---- state machine for each hole ---- */
// phase: 'hidden' | 'rising' | 'up' | 'sinking' | 'whacked'

const MOLE_COLS = 2, MOLE_ROWS = 3;
const MOLE_COUNT = MOLE_COLS * MOLE_ROWS; // 6 holes

/* sub-screen ids */
const WM_MENU    = 0; // mode / time select
const WM_PLAY    = 1; // playing
const WM_OVER    = 2; // results

scenes.mole = {
  game: true,
  ownCursors: true,
  music: 'chill',
  hint: 'Swipe across a mole to whack it · leave the bombs alone',

  /* ---- enter ---- */
  enter(){
    this.sub        = WM_MENU;
    this.mode       = null;   // 'timed' | 'endless'
    this.duration   = 60;     // seconds (timed)
    this.twoPlayer  = false;
    this._buildMenuBtns();
    this._holes = [];
    this.pops  = [];
    this.score = [0, 0];      // p1, p2
    this.combo = [0, 0];
    this.lives = 5;           // only used in endless
    this.elapsed   = 0;
    this.spawnT    = 0;
    this.lvlT      = 0;
    this.upCount   = 0;       // how many moles are currently 'up' or 'rising'
    this.flashMsg  = '';
    this.flashAlpha = 0;
  },

  /* ---- mode-select menu buttons ---- */
  _buildMenuBtns(){
    const sc = this;
    const bw = Math.min(W * 0.28, H * 0.42), bh = H * 0.1;
    const row1y = H * 0.38, row2y = H * 0.56, row3y = H * 0.73;
    const cx = W / 2;

    // Timed button
    this.mBtnTimed = HoverButton('⏱ Timed', '1 · 3 · 5 minutes',
      () => [cx - bw * 1.05, row1y, bw, bh], () => { sc.mode = 'timed'; sc._buildTimeBtns(); }, '#ffd23f');
    // Endless button
    this.mBtnEndless = HoverButton('∞ Endless', 'Until you miss 5 moles',
      () => [cx + bw * 0.05, row1y, bw, bh], () => { sc.mode = 'endless'; sc._startGame(); }, '#4fd27a');

    // 1p / 2p toggles
    this.mBtn1P = HoverButton('1 Player', '', () => [cx - bw * 0.52, row2y, bw * 0.5, bh * 0.72], () => { sc.twoPlayer = false; }, '#5b8cff');
    this.mBtn2P = HoverButton('2 Players', '', () => [cx + bw * 0.02, row2y, bw * 0.5, bh * 0.72], () => { sc.twoPlayer = true; }, '#ff5a8a');

    // back / exit
    this.mBtnBack = HoverButton('← Menu', '', () => [W * 0.03, H * 0.04, W * 0.14, H * 0.07], () => go('menu'), '#8898cc');
    this.timeBtns = null;
  },

  _buildTimeBtns(){
    const sc = this;
    const bw = Math.min(W * 0.18, H * 0.26), bh = H * 0.1;
    const row = H * 0.56, cx = W / 2;
    this.timeBtns = [
      HoverButton('1 min', '',  () => [cx - bw * 1.6, row, bw, bh], () => { sc.duration = 60;  sc._startGame(); }, '#ffa53d'),
      HoverButton('3 min', '',  () => [cx - bw * 0.5, row, bw, bh], () => { sc.duration = 180; sc._startGame(); }, '#ff7b3d'),
      HoverButton('5 min', '',  () => [cx + bw * 0.6, row, bw, bh], () => { sc.duration = 300; sc._startGame(); }, '#e63946'),
    ];
  },

  /* ---- start game ---- */
  _startGame(){
    this.sub     = WM_PLAY;
    this.score   = [0, 0];
    this.combo   = [0, 0];
    this.lives   = 5;
    this.elapsed = 0;
    this.spawnT  = 0;
    this.lvlT    = 0;
    this.upCount = 0;
    this.pops    = [];
    this.flashMsg   = '';
    this.flashAlpha = 0;
    this._initHoles();
    this._buildGameBtns();
  },

  /* ---- exit button during play ---- */
  _buildGameBtns(){
    this.gBtnExit = HoverButton('Exit', '', () => [W * 0.02, H * 0.91, W * 0.11, H * 0.07], () => go('menu'), '#ff5a5a', { small: true });
  },

  /* ---- initialise 6 hole objects ---- */
  _initHoles(){
    this._holes = [];
    for (let i = 0; i < MOLE_COUNT; i++){
      const { cx, cy, r } = this._holePos(i);
      this._holes.push({
        id: i,
        cx, cy, r,
        phase: 'hidden',   // 'hidden' | 'rising' | 'up' | 'sinking' | 'whacked'
        phaseT: 0,         // time in current phase
        riseTime: 0.32,    // seconds to fully emerge
        upTime: 1.8,       // seconds at full height before retreating
        sinkTime: 0.28,
        whackTime: 0.35,
        ty: 0,             // golden mole type (extra points)
        bombType: false,
      });
    }
  },

  /* ---- layout: 2 cols × 3 rows, evenly spread ---- */
  _holePos(i){
    const col = i % MOLE_COLS, row = Math.floor(i / MOLE_COLS);
    const PAD_X = W * 0.14, PAD_Y = H * 0.17;
    const spacX = (W - PAD_X * 2) / (MOLE_COLS - 1);
    const spacY = (H * 0.75 - PAD_Y) / (MOLE_ROWS - 1);
    const cx = PAD_X + col * spacX;
    const cy = PAD_Y + row * spacY;
    const r  = Math.min(spacX, spacY) * 0.34;   // hit radius — generous but physically sensible
    return { cx, cy, r };
  },

  /* ---- spawn logic ---- */
  _spawnInterval(elapsed){
    // starts at 1.6 s, shrinks to 0.55 s over 2 minutes
    const t = Math.min(1, elapsed / 120);
    return 1.6 - t * 1.05;
  },

  _upTime(elapsed){
    // moles retreat faster as time goes on
    const t = Math.min(1, elapsed / 120);
    return 1.8 - t * 1.1;
  },

  _trySpawn(){
    if (this.upCount >= 3) return;
    const hidden = this._holes.filter(h => h.phase === 'hidden');
    if (!hidden.length) return;
    const h = hidden[Math.floor(Math.random() * hidden.length)];
    h.phase   = 'rising';
    h.phaseT  = 0;
    h.riseTime = 0.30 + Math.random() * 0.08;
    h.upTime   = this._upTime(this.elapsed) * (0.9 + Math.random() * 0.2);
    h.sinkTime = 0.25 + Math.random() * 0.06;
    // 15% golden, 8% bomb
    const roll = Math.random();
    h.ty       = roll < 0.15 ? 1 : 0;   // 1 = golden
    h.bombType = roll > 0.92;            // bomb
    this.upCount++;
  },

  /* ---- cursor hit test: circle vs cursor point ---- */
  _hitTest(h, cx, cy){
    // Use the mole's visual hitbox: only the head portion counts
    // The mole head occupies roughly the top half of r*2 above cy
    const headCY = h.cy - h.r * 0.35;   // centre of the mole head
    const headR  = h.r * 0.75;          // head radius for hit purposes
    return Math.hypot(cx - h.cx, cy - headCY) < headR;
  },

  /* ---- update ---- */
  update(dt){
    if (this.sub === WM_MENU){
      const all = [this.mBtnTimed, this.mBtnEndless, this.mBtn1P, this.mBtn2P, this.mBtnBack];
      if (this.timeBtns) all.push(...this.timeBtns);
      updateButtons(all, dt, sceneT);
      return;
    }
    if (this.sub === WM_OVER){
      if (this.rBtnMenu) updateButtons([this.rBtnMenu], dt, sceneT);
      return;
    }

    /* ---- playing ---- */
    this.elapsed += dt;
    this.lvlT    += dt;

    // timed: countdown
    if (this.mode === 'timed' && this.elapsed >= this.duration){
      this._endGame();
      return;
    }

    // spawn
    this.spawnT += dt;
    if (this.spawnT >= this._spawnInterval(this.elapsed)){
      this.spawnT = 0;
      this._trySpawn();
    }

    // step holes
    for (const h of this._holes){
      h.phaseT += dt;
      if (h.phase === 'rising'  && h.phaseT >= h.riseTime)  { h.phase = 'up';     h.phaseT = 0; }
      if (h.phase === 'up'      && h.phaseT >= h.upTime)    { h.phase = 'sinking'; h.phaseT = 0; this._onMiss(h); }
      if (h.phase === 'sinking' && h.phaseT >= h.sinkTime)  { h.phase = 'hidden';  h.phaseT = 0; this.upCount = Math.max(0, this.upCount - 1); }
      if (h.phase === 'whacked' && h.phaseT >= h.whackTime) { h.phase = 'hidden';  h.phaseT = 0; this.upCount = Math.max(0, this.upCount - 1); }
    }

    // cursor hit detection — check each active cursor against each hittable hole
    const pts = cursors();
    for (let pi = 0; pi < (this.twoPlayer ? 2 : 1); pi++){
      const c = pts[pi];
      if (!c) continue;
      for (const h of this._holes){
        if (h.phase !== 'up' && h.phase !== 'rising') continue;
        if (!this._hitTest(h, c.x, c.y)) continue;
        // check that the cursor is moving (not just hovering statically)
        const spd = Math.hypot((c.vx || 0), (c.vy || 0));
        if (spd < H * 0.08) continue;   // need a real swipe
        this._whack(h, pi);
      }
    }

    // Also detect swipe / tap gestures from I.segments (swept paths).
    // Strokes arrive as two-point segments, so test the stroke line itself —
    // checking only the endpoints misses a fast swipe that jumps past a mole.
    for (let si = 0; si < I.segments.length; si++){
      const seg = segPts(I.segments[si]);
      if (seg.length < 2) continue;
      const px = seg[0].x, py = seg[0].y;
      const player = this.twoPlayer && px > W / 2 ? 1 : 0;
      for (let k = 1; k < seg.length; k++){
        const a = seg[k - 1], b = seg[k];
        const dx = b.x - a.x, dy = b.y - a.y;
        const l2 = dx * dx + dy * dy || 1;
        for (const h of this._holes){
          if (h.phase !== 'up' && h.phase !== 'rising') continue;
          if (h._hit) continue;   // already whacked this sweep
          const headCY = h.cy - h.r * 0.35, headR = h.r * 0.75;
          const u = Math.max(0, Math.min(1, ((h.cx - a.x) * dx + (headCY - a.y) * dy) / l2));
          if (Math.hypot(a.x + dx * u - h.cx, a.y + dy * u - headCY) >= headR) continue;
          h._hit = true;
          this._whack(h, player);
        }
      }
    }
    // clear hit flags
    for (const h of this._holes) h._hit = false;

    // pops
    stepPops(this.pops, dt);

    // flash
    if (this.flashAlpha > 0) this.flashAlpha -= dt * 1.4;

    updateButtons([this.gBtnExit], dt, sceneT);
  },

  _whack(h, player){
    if (h.phase !== 'up' && h.phase !== 'rising') return;
    if (h.bombType){
      // bomb: lose points & flash red
      this.score[player] = Math.max(0, this.score[player] - 3);
      this.combo[player] = 0;
      pop(this.pops, h.cx, h.cy - h.r, '💣 -3', '#ff4444', H * 0.045, 1.0);
      wmSnd('bomb');
    } else {
      this.combo[player]++;
      const pts = h.ty === 1 ? 5 : 1;
      const bonus = this.combo[player] >= 5 ? 2 : this.combo[player] >= 3 ? 1 : 0;
      const total = pts + bonus;
      this.score[player] += total;
      WALLET.earn(total);
      const label = h.ty === 1 ? `⭐ +${total}` : `+${total}`;
      const col   = h.ty === 1 ? '#ffd700' : (player === 0 ? '#6ef' : '#f8a');
      pop(this.pops, h.cx, h.cy - h.r, label, col, H * 0.045, 0.9);
      wmSnd(h.ty === 1 ? 'golden' : 'whack');
    }
    h.phase  = 'whacked';
    h.phaseT = 0;
  },

  _onMiss(h){
    if (h.bombType) return;   // missing a bomb is fine
    if (this.mode === 'endless'){
      this.lives--;
      pop(this.pops, h.cx, h.cy, '✗', '#ff6666', H * 0.055, 0.9);
      if (this.lives <= 0){ this._endGame(); }
    }
    // in timed mode, missing doesn't penalise
  },

  _endGame(){
    this.sub = WM_OVER;
    const totScore = this.score[0] + (this.twoPlayer ? this.score[1] : 0);
    const best = store.get('mole_best') || 0;
    if (totScore > best) store.set('mole_best', totScore);
    wmSnd('over');
    // result buttons
    const sc = this;
    this.rBtnMenu = HoverButton('Main Menu', '', () => [W/2 - W*0.14, H*0.72, W*0.28, H*0.1], () => go('menu'), '#5b8cff');
  },

  /* ---- draw ---- */
  draw(){
    // deep dirt background
    ctx.fillStyle = '#1a0f08';
    ctx.fillRect(0, 0, W, H);

    // grass strip at top
    const gH = H * 0.08;
    ctx.fillStyle = '#2d6a1c';
    ctx.fillRect(0, 0, W, gH);
    // grass texture dashes
    for (let bx = 0; bx < W; bx += W * 0.025){
      ctx.fillStyle = '#369c20';
      ctx.fillRect(bx, 0, W * 0.011, gH * (0.4 + (bx * 0.07 % 0.5)));
    }
    // dirt texture dots
    for (let i = 0; i < 60; i++){
      const dx = (i * 137.5) % W, dy = gH + (i * 89.3) % (H - gH);
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.beginPath(); ctx.arc(dx, dy, 2 + i % 4, 0, TAU); ctx.fill();
    }

    if (this.sub === WM_MENU)  { this._drawMenu();  return; }
    if (this.sub === WM_OVER)  { this._drawOver();  return; }

    this._drawGame();
  },

  /* ---- draw: mode-select screen ---- */
  _drawMenu(){
    text('Whack-a-Mole!', W / 2, H * 0.18, H * 0.09, '#ffd23f', 'center', 900);
    text('Pick a mode', W / 2, H * 0.29, H * 0.038, '#ccc', 'center', 500);

    const all = [this.mBtnTimed, this.mBtnEndless, this.mBtn1P, this.mBtn2P, this.mBtnBack];
    if (this.timeBtns) all.push(...this.timeBtns);
    drawButtons(all);

    // 1p/2p selection highlight
    const sel1 = !this.twoPlayer, sel2 = this.twoPlayer;
    if (sel1){ const [x,y,w,h] = [W/2 - W*0.14 - W*0.02, H*0.56 - H*0.012, W*0.5*0.5 + W*0.04, H*0.1*0.72 + H*0.024]; ctx.strokeStyle='#5b8cff'; ctx.lineWidth=4; roundRect(x,y,w,h,10); ctx.stroke(); }
    if (sel2){ const [x,y,w,h] = [W/2 + W*0.14*0.02 - W*0.02, H*0.56 - H*0.012, W*0.5*0.5 + W*0.04, H*0.1*0.72 + H*0.024]; ctx.strokeStyle='#ff5a8a'; ctx.lineWidth=4; roundRect(x,y,w,h,10); ctx.stroke(); }

    text('1 Player / 2 Players', W/2, H*0.51, H*0.032, '#aaa', 'center', 500);

    // small mole preview
    drawMoleFace(W * 0.5, H * 0.88, H * 0.06, 1, false, Math.sin(sceneT * 2) * 0.2);
  },

  /* ---- draw: game play ---- */
  _drawGame(){
    // HUD bar
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, 0, W, H * 0.1);

    if (this.twoPlayer){
      text(`P1: ${this.score[0]}`, W * 0.18, H * 0.065, H * 0.048, '#6ef', 'center', 800);
      text(`P2: ${this.score[1]}`, W * 0.82, H * 0.065, H * 0.048, '#f8a', 'center', 800);
    } else {
      text(`Score: ${this.score[0]}`, W * 0.5, H * 0.065, H * 0.048, '#ffd23f', 'center', 800);
    }

    // timer / lives
    if (this.mode === 'timed'){
      const rem = Math.max(0, this.duration - this.elapsed);
      const mins = Math.floor(rem / 60), secs = Math.floor(rem % 60);
      const timeStr = `${mins}:${secs.toString().padStart(2,'0')}`;
      const col = rem < 10 ? '#ff5a5a' : '#fff';
      text(timeStr, W / 2, H * 0.065, H * 0.048, col, 'center', 700);
    } else {
      // endless: show lives as hearts
      const hearts = '♥'.repeat(this.lives) + '♡'.repeat(Math.max(0, 5 - this.lives));
      text(hearts, W * 0.5, H * 0.065, H * 0.04, '#ff5a8a', 'center', 700);
    }

    // draw holes + moles
    for (let i = 0; i < MOLE_COUNT; i++){
      const h = this._holes[i];
      this._drawHole(h);
    }

    // pops
    drawPops(this.pops);

    // exit button
    drawButtons([this.gBtnExit]);

    // best score
    const best = store.get('mole_best') || 0;
    text(`Best: ${best}`, W - W * 0.02, H * 0.065, H * 0.03, '#8898cc', 'right', 500);
  },

  /* ---- draw a single hole + mole ---- */
  _drawHole(h){
    const { cx, cy, r, phase, phaseT, riseTime, upTime, sinkTime, whackTime, ty, bombType } = h;

    // dirt hole (ellipse)
    const holeRx = r * 1.1, holeRy = r * 0.42;
    ctx.fillStyle = '#3a1f0a';
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.1, holeRx, holeRy, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#1a0a02'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.1, holeRx, holeRy, 0, 0, TAU); ctx.stroke();

    // mole emerge amount: 0 = fully hidden, 1 = fully up
    let emerge = 0;
    if (phase === 'rising')  emerge = Math.min(1, phaseT / riseTime);
    if (phase === 'up')      emerge = 1;
    if (phase === 'sinking') emerge = Math.max(0, 1 - phaseT / sinkTime);
    if (phase === 'whacked') emerge = Math.max(0, 1 - phaseT / whackTime * 1.5);

    if (emerge <= 0) return;

    // clip mole to below hole top edge so it appears to emerge
    ctx.save();
    // create a clipping region: mole only visible in the top half of the hole area and above
    // We draw the mole displaced upward by emerge amount
    const moleH = r * 2.1;         // total mole sprite height
    const hideOffset = moleH * (1 - emerge);  // how much is hidden underground
    const moleTop = cy - r * 0.6;  // y where top of emerged mole sits

    // clip: everything below the hole bottom stays hidden
    ctx.beginPath();
    ctx.rect(cx - r * 2, 0, r * 4, cy + holeRy * 0.6);
    ctx.clip();

    const angle = phase === 'whacked' ? (Math.random() - 0.5) * 0.6 : 0;
    const bobble = phase === 'up' ? Math.sin(phaseT * 6) * r * 0.04 : 0;
    const drawY  = moleTop + hideOffset + bobble;

    drawMoleFace(cx, drawY, r, emerge, bombType, angle, ty === 1);

    ctx.restore();

    // rim highlight on hole so mole looks grounded
    ctx.strokeStyle = 'rgba(255,200,100,0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.1, holeRx, holeRy, 0, 0, TAU); ctx.stroke();
  },

  /* ---- draw: results screen ---- */
  _drawOver(){
    text('Time\'s Up!', W / 2, H * 0.22, H * 0.09, '#ffd23f', 'center', 900);

    if (this.twoPlayer){
      const winner = this.score[0] > this.score[1] ? 'Player 1 Wins! 🏆' : this.score[1] > this.score[0] ? 'Player 2 Wins! 🏆' : 'Draw!';
      text(winner, W / 2, H * 0.36, H * 0.055, '#fff', 'center', 800);
      text(`P1: ${this.score[0]}   P2: ${this.score[1]}`, W / 2, H * 0.48, H * 0.045, '#ccc', 'center', 600);
    } else {
      text(`Score: ${this.score[0]}`, W / 2, H * 0.4, H * 0.07, '#fff', 'center', 800);
      const best = store.get('mole_best') || 0;
      if (this.score[0] >= best) text('🎉 New Best!', W / 2, H * 0.52, H * 0.045, '#ffd23f', 'center', 700);
      else text(`Best: ${best}`, W / 2, H * 0.52, H * 0.038, '#888', 'center', 500);
    }

    if (this.rBtnMenu) drawButtons([this.rBtnMenu]);
  },

  keys(k){
    if (k === 'Escape' || k === 'm' || k === 'M') go('menu');
    if (this.sub === WM_MENU){
      if (k === 'Enter'){
        if (this.mode === 'timed'){ this._buildTimeBtns(); }
        else if (this.mode === 'endless'){ this._startGame(); }
      }
      if (k === '1') { this.twoPlayer = false; }
      if (k === '2') { this.twoPlayer = true;  }
      if (k === 't' || k === 'T') { this.mode = 'timed';   this._buildTimeBtns(); }
      if (k === 'e' || k === 'E') { this.mode = 'endless'; this._startGame(); }
    }
  },
};

