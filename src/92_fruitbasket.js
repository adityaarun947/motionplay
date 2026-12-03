/* =====================================================================
   FRUIT BASKET  —  Catch falling fruits with your hands as a basket
   Hold both hands out at the same height; fruits caught between them score.
   Rotten fruits subtract. Different fruits score differently.
   Modes: Timed (60/120s) or Endless. 1–2 players.
   ===================================================================== */

// ── fruit type catalogue ──────────────────────────────────────────────
const FB_FRUITS = [
  { id:'apple',      pts:2,  r:0.038, col:'#e8302a', col2:'#ff6b5a', label:'🍎', rotten:false },
  { id:'orange',     pts:2,  r:0.040, col:'#ff8c00', col2:'#ffc048', label:'🍊', rotten:false },
  { id:'banana',     pts:3,  r:0.042, col:'#ffe135', col2:'#fff176', label:'🍌', rotten:false },
  { id:'strawberry', pts:5,  r:0.034, col:'#e8102a', col2:'#ff4a60', label:'🍓', rotten:false },
  { id:'watermelon', pts:8,  r:0.055, col:'#2ecc40', col2:'#ff4136', label:'🍉', rotten:false },
  { id:'pineapple',  pts:10, r:0.052, col:'#ffd700', col2:'#ff8c00', label:'🍍', rotten:false },
  { id:'golden',     pts:20, r:0.045, col:'#ffd700', col2:'#fff9c4', label:'⭐', rotten:false },
  { id:'rotten_a',   pts:-3, r:0.040, col:'#556b2f', col2:'#8b8000', label:'🤢', rotten:true  },
  { id:'rotten_b',   pts:-5, r:0.044, col:'#4a3728', col2:'#6b4f3a', label:'💀', rotten:true  },
];

// spawn weights — normal fruit more common, specials rare, rotten occasional
const FB_WEIGHTS = [18, 18, 14, 10, 8, 6, 2, 10, 6];

function fbPickFruit(){
  let total = 0; for(const w of FB_WEIGHTS) total += w;
  let r = rand(0, total);
  for(let i = 0; i < FB_WEIGHTS.length; i++){ r -= FB_WEIGHTS[i]; if(r <= 0) return FB_FRUITS[i]; }
  return FB_FRUITS[0];
}

// ── icon for menu ─────────────────────────────────────────────────────
function drawBasketIcon(x, y, s){
  // wicker basket
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = '#c8860a'; ctx.lineWidth = s*0.07;
  ctx.beginPath(); ctx.arc(0, s*0.1, s*0.42, 0.18*Math.PI, 0.82*Math.PI); ctx.stroke();
  ctx.fillStyle = '#d4950b';
  ctx.beginPath(); ctx.ellipse(0, s*0.1, s*0.42, s*0.22, 0, 0, Math.PI); ctx.fill();
  // weave lines
  ctx.strokeStyle = '#c8860a'; ctx.lineWidth = s*0.03;
  for(let i=-1;i<=1;i++){
    ctx.beginPath(); ctx.moveTo(i*s*0.18, s*0.1); ctx.lineTo(i*s*0.18, s*0.32); ctx.stroke();
  }
  // fruits peeking out
  const cols=['#e8302a','#ff8c00','#2ecc40'];
  for(let i=0;i<3;i++){
    ctx.fillStyle = cols[i];
    ctx.beginPath(); ctx.arc((i-1)*s*0.22, s*0.0, s*0.14, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// ── scene ─────────────────────────────────────────────────────────────
scenes.fruitbasket = {
  game: true,
  ownCursors: true,
  music: 'chill',

  enter(d = {}){
    this.mode   = d.mode   || 'timed';   // 'timed' | 'endless'
    this.dur    = d.dur    || 90;        // seconds for timed
    this.p2     = d.p2     || false;
    this.state  = 'menu';               // 'menu' | 'play' | 'over'
    this._initGame();
    this.pops   = [];
    this.parts  = [];
    this.btns   = [];
    this._buildMenu();
  },

  _initGame(){
    this.fruits  = [];
    this.score   = [0, 0];
    this.lives   = [5, 5];           // misses (rotten caught count as miss)
    this.combo   = [0, 0];
    this.maxCombo= [0, 0];
    this.caught  = [0, 0];
    this.rottenHit = [0, 0];
    this.t       = 0;
    this.spawnT  = 0;
    this.spawnInterval = 1.1;        // seconds between spawns, decreases over time
    this.basketGlow = [0, 0];        // flash on catch
    this.shake   = 0;                // screen shake on rotten
  },

  _buildMenu(){
    this.btns = [];
    const W2 = W/2, H2 = H/2;
    this.btns.push(new HoverButton(W2, H2 - 90, 300, 56, '⏱  60 seconds',  () => this._startGame('timed',  60)));
    this.btns.push(new HoverButton(W2, H2 -  20, 300, 56, '⏱  90 seconds',  () => this._startGame('timed',  90)));
    this.btns.push(new HoverButton(W2, H2 +  50, 300, 56, '♾  Endless',     () => this._startGame('endless',0)));
    this.btns.push(new HoverButton(W2, H2 + 130, 300, 56, '👫  Two players', () => this._startGame('timed',  90, true)));
    this.btns.push(new HoverButton(80, H - 60,   120, 44, '← Back',          () => go('menu')));
  },

  _startGame(mode, dur, p2 = false){
    this.mode  = mode;
    this.dur   = dur;
    this.p2    = p2;
    this._initGame();
    this.state = 'play';
    this.btns  = [];
  },

  exit(){ this.btns = []; },

  keys(k){
    if(k === 'Escape'){ if(this.state === 'play') this.state = 'menu'; else go('menu'); }
  },

  // ── update ──────────────────────────────────────────────────────────
  update(dt){
    if(this.state === 'menu'){ updateButtons(this.btns, dt, sceneT); return; }
    if(this.state === 'over'){ updateButtons(this.btns, dt, sceneT); stepPops(this.pops, dt); stepParts(this.parts, dt); return; }

    this.t += dt;
    this.shake = Math.max(0, this.shake - dt * 8);

    // timed mode countdown
    if(this.mode === 'timed' && this.t >= this.dur){
      this._endGame(); return;
    }

    // spawn
    this.spawnT += dt;
    this.spawnInterval = Math.max(0.45, 1.1 - this.t * 0.004);
    if(this.spawnT >= this.spawnInterval){
      this.spawnT = 0;
      this._spawnFruit();
    }

    // move fruits down
    const gravity = 0.55 * H;    // px/s²
    for(const f of this.fruits){
      f.vy  += gravity * dt;
      f.y   += f.vy * dt;
      f.rot += f.rotV * dt;
    }

    // basket detection (hand positions from cursors())
    const cs = cursors();
    if(this.p2){
      this._checkBasket(cs.filter(c => c.x < W/2), 0);
      this._checkBasket(cs.filter(c => c.x >= W/2), 1);
    } else {
      this._checkBasket(cs, 0);
    }

    // remove fruits that fell off-screen (miss)
    for(let i = this.fruits.length - 1; i >= 0; i--){
      const f = this.fruits[i];
      if(f.y - f.r > H){
        if(!f.rotten){
          // missed a good fruit: combo reset
          this.combo[f.player] = 0;
        }
        this.fruits.splice(i, 1);
      }
    }

    stepPops(this.pops, dt);
    stepParts(this.parts, dt);
    // decay basket glow
    for(let p=0;p<2;p++) this.basketGlow[p] = Math.max(0, this.basketGlow[p] - dt*3);

    // basket glow decay
  },

  _spawnFruit(){
    const ft  = fbPickFruit();
    const r   = ft.r * H;
    // in 2p mode assign randomly to left or right half
    let x;
    const player = this.p2 ? (Math.random() < 0.5 ? 0 : 1) : 0;
    if(this.p2){
      x = player === 0 ? rand(r, W/2 - r) : rand(W/2 + r, W - r);
    } else {
      x = rand(r, W - r);
    }
    this.fruits.push({
      x, y: -r,
      vy: rand(80, 160),
      r,
      rot: rand(0, TAU),
      rotV: rand(-2, 2),
      type: ft,
      rotten: ft.rotten,
      player,
      caught: false,
    });
  },

  _checkBasket(cs, pIdx){
    if(cs.length < 2) return;
    // find leftmost and rightmost hand
    let lx = Infinity, rx = -Infinity, ly = 0, ry = 0;
    for(const c of cs){
      if(c.x < lx){ lx = c.x; ly = c.y; }
      if(c.x > rx){ rx = c.x; ry = c.y; }
    }
    if(rx - lx < 30) return;    // hands too close — not a basket
    const basketY  = (ly + ry) / 2;
    const basketW  = (rx - lx) * 1.15;   // slight tolerance
    const basketCX = (lx + rx) / 2;

    for(let i = this.fruits.length - 1; i >= 0; i--){
      const f = this.fruits[i];
      if(f.player !== pIdx && this.p2) continue;
      if(f.caught) continue;
      // fruit must be near basket height and within width
      const dy = f.y - basketY;
      if(dy < -f.r * 2 || dy > f.r * 1.5) continue;
      if(Math.abs(f.x - basketCX) > basketW / 2 + f.r * 0.5) continue;

      // CAUGHT
      f.caught = true;
      this.fruits.splice(i, 1);
      const pts = f.type.pts;

      if(f.rotten){
        this.score[pIdx] = Math.max(0, this.score[pIdx] + pts);
        this.combo[pIdx] = 0;
        this.rottenHit[pIdx]++;
        this.shake = 0.25;
        pop(this.pops, f.x, basketY, pts + ' 🤢', '#8bc34a', 38);
        burst(this.parts, f.x, basketY, 12, ['#556b2f','#8b8000','#4a3728'], 200, f.r, 0.6, 0.85);
        zNoiseBurst(0.2, 0.3, 'sawtooth', 120, {to:60, att:0.03, pan: f.x/W*2-1});
      } else {
        this.combo[pIdx]++;
        if(this.combo[pIdx] > this.maxCombo[pIdx]) this.maxCombo[pIdx] = this.combo[pIdx];
        const mult  = this.combo[pIdx] >= 5 ? 2 : this.combo[pIdx] >= 3 ? 1.5 : 1;
        const earn  = Math.round(pts * mult);
        this.score[pIdx] += earn;
        this.caught[pIdx]++;
        this.basketGlow[pIdx] = 1;
        const comboStr = this.combo[pIdx] >= 3 ? ` x${this.combo[pIdx]}!` : '';
        const col = f.type.id === 'golden' ? '#ffd700' : pts >= 8 ? '#ff8c00' : pts >= 5 ? '#ff5a8a' : '#7ecb20';
        pop(this.pops, f.x, basketY - 20, '+' + earn + comboStr, col, pts >= 8 ? 52 : 38);
        burst(this.parts, f.x, basketY, pts >= 8 ? 20 : 10, [f.type.col, f.type.col2, '#fff'], 220, f.r, 0.6, 0.85);
        const freq = 300 + pts * 30;
        zTone(freq, 0.12, 'sine', 0.4, {to: freq * 1.5, att:0.01, pan: f.x/W*2-1});
        if(pts >= 8) zTone(freq*1.5, 0.08, 'sine', 0.25, {delay:0.05, att:0.01});
      }
    }
  },

  _endGame(){
    this.state = 'over';
    // personal best
    for(let p = 0; p < (this.p2 ? 2 : 1); p++){
      const key = 'fruitbasket_best' + (p > 0 ? '_p2' : '');
      const prev = store.get(key, 0);
      if(this.score[p] > prev){ store.set(key, this.score[p]); }
    }
    // coins
    const totalScore = this.score[0] + (this.p2 ? this.score[1] : 0);
    earnCoins(Math.floor(totalScore / 10));
    this.btns = [];
    this.btns.push(new HoverButton(W/2, H - 110, 260, 54, '🔄 Play Again', () => this._startGame(this.mode, this.dur, this.p2)));
    this.btns.push(new HoverButton(W/2, H -  50, 260, 54, '🏠 Menu',       () => go('menu')));
  },

  // ── draw ────────────────────────────────────────────────────────────
  draw(){
    // animated gradient background
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1a2a1a');
    g.addColorStop(1, '#0a1a2a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    if(this.state === 'menu'){ this._drawMenu(); return; }

    // screen shake
    if(this.shake > 0.01){
      const sx = (Math.random()-0.5) * this.shake * 18;
      const sy = (Math.random()-0.5) * this.shake * 10;
      ctx.save(); ctx.translate(sx, sy);
    }

    this._drawFruits();
    this._drawBaskets();
    drawPops(this.pops);
    drawParts(this.parts);
    this._drawHUD();

    if(this.shake > 0.01) ctx.restore();

    if(this.state === 'over') this._drawOver();
  },

  _drawMenu(){
    // title
    ctx.save();
    text('🧺 FRUIT BASKET', W/2, 120, 60, '#ffd700', 'center', 700);
    text('Hold both hands out like a basket to catch fruits!', W/2, 190, 24, '#a0d080', 'center');
    text('Different fruits score differently. Avoid rotten ones!', W/2, 220, 22, '#80b060', 'center');

    // fruit guide row
    const show = [FB_FRUITS[0], FB_FRUITS[2], FB_FRUITS[3], FB_FRUITS[5], FB_FRUITS[6], FB_FRUITS[7]];
    const sx = W/2 - show.length * 70 / 2 + 35;
    for(let i=0;i<show.length;i++){
      const ft = show[i];
      const fx = sx + i * 70, fy = 300;
      ctx.fillStyle = ft.col;
      ctx.beginPath(); ctx.arc(fx, fy, 26, 0, TAU); ctx.fill();
      text(ft.label, fx, fy + 8, 26, '#fff', 'center');
      text((ft.pts > 0 ? '+' : '') + ft.pts, fx, fy + 44, 20, ft.pts < 0 ? '#ff5a5a' : '#c8ff78', 'center', 700);
    }
    ctx.restore();

    drawButtons(this.btns);
  },

  _drawFruits(){
    for(const f of this.fruits){
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      const r = f.r;
      // shadow
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.ellipse(0, r*0.7, r*0.8, r*0.3, 0, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1;

      if(f.rotten){
        // rotten: dark splotchy circle
        ctx.fillStyle = f.type.col;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = f.type.col2;
        ctx.beginPath(); ctx.arc(r*0.2, -r*0.2, r*0.5, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
        text(f.type.label, 0, r*0.4, r*1.4, '', 'center');
      } else {
        // normal fruit: colored circle with highlight
        ctx.fillStyle = f.type.col;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
        // highlight
        ctx.globalAlpha = 0.4;
        ctx.fillStyle = f.type.col2;
        ctx.beginPath(); ctx.arc(-r*0.25, -r*0.3, r*0.42, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
        text(f.type.label, 0, r*0.4, r*1.5, '', 'center');
      }
      ctx.restore();
    }
  },

  _drawBaskets(){
    const cs = cursors();
    if(!cs || cs.length < 1) return;

    for(let pIdx = 0; pIdx < (this.p2 ? 2 : 1); pIdx++){
      const pcs = this.p2 ? cs.filter(c => pIdx===0 ? c.x < W/2 : c.x >= W/2) : cs;
      if(pcs.length < 2) continue;

      let lx = Infinity, rx = -Infinity, ly = 0, ry = 0;
      for(const c of pcs){
        if(c.x < lx){ lx = c.x; ly = c.y; }
        if(c.x > rx){ rx = c.x; ry = c.y; }
      }
      if(rx - lx < 30) continue;

      const glow = this.basketGlow[pIdx];
      const col  = glow > 0.1 ? `rgba(255,230,80,${0.3 + glow*0.5})` : 'rgba(180,230,255,0.25)';
      const lineCol = glow > 0.1 ? '#ffd700' : '#7ec8ff';

      // draw basket arc between hands
      ctx.save();
      ctx.strokeStyle = lineCol;
      ctx.lineWidth   = 5 + glow * 4;
      ctx.lineCap     = 'round';
      ctx.shadowColor = lineCol;
      ctx.shadowBlur  = 12 + glow * 20;

      // draw hand-to-hand line (the basket rim)
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.quadraticCurveTo((lx+rx)/2, Math.max(ly, ry) + (rx-lx)*0.15, rx, ry);
      ctx.stroke();

      // vertical lines down from each hand (basket sides)
      ctx.lineWidth = 3 + glow * 2;
      ctx.globalAlpha = 0.6;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly + 30); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx, ry + 30); ctx.stroke();

      // fill glow area
      ctx.globalAlpha = 0.07 + glow * 0.12;
      ctx.fillStyle   = col;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.quadraticCurveTo((lx+rx)/2, Math.max(ly,ry) + (rx-lx)*0.15, rx, ry);
      ctx.lineTo(rx, ry + 30); ctx.lineTo(lx, ly + 30); ctx.closePath(); ctx.fill();

      ctx.restore();

      // hand dots
      for(const c of pcs){
        ctx.save();
        ctx.fillStyle = glow > 0.1 ? '#ffd700' : '#7ec8ff';
        ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.arc(c.x, c.y, 10, 0, TAU); ctx.fill();
        ctx.restore();
      }
    }
  },

  _drawHUD(){
    const timeLeft = this.mode === 'timed' ? Math.max(0, this.dur - this.t) : this.t;
    const urgent   = this.mode === 'timed' && timeLeft <= 10;

    if(this.p2){
      // two HUDs
      for(let p = 0; p < 2; p++){
        const cx = p === 0 ? W/4 : 3*W/4;
        const col = p === 0 ? '#4db8ff' : '#ff8a3d';
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        roundRect(cx - 120, 10, 240, 60, 12); ctx.fill();
        text('P' + (p+1) + '  ' + this.score[p], cx, 48, 32, col, 'center', 700);
        if(this.combo[p] >= 3) text('🔥 x' + this.combo[p], cx, 78, 22, '#ffd23f', 'center', 700);
        ctx.restore();
      }
    } else {
      // single HUD bar
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      roundRect(W/2 - 200, 10, 400, 60, 14); ctx.fill();
      text(this.score[0] + ' pts', W/2, 48, 36, '#ffd700', 'center', 700);
      if(this.combo[0] >= 3) text('🔥 COMBO x' + this.combo[0], W/2, 76, 22, '#ff8c00', 'center', 700);
      ctx.restore();
    }

    // timer / elapsed
    if(this.mode === 'timed'){
      const tcol = urgent ? (Math.floor(this.t * 2) % 2 === 0 ? '#ff4444' : '#ff8888') : '#c8c8c8';
      text(Math.ceil(timeLeft) + 's', W - 70, 50, 36, tcol, 'center', 700);
    } else {
      text(Math.floor(this.t) + 's', W - 70, 50, 32, '#888', 'center');
    }

    // hint
    if(this.t < 4){
      ctx.globalAlpha = Math.min(1, Math.max(0, (4 - this.t) * 0.8));
      text('Hold both hands out wide to form a basket!', W/2, H - 40, 24, '#a0d080', 'center');
      ctx.globalAlpha = 1;
    }
  },

  _drawOver(){
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, 0, W, H);

    text('🎉 GAME OVER!', W/2, H/2 - 180, 56, '#ffd700', 'center', 700);

    if(this.p2){
      for(let p=0;p<2;p++){
        const cx = p===0 ? W/3 : 2*W/3;
        const col = p===0 ? '#4db8ff' : '#ff8a3d';
        text('P'+(p+1), cx, H/2 - 100, 30, col, 'center', 700);
        text(this.score[p] + ' pts', cx, H/2 - 60, 44, col, 'center', 700);
        text(this.caught[p] + ' caught', cx, H/2 - 10, 24, '#c8ff78', 'center');
        text('Best combo: x' + this.maxCombo[p], cx, H/2 + 22, 22, '#ffd23f', 'center');
        const best = store.get('fruitbasket_best' + (p>0?'_p2':''), 0);
        if(this.score[p] >= best) text('⭐ NEW BEST!', cx, H/2 + 52, 24, '#ffd700', 'center', 700);
      }
      const winner = this.score[0] > this.score[1] ? 'P1 Wins!' : this.score[1] > this.score[0] ? 'P2 Wins!' : 'Draw!';
      text(winner, W/2, H/2 + 90, 40, '#fff', 'center', 700);
    } else {
      text(this.score[0] + ' pts', W/2, H/2 - 100, 60, '#ffd700', 'center', 700);
      text(this.caught[0] + ' fruits caught', W/2, H/2 - 30, 28, '#c8ff78', 'center');
      text('Best combo: x' + this.maxCombo[0], W/2, H/2 + 8, 24, '#ffd23f', 'center');
      const best = store.get('fruitbasket_best', 0);
      if(this.score[0] >= best){
        text('⭐ NEW PERSONAL BEST!', W/2, H/2 + 46, 28, '#ffd700', 'center', 700);
      } else {
        text('Best: ' + best, W/2, H/2 + 46, 24, '#888', 'center');
      }
    }

    drawPops(this.pops);
    drawParts(this.parts);
    drawButtons(this.btns);
    ctx.restore();
  },
};
