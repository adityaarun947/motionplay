/* =====================================================================
   BASKETBALL  —  moving hoop, gesture throw, timed / endless, 1 & 2P
   ===================================================================== */

const BK_MENU = 0, BK_PLAY = 1, BK_OVER = 2;

scenes.basket = {
  game: true,
  ownCursors: true,
  music: 'chill',
  hint: 'Flick your hand UP fast to shoot · aim for the moving hoop',

  enter(){
    this.sub       = BK_MENU;
    this.mode      = null;    // 'timed' | 'endless'
    this.duration  = 60;
    this.twoPlayer = false;
    this.score     = [0, 0];
    this.lives     = [5, 5];
    this.elapsed   = 0;
    this.pops      = [];
    this.balls     = [];      // in-flight balls
    this.particles = [];
    this.combo     = [0, 0];
    this.netShake  = 0;
    this.rimFlash  = 0;

    // hoop state
    this.hoopX     = W * 0.5;
    this.hoopDir   = 1;
    this.hoopSpeed = W * 0.18; // px/s, grows with score
    this.hoopY     = H * 0.30;

    // per-player hand hold state
    this.hold      = [null, null]; // {x,y,vx,vy,t} when holding
    this.thrown    = [false, false];
    this.throwCool = [0, 0];

    this._buildMenuBtns();
  },

  /* ---- menu buttons ---- */
  _buildMenuBtns(){
    const sc = this;
    const bw = Math.min(W * 0.28, H * 0.42), bh = H * 0.1;
    const cx = W / 2;
    this.mBtnTimed   = HoverButton('⏱ Timed',   '1 · 3 · 5 minutes', () => [cx - bw * 1.05, H*0.40, bw, bh], () => { sc.mode='timed'; sc._buildTimeBtns(); }, '#ffd23f');
    this.mBtnEndless = HoverButton('∞ Endless',  'Score as much as you can', () => [cx + bw*0.05, H*0.40, bw, bh], () => { sc.mode='endless'; sc._startGame(); }, '#4fd27a');
    this.mBtn1P      = HoverButton('1 Player',   '', () => [cx - bw*0.52, H*0.56, bw*0.5, bh*0.72], () => { sc.twoPlayer=false; }, '#5b8cff');
    this.mBtn2P      = HoverButton('2 Players',  '', () => [cx + bw*0.02, H*0.56, bw*0.5, bh*0.72], () => { sc.twoPlayer=true;  }, '#ff5a8a');
    this.mBtnBack    = HoverButton('← Menu', '', () => [W*0.03, H*0.04, W*0.14, H*0.07], () => go('menu'), '#8898cc');
    this.timeBtns    = null;
  },

  _buildTimeBtns(){
    const sc = this;
    const bw = Math.min(W*0.18, H*0.26), bh = H*0.1, cx = W/2;
    this.timeBtns = [
      HoverButton('1 min', '', () => [cx - bw*1.6, H*0.56, bw, bh], () => { sc.duration=60;  sc._startGame(); }, '#ffa53d'),
      HoverButton('3 min', '', () => [cx - bw*0.5, H*0.56, bw, bh], () => { sc.duration=180; sc._startGame(); }, '#ff7b3d'),
      HoverButton('5 min', '', () => [cx + bw*0.6, H*0.56, bw, bh], () => { sc.duration=300; sc._startGame(); }, '#e63946'),
    ];
  },

  /* ---- start game ---- */
  _startGame(){
    this.sub       = BK_PLAY;
    this.score     = [0, 0];
    this.lives     = [5, 5];
    this.elapsed   = 0;
    this.pops      = [];
    this.balls     = [];
    this.particles = [];
    this.combo     = [0, 0];
    this.hold      = [null, null];
    this.thrown    = [false, false];
    this.throwCool = [0, 0];
    this.hoopX     = W * 0.5;
    this.hoopDir   = 1;
    this.hoopSpeed = W * 0.18;
    this.hoopY     = H * 0.30;
    this.netShake  = 0;
    this.rimFlash  = 0;
    this._buildGameBtns();
  },

  _buildGameBtns(){
    this.gBtnExit = HoverButton('Exit', '', () => [W*0.02, H*0.91, W*0.11, H*0.07], () => go('menu'), '#ff5a5a', { small:true });
  },

  /* ---- hoop speed from total score ---- */
  _hoopSpeed(){
    const tot = this.score[0] + this.score[1];
    return W * (0.18 + Math.min(tot * 0.012, 0.52)); // caps at ~0.7W/s
  },

  /* ---- update ---- */
  update(dt){
    if (this.sub === BK_MENU){
      const all = [this.mBtnTimed, this.mBtnEndless, this.mBtn1P, this.mBtn2P, this.mBtnBack];
      if (this.timeBtns) all.push(...this.timeBtns);
      updateButtons(all, dt, sceneT);
      return;
    }
    if (this.sub === BK_OVER){
      if (this.rBtnMenu)   updateButtons([this.rBtnMenu],   dt, sceneT);
      if (this.rBtnAgain)  updateButtons([this.rBtnAgain],  dt, sceneT);
      return;
    }

    /* ---- playing ---- */
    this.elapsed += dt;
    if (this.mode === 'timed' && this.elapsed >= this.duration){ this._endGame(); return; }

    // move hoop
    this.hoopX += this.hoopDir * this._hoopSpeed() * dt;
    const margin = W * 0.12;
    if (this.hoopX > W - margin){ this.hoopX = W - margin; this.hoopDir = -1; bkSnd('bounce'); }
    if (this.hoopX < margin)    { this.hoopX = margin;     this.hoopDir =  1; bkSnd('bounce'); }

    this.netShake = Math.max(0, this.netShake - dt * 4);
    this.rimFlash = Math.max(0, this.rimFlash - dt * 5);

    // cooldown
    this.throwCool[0] = Math.max(0, this.throwCool[0] - dt);
    this.throwCool[1] = Math.max(0, this.throwCool[1] - dt);

    // read cursors for throw gesture
    const pts = cursors();
    for (let pi = 0; pi < (this.twoPlayer ? 2 : 1); pi++){
      const c = pts[pi];
      if (!c){ this.hold[pi] = null; continue; }

      // only care about upward fast swipes
      const spd = Math.hypot(c.vx||0, c.vy||0);
      const vy  = c.vy || 0;

      if (!this.hold[pi]){
        // start holding if hand is in lower half and slow
        if (c.y > H * 0.45 && spd < H * 0.6){
          this.hold[pi] = { x:c.x, y:c.y, vx:0, vy:0, t:0 };
        }
      } else {
        // update hold
        this.hold[pi].x  = c.x;
        this.hold[pi].y  = c.y;
        this.hold[pi].vx = c.vx || 0;
        this.hold[pi].vy = c.vy || 0;
        this.hold[pi].t += dt;

        // throw: fast upward movement
        if (vy < -H * 0.5 && spd > H * 0.5 && this.throwCool[pi] <= 0){
          this._throw(pi, c.x, c.y, c.vx||0, c.vy||0);
          this.hold[pi]    = null;
          this.throwCool[pi] = 0.5;
        }
      }
    }

    // Also detect throw from I.segments (swept paths from tablet)
    for (let si = 0; si < I.segments.length; si++){
      const seg = segPts(I.segments[si]);
      if (seg.length < 2) continue;
      const first = seg[0], last = seg[seg.length - 1];
      const dx = last.x - first.x, dy = last.y - first.y;
      const pi = this.twoPlayer && first.x > W / 2 ? 1 : 0;
      // upward swipe
      if (dy < -H * 0.1 && Math.hypot(dx, dy) > H * 0.08 && this.throwCool[pi] <= 0){
        const speed = Math.hypot(dx, dy) / (seg.length * 0.016 + 0.001);
        const angle = Math.atan2(dy, dx);
        this._throw(pi, first.x, first.y, Math.cos(angle)*speed*0.6, Math.sin(angle)*speed*0.6);
        this.throwCool[pi] = 0.5;
      }
    }

    // step balls
    const gravity = H * 2.2;
    for (let i = this.balls.length - 1; i >= 0; i--){
      const b = this.balls[i];
      b.vy  += gravity * dt;
      b.x   += b.vx * dt;
      b.y   += b.vy * dt;
      b.spin += b.spinRate * dt;
      b.age  += dt;

      // check score: ball passes through hoop
      const hx = this.hoopX, hy = this.hoopY;
      const rimR = H * 0.055; // half inner width of hoop opening
      const ballR = b.r;

      if (!b.scored && !b.missed){
        // Did the ball pass through the hoop opening from above?
        // Ball centre crosses hy, within the rim opening, moving downward
        const dx = Math.abs(b.x - hx);
        if (b.vy > 0 && b.y >= hy && b.y <= hy + H*0.06 && dx < rimR){
          b.scored = true;
          this._onScore(b.player);
        }
        // rim clang: only at/just below the rim plane, outside the opening
        // (checking above the plane stole good shots before they arrived)
        else if (b.vy > 0 && b.y >= hy - ballR * 0.15 && b.y <= hy + ballR &&
                 dx >= rimR && dx < rimR + ballR){
          b.vx *= -0.4;
          b.vy *= -0.5;
          b.x  += (b.x < hx ? -1 : 1) * ballR;
          this.rimFlash = 1;
          bkSnd('rim');
        }
      }

      // floor bounce / out
      if (b.y > H + ballR * 2 || b.x < -ballR * 4 || b.x > W + ballR * 4){
        if (!b.scored){
          if (this.mode === 'endless'){
            this.lives[b.player] = Math.max(0, this.lives[b.player] - 1);
            pop(this.pops, b.x < 0 ? W*0.1 : b.x > W ? W*0.9 : b.x, H*0.7, '✗', '#ff6666', H*0.045, 0.9);
            if (this.lives[0] <= 0 && (!this.twoPlayer || this.lives[1] <= 0)){ this._endGame(); }
          }
          this.combo[b.player] = 0;
        }
        this.balls.splice(i, 1);
      }
    }

    // step particles
    for (let i = this.particles.length - 1; i >= 0; i--){
      const p = this.particles[i];
      p.x  += p.vx * dt;
      p.y  += p.vy * dt;
      p.vy += gravity * 0.5 * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    stepPops(this.pops, dt);
    updateButtons([this.gBtnExit], dt, sceneT);
  },

  /* ---- where the hoop will be in T seconds (bounces included) ---- */
  _hoopAhead(T){
    const sp = this._hoopSpeed(), margin = W * 0.12;
    let x = this.hoopX, d = this.hoopDir, t = 0;
    const step = 0.03;
    while (t < T){
      const dt = Math.min(step, T - t);
      x += d * sp * dt;
      if (x > W - margin){ x = W - margin; d = -1; }
      if (x < margin)    { x = margin;     d =  1; }
      t += dt;
    }
    return x;
  },

  /* ---- one clean shot: a low arc that drops through the rim ----
     The old version used the hand's raw swipe speed, which launched the
     ball several screens high. The launch is now solved so the ball peaks
     just above the rim and arrives over the hoop's predicted spot; how
     close you stand to the hoop decides how true the shot is. */
  _launch(cx, cy, vx){
    const g  = H * 2.2;
    const T  = 0.9;                                   // flight time
    const dt = 1 / 60;                                // semi-implicit step correction
    const tgt = this._hoopAhead(T);                   // hoop's future x
    const err = Math.max(-W * 0.18, Math.min(W * 0.18, cx - this.hoopX));
    const aimX = tgt + err * 0.45;                    // stand near the hoop for a true shot
    const bvx = Math.max(-W * 1.1, Math.min(W * 1.1, (aimX - cx) / T));
    const bvy = (this.hoopY + 0.5 * g * T * dt - cy - 0.5 * g * T * T) / T;
    return { vx: bvx, vy: bvy };
  },

  _throw(player, cx, cy, vx, vy){
    const r = H * 0.038;
    const v = this._launch(cx, cy, vx);
    this.balls.push({
      x: cx, y: cy,
      vx: v.vx, vy: v.vy,
      r,
      spin: 0, spinRate: v.vx * 0.04,
      age: 0,
      player,
      scored: false,
      missed: false,
    });
    bkSnd('throw');
  },

  _onScore(player){
    this.combo[player]++;
    const pts    = this.combo[player] >= 5 ? 3 : this.combo[player] >= 3 ? 2 : 1;
    this.score[player] += pts;
    WALLET.earn(pts);

    const best = store.get('basket_best') || 0;
    const tot  = this.score[0] + this.score[1];
    if (tot > best) store.set('basket_best', tot);

    const label = this.combo[player] >= 3 ? `🔥 +${pts} COMBO!` : `+${pts}`;
    const col   = player === 0 ? '#6ef' : '#f8a';
    pop(this.pops, this.hoopX, this.hoopY - H*0.08, label, col, H*0.052, 1.0);

    // confetti burst
    for (let i = 0; i < 18; i++){
      const a = Math.random() * TAU, s = H * (0.3 + Math.random() * 0.5);
      this.particles.push({ x:this.hoopX, y:this.hoopY, vx:Math.cos(a)*s, vy:Math.sin(a)*s - H*0.3, life:0.7 + Math.random()*0.4, col:['#ffd23f','#ff5a8a','#4fd27a','#5b8cff','#ff9b3f'][i%5] });
    }

    this.netShake = 1;
    bkSnd('score');
  },

  _endGame(){
    this.sub = BK_OVER;
    const tot = this.score[0] + this.score[1];
    const best = store.get('basket_best') || 0;
    if (tot > best) store.set('basket_best', tot);
    bkSnd('over');
    const sc = this;
    this.rBtnMenu  = HoverButton('Main Menu', '', () => [W/2 - W*0.17, H*0.72, W*0.32, H*0.1], () => go('menu'),       '#5b8cff');
    this.rBtnAgain = HoverButton('Play Again','', () => [W/2 - W*0.17, H*0.84, W*0.32, H*0.1], () => sc._startGame(), '#4fd27a');
  },

  /* ---- draw ---- */
  draw(){
    // court background
    ctx.fillStyle = '#1a0f06';
    ctx.fillRect(0, 0, W, H);
    drawBasketballCourt();

    if (this.sub === BK_MENU)  { this._drawMenu(); return; }
    if (this.sub === BK_OVER)  { this._drawOver(); return; }
    this._drawGame();
  },

  _drawMenu(){
    text('Basketball', W/2, H*0.17, H*0.09, '#ff8c00', 'center', 900);
    text('Shoot through the moving hoop!', W/2, H*0.27, H*0.038, '#ccc', 'center', 500);

    const all = [this.mBtnTimed, this.mBtnEndless, this.mBtn1P, this.mBtn2P, this.mBtnBack];
    if (this.timeBtns) all.push(...this.timeBtns);
    drawButtons(all);

    text('1 Player / 2 Players', W/2, H*0.51, H*0.032, '#aaa', 'center', 500);

    // animated bouncing ball preview
    const bY = H*0.86 + Math.abs(Math.sin(sceneT * 3)) * H*0.06;
    drawBasketball(W*0.5, bY, H*0.045, sceneT * 2);
  },

  _drawGame(){
    // HUD
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, W, H*0.1);

    if (this.twoPlayer){
      text(`P1: ${this.score[0]}`, W*0.18, H*0.065, H*0.048, '#6ef', 'center', 800);
      text(`P2: ${this.score[1]}`, W*0.82, H*0.065, H*0.048, '#f8a', 'center', 800);
    } else {
      text(`Score: ${this.score[0]}`, W*0.5, H*0.065, H*0.048, '#ffd23f', 'center', 800);
    }

    // timer / lives
    if (this.mode === 'timed'){
      const rem  = Math.max(0, this.duration - this.elapsed);
      const mins = Math.floor(rem/60), secs = Math.floor(rem%60);
      const col  = rem < 10 ? '#ff5a5a' : '#fff';
      text(`${mins}:${secs.toString().padStart(2,'0')}`, W*0.5, H*0.065, H*0.048, col, 'center', 700);
    } else {
      if (this.twoPlayer){
        const h1 = '♥'.repeat(this.lives[0]) + '♡'.repeat(Math.max(0,5-this.lives[0]));
        const h2 = '♥'.repeat(this.lives[1]) + '♡'.repeat(Math.max(0,5-this.lives[1]));
        text(h1, W*0.18, H*0.065, H*0.03, '#ff5a8a', 'center', 700);
        text(h2, W*0.82, H*0.065, H*0.03, '#ff5a8a', 'center', 700);
      } else {
        const hearts = '♥'.repeat(this.lives[0]) + '♡'.repeat(Math.max(0,5-this.lives[0]));
        text(hearts, W*0.5, H*0.065, H*0.04, '#ff5a8a', 'center', 700);
      }
    }

    // personal best
    const best = store.get('basket_best') || 0;
    text(`Best: ${best}`, W - W*0.02, H*0.065, H*0.028, '#8898cc', 'right', 500);

    // first-shot guidance
    if (this.elapsed < 6){
      const a = Math.min(1, (6 - this.elapsed) / 1.2);
      ctx.save(); ctx.globalAlpha = a * 0.9;
      text('Flick your hand UP fast to shoot', W*0.5, H*0.145, H*0.03, '#ffd23f', 'center', 600);
      ctx.restore();
    }

    // hoop shadow on court
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath(); ctx.ellipse(this.hoopX, this.hoopY + H*0.04, H*0.07, H*0.018, 0, 0, TAU); ctx.fill();

    // draw net
    drawBasketNet(this.hoopX, this.hoopY, H*0.055, H*0.09, this.netShake);

    // draw hoop rim (over net, under ball)
    drawHoopRim(this.hoopX, this.hoopY, H*0.055, this.rimFlash);

    // draw backboard
    drawBackboard(this.hoopX, this.hoopY, H*0.055);

    // draw confetti particles
    for (const p of this.particles){
      ctx.globalAlpha = Math.min(1, p.life * 2);
      ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.arc(p.x, p.y, H*0.012, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // draw in-flight balls
    for (const b of this.balls){
      drawBasketball(b.x, b.y, b.r, b.spin);
      // shadow
      ctx.fillStyle = `rgba(0,0,0,${Math.max(0, 0.3 - b.age * 0.08)})`;
      ctx.beginPath(); ctx.ellipse(b.x, H*0.85, b.r*0.9, b.r*0.28, 0, 0, TAU); ctx.fill();
    }

    // draw held ball at hand position
    const pts = cursors();
    for (let pi = 0; pi < (this.twoPlayer ? 2 : 1); pi++){
      if (this.hold[pi]){
        const h = this.hold[pi];
        drawBasketball(h.x, h.y, H*0.038, sceneT * 1.5);
        // aim guide — the real shot arc
        const lv = this._launch(h.x, h.y, h.vx);
        const g  = H * 2.2;
        ctx.fillStyle = pi === 0 ? '#6ef' : '#f8a';
        for (let t = 0.06; t < 0.9; t += 0.075){
          const ax = h.x + lv.vx * t;
          const ay = h.y + lv.vy * t + 0.5 * g * t * t;
          if (ay < -H * 0.05) break;
          ctx.globalAlpha = 0.30 * (1 - t / 1.0);
          ctx.beginPath(); ctx.arc(ax, ay, H*0.008, 0, TAU); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }

    drawPops(this.pops);
    drawButtons([this.gBtnExit]);

    // speed indicator bar at bottom
    const speedFrac = Math.min(1, (this._hoopSpeed() - W*0.18) / (W*0.52));
    if (speedFrac > 0.05){
      const bw = W*0.22, bh = H*0.012, bx = W*0.5 - bw/2, by = H*0.955;
      ctx.fillStyle = 'rgba(255,255,255,0.1)'; roundRect(bx,by,bw,bh,bh/2); ctx.fill();
      ctx.fillStyle = speedFrac > 0.75 ? '#ff5a5a' : speedFrac > 0.4 ? '#ffd23f' : '#4fd27a';
      roundRect(bx, by, bw*speedFrac, bh, bh/2); ctx.fill();
      text('Speed', bx + bw + W*0.012, by + bh*0.7, H*0.022, '#888', 'left', 500);
    }
  },

  _drawOver(){
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, W, H);

    text('Game Over!', W/2, H*0.2, H*0.09, '#ff8c00', 'center', 900);
    const best = store.get('basket_best') || 0;

    if (this.twoPlayer){
      const winner = this.score[0] > this.score[1] ? 'Player 1 Wins! 🏆' : this.score[1] > this.score[0] ? 'Player 2 Wins! 🏆' : 'It\'s a Draw!';
      text(winner, W/2, H*0.35, H*0.055, '#fff', 'center', 800);
      text(`P1: ${this.score[0]}   P2: ${this.score[1]}`, W/2, H*0.47, H*0.045, '#ccc', 'center', 600);
    } else {
      text(`Score: ${this.score[0]}`, W/2, H*0.37, H*0.07, '#fff', 'center', 800);
      if (this.score[0] >= best && this.score[0] > 0){
        text('🎉 New Personal Best!', W/2, H*0.5, H*0.047, '#ffd23f', 'center', 700);
      } else {
        text(`Personal Best: ${best}`, W/2, H*0.5, H*0.038, '#888', 'center', 500);
      }
    }

    if (this.rBtnMenu)  drawButtons([this.rBtnMenu]);
    if (this.rBtnAgain) drawButtons([this.rBtnAgain]);
  },

  keys(k){
    if (k === 'Escape' || k === 'm' || k === 'M') go('menu');
    if (this.sub === BK_MENU){
      if (k === 't' || k === 'T') { this.mode='timed';   this._buildTimeBtns(); }
      if (k === 'e' || k === 'E') { this.mode='endless'; this._startGame(); }
    }
  },
};

