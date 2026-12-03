/* =====================================================================
   GRAVITY FLIP  —  Endless runner with flippable gravity
   Character auto-runs forward. Gravity pulls to floor OR ceiling.
   Left arm UP  → flip gravity to ceiling (player sticks to ceiling)
   Right arm UP → flip gravity to floor   (player sticks to floor)
   Both arms UP → "zero-G" float slowly back to center
   Obstacles: spikes from floor/ceiling, pillars with gaps, moving lasers.
   Speed increases. 3 lives. Survive as long as possible.
   ===================================================================== */

// ── obstacle types ────────────────────────────────────────────────────
// 'spike_floor'  — spikes from bottom: instant kill if gravity=floor
// 'spike_ceil'   — spikes from ceiling: instant kill if gravity=ceil
// 'pillar'       — gap you must pass through (top+bottom block, random gap pos)
// 'laser'        — horizontal beam that pulses on/off; must time the flip
// 'double'       — spikes on both floor AND ceiling simultaneously

const GV_LANE_FLOOR = 0;   // gravity state: on floor
const GV_LANE_CEIL  = 1;   // gravity state: on ceiling

function drawGravIcon(x, y, s){
  ctx.save(); ctx.translate(x, y);
  // dark bg
  ctx.fillStyle = '#1a0a2e';
  ctx.beginPath(); ctx.arc(0, 0, s*0.5, 0, TAU); ctx.fill();
  // character
  const u = s * 0.09;
  // flip arrow indicators
  ctx.fillStyle = '#a855f7';
  ctx.beginPath(); ctx.moveTo(-s*0.3, -s*0.08); ctx.lineTo(-s*0.1, -s*0.28); ctx.lineTo(0, -s*0.08); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath(); ctx.moveTo(s*0.3, s*0.08); ctx.lineTo(s*0.1, s*0.28); ctx.lineTo(0, s*0.08); ctx.closePath(); ctx.fill();
  // runner body
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(0, 0, u*1.2, 0, TAU); ctx.fill();
  ctx.fillStyle = '#a855f7';
  ctx.fillRect(-u*0.6, 0, u*1.2, u*2);
  ctx.restore();
}

// ── scene ─────────────────────────────────────────────────────────────
scenes.gravity = {
  game: true,
  ownCursors: true,
  music: 'action',

  enter(){
    this.state   = 'menu';
    this.pops    = [];
    this.parts   = [];
    this.btns    = [];
    this._buildMenu();
  },

  _initGame(){
    // Player position: x is fixed on screen, y moves with gravity
    this.grav      = GV_LANE_FLOOR;   // current gravity state
    this.gravT     = 0;               // time in current gravity
    this.playerY   = 0;               // 0=floor, 1=ceiling, 0..1 = mid-flip
    this.targetY   = 0;               // where gravity is pulling
    this.velY      = 0;               // vertical velocity during flip
    this.flipCool  = 0;               // prevent double-flip spam
    this.zeroG     = false;           // both arms up = float
    this.zeroGY    = 0.5;            // y during zero-G (0=floor, 1=ceil)

    this.lives     = 3;
    this.score     = 0;
    this.t         = 0;
    this.speed     = 320;            // px/s — world scroll speed
    this.dist      = 0;             // total distance scrolled (px)

    this.obstacles = [];
    this.nextObstX = W * 1.2;       // x position to spawn next obstacle
    this.nextGap   = this._pickGap();

    this.hurtT     = 0;
    this.flashCol  = '#ff0000';
    this.leanL     = 0;             // smoothed left wrist height
    this.leanR     = 0;             // smoothed right wrist height
    this.lastGrav  = -1;            // for flip sound

    this.trail     = [];            // player trail particles
    this.trailT    = 0;

    // parallax bg layers
    this.bg1X = 0;   // far bg (slow)
    this.bg2X = 0;   // mid bg (medium)

    this.pops  = [];
    this.parts = [];

    // spawn initial obstacles a bit ahead
    this._spawnObstacles();
  },

  _pickGap(){ return rand(W * 1.4, W * 2.0); },

  _buildMenu(){
    this.btns = [];
    this.btns.push(new HoverButton(W/2, H/2 + 30,  300, 56, '⚡  Start Running!', () => this._startGame()));
    this.btns.push(new HoverButton(W/2, H/2 + 100, 300, 56, '🏠  Back to Menu',   () => go('menu')));
  },

  _startGame(){
    this._initGame();
    this.state = 'play';
    this.btns  = [];
  },

  exit(){ this.btns = []; },

  keys(k){
    if(k === 'Escape'){ if(this.state==='play') this.state='menu'; else go('menu'); }
  },

  // ── update ────────────────────────────────────────────────────────
  update(dt){
    if(this.state !== 'play'){
      updateButtons(this.btns, dt, sceneT);
      stepPops(this.pops, dt);
      stepParts(this.parts, dt);
      return;
    }

    this.t     += dt;
    this.score  = Math.floor(this.t * 15 + this.lives * 30);
    this.speed  = 320 + this.t * 5;   // ramp up gradually
    this.dist  += this.speed * dt;
    this.hurtT  = Math.max(0, this.hurtT - dt * 3.5);
    this.flipCool = Math.max(0, this.flipCool - dt);

    // ── arm detection ────────────────────────────────────────────
    const ex = I.ex;
    let wly = 0, wry = 0;
    if(ex && ex.length > 4){
      const f = exF(ex);
      // wly/wry: positive = wrist below shoulder, negative = wrist above shoulder
      // We want "arm raised" = wrist high above shoulder = negative wly/wry
      wly = f.wly;   // left wrist (negative = raised)
      wry = f.wry;   // right wrist (negative = raised)
    }
    // smooth input
    this.leanL += (wly - this.leanL) * Math.min(1, dt * 10);
    this.leanR += (wry - this.leanR) * Math.min(1, dt * 10);

    const leftUp  = this.leanL < -0.25;   // left arm raised
    const rightUp = this.leanR < -0.25;   // right arm raised

    this.zeroG = leftUp && rightUp;

    if(!this.zeroG && this.flipCool <= 0){
      let newGrav = this.grav;
      if(leftUp  && !rightUp) newGrav = GV_LANE_CEIL;
      if(rightUp && !leftUp)  newGrav = GV_LANE_FLOOR;

      if(newGrav !== this.grav){
        this.grav    = newGrav;
        this.targetY = newGrav === GV_LANE_CEIL ? 1 : 0;
        this.flipCool = 0.18;   // brief cooldown to prevent flicker
        // flip sound
        const freq = newGrav === GV_LANE_CEIL ? 440 : 280;
        zTone(freq, 0.08, 'sine', 0.3, {to: freq * 1.4, att:0.01});
      }
    }

    // ── player Y physics ─────────────────────────────────────────
    if(this.zeroG){
      // float slowly to center
      this.velY += (0.5 - this.playerY) * 6 * dt;
      this.velY *= 0.92;
    } else {
      const gravDir = this.targetY - this.playerY;
      this.velY += gravDir * 14 * dt;
      this.velY *= 0.88;
    }
    this.playerY = clamp(this.playerY + this.velY * dt * 4, 0, 1);

    // snap to edges when very close
    if(!this.zeroG){
      if(this.targetY === 0 && this.playerY < 0.04){ this.playerY = 0; this.velY = 0; }
      if(this.targetY === 1 && this.playerY > 0.96){ this.playerY = 1; this.velY = 0; }
    }

    // ── parallax background scroll ───────────────────────────────
    this.bg1X -= this.speed * 0.2 * dt;
    this.bg2X -= this.speed * 0.5 * dt;

    // ── obstacle scroll ──────────────────────────────────────────
    for(const o of this.obstacles) o.x -= this.speed * dt;

    // remove off-screen obstacles
    for(let i = this.obstacles.length-1; i>=0; i--){
      if(this.obstacles[i].x < -300) this.obstacles.splice(i,1);
    }

    // spawn new obstacles
    // find rightmost x
    let rightX = W;
    for(const o of this.obstacles) if(o.x > rightX) rightX = o.x;
    if(rightX < W + 400) this._spawnObstacles();

    // ── trail ────────────────────────────────────────────────────
    this.trailT += dt;
    if(this.trailT > 0.04){
      this.trailT = 0;
      const px = W * 0.22, py = this._playerScreenY();
      this.trail.push({ x:px, y:py, life:1 });
    }
    for(let i=this.trail.length-1;i>=0;i--){
      this.trail[i].life -= dt * 4;
      if(this.trail[i].life <= 0) this.trail.splice(i,1);
    }

    // ── collision ────────────────────────────────────────────────
    const px = W * 0.22;
    const py = this._playerScreenY();
    const PR = H * 0.038;   // player hitbox radius

    for(const o of this.obstacles){
      if(this._hitObstacle(o, px, py, PR)){
        this._getHit(o, px, py); break;
      }
    }

    stepPops(this.pops, dt);
    stepParts(this.parts, dt);
  },

  _playerScreenY(){
    // playerY 0=floor, 1=ceiling → screen Y
    const floorY = H * 0.88;
    const ceilY  = H * 0.12;
    return floorY + (ceilY - floorY) * this.playerY;
  },

  _spawnObstacles(){
    // find current rightmost x to chain from
    let startX = W * 1.3;
    for(const o of this.obstacles) if(o.x + (o.w||0) > startX) startX = o.x + (o.w||0) + 60;

    const gap = this.nextGap;
    // pick obstacle type based on time survived
    const types = this.t < 15 ? ['spike_floor','pillar'] :
                  this.t < 35 ? ['spike_floor','spike_ceil','pillar','pillar'] :
                                ['spike_floor','spike_ceil','pillar','double','laser'];
    const type = pick(types);
    this._addObstacle(type, startX);
    this.nextGap = this._pickGap();
  },

  _addObstacle(type, x){
    const floorY = H * 0.88;
    const ceilY  = H * 0.12;
    const spikeH = H * 0.1;

    if(type === 'spike_floor'){
      // row of spikes from floor
      const count = Math.floor(rand(2, 5));
      const sw = H * 0.065;
      for(let i=0;i<count;i++){
        this.obstacles.push({ type, x: x + i*sw*1.1, y: floorY, w:sw, h:spikeH, col:'#8b8b8b', col2:'#c8c8d8' });
      }
    } else if(type === 'spike_ceil'){
      const count = Math.floor(rand(2, 5));
      const sw = H * 0.065;
      for(let i=0;i<count;i++){
        this.obstacles.push({ type, x: x + i*sw*1.1, y: ceilY, w:sw, h:spikeH, col:'#8b4ba0', col2:'#c88af0' });
      }
    } else if(type === 'double'){
      // spikes on both floor and ceiling — must be in middle (use zero-G)
      const sw = H * 0.065;
      const count = Math.floor(rand(2, 3));
      for(let i=0;i<count;i++){
        this.obstacles.push({ type:'spike_floor', x: x + i*sw*1.1, y: floorY, w:sw, h:spikeH, col:'#8b8b8b', col2:'#c8c8d8' });
        this.obstacles.push({ type:'spike_ceil',  x: x + i*sw*1.1, y: ceilY,  w:sw, h:spikeH, col:'#8b4ba0', col2:'#c88af0' });
      }
    } else if(type === 'pillar'){
      // gap in middle at random height
      const totalH = floorY - ceilY;
      const gapH   = totalH * rand(0.28, 0.42);
      const gapTop = ceilY + rand(totalH * 0.1, totalH * 0.6 - gapH);
      const pw     = H * 0.07;
      this.obstacles.push({
        type:'pillar', x, w:pw,
        topY: ceilY, topH: gapTop - ceilY,
        botY: gapTop + gapH, botH: floorY - (gapTop + gapH),
        col:'#1a3a5a', col2:'#2a5a8a', gapTop, gapBot: gapTop + gapH,
      });
    } else if(type === 'laser'){
      // horizontal laser at a fixed Y, pulses on/off
      const midY = H * rand(0.3, 0.7);
      this.obstacles.push({
        type:'laser', x: x - 40, w: W * 0.08,
        y: midY, h: H * 0.025,
        onTime: rand(0.5, 0.9), offTime: rand(0.4, 0.8),
        phase: rand(0, 2),   // start phase offset
        col:'#ff4444',
      });
    }
  },

  _hitObstacle(o, px, py, PR){
    if(o.type === 'spike_floor'){
      // spikes from floor: triangle, top at y-h
      const tipY = o.y - o.h;
      return px > o.x - 2 && px < o.x + o.w + 2 && py + PR > tipY && py + PR < o.y + 4;
    }
    if(o.type === 'spike_ceil'){
      const tipY = o.y + o.h;
      return px > o.x - 2 && px < o.x + o.w + 2 && py - PR < tipY && py - PR > o.y - 4;
    }
    if(o.type === 'pillar'){
      if(px + PR < o.x || px - PR > o.x + o.w) return false;
      // top block: ceilY to gapTop
      if(py - PR < o.gapTop && py + PR > o.topY) return true;
      // bottom block: gapBot to floorY
      if(py + PR > o.gapBot && py - PR < o.botY + o.botH) return true;
      return false;
    }
    if(o.type === 'laser'){
      const on = this._laserOn(o);
      if(!on) return false;
      return px + PR > o.x && px - PR < o.x + o.w && py + PR > o.y - o.h/2 && py - PR < o.y + o.h/2;
    }
    return false;
  },

  _laserOn(o){
    const cycle = o.onTime + o.offTime;
    const phase = ((sceneT + o.phase) % cycle);
    return phase < o.onTime;
  },

  _getHit(o, px, py){
    if(this.hurtT > 0.5) return;   // already hurt
    this.lives--;
    this.hurtT = 1.0;
    pop(this.pops, px, py - 40, '💢 HIT!', '#ff4444', 46);
    burst(this.parts, px, py, 18, ['#ff4444','#ff8800','#fff'], 280, 20, 0.7, 0.9);
    zNoiseBurst(0.2, 0.5, 'sawtooth', 160, {to:60, att:0.02});
    if(this.lives <= 0) this._endGame();
  },

  _endGame(){
    this.state = 'over';
    const best = store.get('gravity_best', 0);
    if(this.score > best) store.set('gravity_best', this.score);
    earnCoins(Math.floor(this.score / 15));
    burst(this.parts, W/2, H/2, 50, ['#a855f7','#38bdf8','#ffd700','#fff'], 420, 30, 1.2, 0.9);
    this.btns = [];
    this.btns.push(new HoverButton(W/2, H - 110, 260, 54, '🔄 Try Again', () => this._startGame()));
    this.btns.push(new HoverButton(W/2, H -  50, 260, 54, '🏠 Menu',      () => go('menu')));
  },

  // ── draw ──────────────────────────────────────────────────────────
  draw(){
    this._drawBg();

    if(this.state === 'menu'){ this._drawMenu(); return; }

    // hurt flash
    if(this.hurtT > 0.05){
      ctx.fillStyle = `rgba(255,0,0,${this.hurtT * 0.28})`;
      ctx.fillRect(0, 0, W, H);
    }

    this._drawFloorCeiling();
    this._drawObstacles();
    this._drawTrail();
    this._drawPlayer();
    this._drawArmGuide();
    drawPops(this.pops);
    drawParts(this.parts);
    this._drawHUD();

    if(this.state === 'over') this._drawOver();
  },

  _drawBg(){
    // deep space gradient
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0a0018');
    g.addColorStop(0.5, '#120a28');
    g.addColorStop(1, '#0a0018');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // parallax star layers
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    const starSeeds = [17,31,53,67,89,113,137,151,173,193,211,229,251];
    for(let i=0;i<starSeeds.length;i++){
      const sx = ((starSeeds[i]*137 + (this.state==='play'?this.bg1X:0)) % W + W) % W;
      const sy = (starSeeds[i] * 73) % H;
      ctx.beginPath(); ctx.arc(sx, sy, 1 + (i%3)*0.5, 0, TAU); ctx.fill();
    }
    for(let i=0;i<8;i++){
      const sx = (([43,79,101,127,163,197,223,241][i]*173 + (this.state==='play'?this.bg2X:0)*1.4) % W + W) % W;
      const sy = ([43,79,101,127,163,197,223,241][i] * 97) % H;
      ctx.fillStyle = `rgba(168,85,247,${0.3+i*0.04})`;
      ctx.beginPath(); ctx.arc(sx, sy, 1.5, 0, TAU); ctx.fill();
    }
    ctx.restore();
  },

  _drawFloorCeiling(){
    const floorY = H * 0.88;
    const ceilY  = H * 0.12;

    // floor
    const fg = ctx.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, '#1a3a1a'); fg.addColorStop(1, '#0a1a0a');
    ctx.fillStyle = fg; ctx.fillRect(0, floorY, W, H - floorY);
    // floor edge glow
    ctx.save();
    ctx.shadowColor = '#38ff7a'; ctx.shadowBlur = 20;
    ctx.strokeStyle = '#38ff7a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, floorY); ctx.lineTo(W, floorY); ctx.stroke();
    ctx.restore();

    // ceiling
    const cg = ctx.createLinearGradient(0, 0, 0, ceilY);
    cg.addColorStop(0, '#1a0a3a'); cg.addColorStop(1, '#2a1050');
    ctx.fillStyle = cg; ctx.fillRect(0, 0, W, ceilY);
    ctx.save();
    ctx.shadowColor = '#a855f7'; ctx.shadowBlur = 20;
    ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, ceilY); ctx.lineTo(W, ceilY); ctx.stroke();
    ctx.restore();
  },

  _drawObstacles(){
    for(const o of this.obstacles){
      if(o.type === 'spike_floor' || o.type === 'spike_ceil'){
        const fromFloor = o.type === 'spike_floor';
        ctx.save();
        ctx.shadowColor = o.col2; ctx.shadowBlur = 10;
        ctx.fillStyle = o.col;
        ctx.beginPath();
        if(fromFloor){
          ctx.moveTo(o.x, o.y);
          ctx.lineTo(o.x + o.w/2, o.y - o.h);
          ctx.lineTo(o.x + o.w, o.y);
        } else {
          ctx.moveTo(o.x, o.y);
          ctx.lineTo(o.x + o.w/2, o.y + o.h);
          ctx.lineTo(o.x + o.w, o.y);
        }
        ctx.closePath(); ctx.fill();
        // highlight
        ctx.globalAlpha = 0.5; ctx.fillStyle = o.col2;
        ctx.beginPath();
        if(fromFloor){
          ctx.moveTo(o.x + o.w*0.35, o.y);
          ctx.lineTo(o.x + o.w/2, o.y - o.h * 0.9);
          ctx.lineTo(o.x + o.w*0.5, o.y);
        } else {
          ctx.moveTo(o.x + o.w*0.35, o.y);
          ctx.lineTo(o.x + o.w/2, o.y + o.h * 0.9);
          ctx.lineTo(o.x + o.w*0.5, o.y);
        }
        ctx.closePath(); ctx.fill();
        ctx.restore();

      } else if(o.type === 'pillar'){
        ctx.save();
        ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 14;
        // top block
        const topGrad = ctx.createLinearGradient(o.x, 0, o.x+o.w, 0);
        topGrad.addColorStop(0, o.col); topGrad.addColorStop(1, o.col2);
        ctx.fillStyle = topGrad;
        ctx.fillRect(o.x, o.topY, o.w, o.topH);
        // bottom block
        ctx.fillRect(o.x, o.botY, o.w, o.botH);
        // gap highlight edges
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(o.x, o.gapTop); ctx.lineTo(o.x+o.w, o.gapTop); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(o.x, o.gapBot); ctx.lineTo(o.x+o.w, o.gapBot); ctx.stroke();
        ctx.restore();

      } else if(o.type === 'laser'){
        const on = this._laserOn(o);
        const cycle = o.onTime + o.offTime;
        const phase = ((sceneT + o.phase) % cycle);
        // pulsing alpha
        const alpha = on ? 0.7 + 0.3*Math.sin(sceneT*18) : 0.15 + 0.1*Math.abs(Math.sin(sceneT*4));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.shadowColor = o.col; ctx.shadowBlur = on ? 30 : 8;
        ctx.fillStyle = on ? o.col : '#884444';
        ctx.fillRect(o.x, o.y - o.h/2, o.w, o.h);
        // core bright line
        if(on){
          ctx.fillStyle = '#ffaaaa';
          ctx.fillRect(o.x, o.y - o.h*0.15, o.w, o.h*0.3);
        }
        ctx.restore();
        // countdown warning flash when about to turn on
        if(!on && (o.offTime - phase + o.onTime) < 0.4){
          ctx.save();
          ctx.globalAlpha = 0.3;
          ctx.fillStyle = '#ff4444';
          ctx.fillRect(o.x, o.y - o.h*2, o.w, o.h*4);
          ctx.restore();
        }
      }
    }
  },

  _drawTrail(){
    for(const t of this.trail){
      const alpha = t.life * 0.6;
      const r = H * 0.03 * t.life;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = this.grav === GV_LANE_CEIL ? '#a855f7' : '#38bdf8';
      ctx.beginPath(); ctx.arc(t.x, t.y, r, 0, TAU); ctx.fill();
      ctx.restore();
    }
  },

  _drawPlayer(){
    const px  = W * 0.22;
    const py  = this._playerScreenY();
    const PR  = H * 0.038;
    const isFlipped = this.playerY > 0.5;
    const col = this.grav === GV_LANE_CEIL ? '#a855f7' : '#38bdf8';
    const col2 = this.zeroG ? '#ffd700' : col;

    ctx.save();
    ctx.translate(px, py);
    if(isFlipped) ctx.scale(1, -1);  // flip sprite when on ceiling

    // glow
    ctx.shadowColor = col2; ctx.shadowBlur = 22 + 8*Math.sin(sceneT*6);

    // body (rounded rect)
    const u = PR;
    ctx.fillStyle = this.hurtT > 0.3 ? '#ff4444' : '#fff';
    ctx.beginPath(); ctx.arc(0, -u*0.3, u*0.6, 0, TAU); ctx.fill(); // head
    ctx.fillStyle = col2;
    ctx.beginPath(); ctx.roundRect(-u*0.55, -u*0.1, u*1.1, u*1.6, u*0.2); ctx.fill(); // body
    // legs (animated run cycle)
    const phase = this.t * 8;
    ctx.strokeStyle = col2; ctx.lineWidth = u*0.35; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-u*0.2, u*1.5); ctx.lineTo(-u*0.5 + Math.sin(phase)*u*0.4, u*2.3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo( u*0.2, u*1.5); ctx.lineTo( u*0.5 + Math.sin(phase+Math.PI)*u*0.4, u*2.3); ctx.stroke();
    // arms swing opposite
    ctx.lineWidth = u*0.28;
    ctx.beginPath(); ctx.moveTo(-u*0.5, u*0.4); ctx.lineTo(-u*1.1 + Math.sin(phase+Math.PI)*u*0.3, u*1.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo( u*0.5, u*0.4); ctx.lineTo( u*1.1 + Math.sin(phase)*u*0.3, u*1.1); ctx.stroke();
    // visor eyes
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-u*0.22, -u*0.35, u*0.14, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc( u*0.22, -u*0.35, u*0.14, 0, TAU); ctx.fill();
    ctx.fillStyle = col; // pupil
    ctx.beginPath(); ctx.arc(-u*0.22, -u*0.32, u*0.07, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc( u*0.22, -u*0.32, u*0.07, 0, TAU); ctx.fill();

    ctx.restore();
  },

  _drawArmGuide(){
    if(!I.ex || I.ex.length === 0) return;

    // show which arm controls which gravity — small UI hint near player
    const px = W * 0.22;
    const py = H * 0.5;
    const leftUp  = this.leanL < -0.25;
    const rightUp = this.leanR < -0.25;

    // left arm indicator (ceiling = purple)
    ctx.save();
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = leftUp ? '#a855f7' : 'rgba(168,85,247,0.3)';
    ctx.shadowColor = '#a855f7'; ctx.shadowBlur = leftUp ? 16 : 0;
    // up arrow for ceiling
    const ax = px - 90, ay = H * 0.5;
    ctx.beginPath(); ctx.moveTo(ax, ay-24); ctx.lineTo(ax-14, ay); ctx.lineTo(ax+14, ay); ctx.closePath(); ctx.fill();
    text('L arm', ax, ay+22, 16, leftUp?'#a855f7':'#664477', 'center');
    text('ceiling', ax, ay+40, 14, leftUp?'#c884f7':'#443355', 'center');

    // right arm indicator (floor = blue)
    ctx.fillStyle = rightUp ? '#38bdf8' : 'rgba(56,189,248,0.3)';
    ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = rightUp ? 16 : 0;
    const bx = px + 90, by = H * 0.5;
    ctx.beginPath(); ctx.moveTo(bx, by+24); ctx.lineTo(bx-14, by); ctx.lineTo(bx+14, by); ctx.closePath(); ctx.fill();
    text('R arm', bx, by-30, 16, rightUp?'#38bdf8':'#1a5a77', 'center');
    text('floor', bx, by-12, 14, rightUp?'#78d8ff':'#1a4455', 'center');

    ctx.restore();
  },

  _drawHUD(){
    // hearts
    const heartStr = '❤️'.repeat(this.lives) + '🖤'.repeat(Math.max(0, 3 - this.lives));
    text(heartStr, W/2, 44, 36, '#fff', 'center');
    // score
    text(this.score, W - 80, 44, 32, '#ffd700', 'center', 700);
    text('score', W - 80, 70, 18, '#888', 'center');
    // time
    text(Math.floor(this.t) + 's', 70, 44, 32, '#a0a0ff', 'center', 700);
    text('time', 70, 70, 18, '#888', 'center');

    // gravity state indicator
    const gcol = this.zeroG ? '#ffd700' : (this.grav === GV_LANE_CEIL ? '#a855f7' : '#38bdf8');
    const gtxt = this.zeroG ? '◆ ZERO-G' : (this.grav === GV_LANE_CEIL ? '▲ CEILING' : '▼ FLOOR');
    text(gtxt, W/2, H - 40, 24, gcol, 'center', 700);

    // speed indicator
    const spLv = Math.floor((this.speed - 320) / 50) + 1;
    if(spLv > 2){
      text('⚡ Speed ' + spLv, W - 80, H - 40, 20, '#ff8800', 'center');
    }

    // instructions hint (early game)
    if(this.t < 5){
      ctx.globalAlpha = Math.min(1, (5-this.t)*0.6);
      text('Raise LEFT arm → go to ceiling', W/2, H*0.5 - 60, 22, '#c884f7', 'center');
      text('Raise RIGHT arm → go to floor', W/2, H*0.5 + 60, 22, '#78d8ff', 'center');
      text('Both arms up → float!', W/2, H*0.5, 22, '#ffd700', 'center');
      ctx.globalAlpha = 1;
    }
  },

  _drawMenu(){
    text('🌀 GRAVITY FLIP', W/2, 130, 64, '#a855f7', 'center', 700);
    text('Control gravity with your arms!', W/2, 196, 28, '#c884f7', 'center');

    const iy = H * 0.42;
    // 3 instruction cards
    const cards = [
      { icon:'⬆️', arm:'Left arm UP',  txt:'Fly to ceiling', col:'#a855f7' },
      { icon:'⬇️', arm:'Right arm UP', txt:'Back to floor',  col:'#38bdf8' },
      { icon:'✨', arm:'Both arms UP', txt:'Float in zero-G', col:'#ffd700' },
    ];
    for(let i=0;i<cards.length;i++){
      const cx = W/2 + (i-1)*240;
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      roundRect(cx-100, iy-40, 200, 110, 14); ctx.fill();
      text(cards[i].icon, cx, iy+2, 32, '', 'center');
      text(cards[i].arm, cx, iy+42, 20, cards[i].col, 'center', 700);
      text(cards[i].txt, cx, iy+66, 18, '#aaa', 'center');
    }

    // obstacle preview
    text('Dodge spikes, pillars & lasers!', W/2, H*0.72, 22, '#ccc', 'center');

    drawButtons(this.btns);
  },

  _drawOver(){
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillRect(0,0,W,H);

    text('💀 GAME OVER', W/2, H/2 - 190, 60, '#a855f7', 'center', 700);

    const best = store.get('gravity_best', 0);
    const isNew = this.score >= best && this.score > 0;

    text(this.score + ' pts', W/2, H/2 - 110, 70, '#ffd700', 'center', 700);
    text('Survived: ' + Math.floor(this.t) + 's', W/2, H/2 - 40, 32, '#c8c8ff', 'center');

    if(isNew){
      text('⭐ NEW BEST!', W/2, H/2 + 10, 36, '#ffd700', 'center', 700);
    } else {
      text('Best: ' + best + ' pts', W/2, H/2 + 10, 28, '#888', 'center');
    }

    drawPops(this.pops);
    drawParts(this.parts);
    drawButtons(this.btns);
    ctx.restore();
  },
};
