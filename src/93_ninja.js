/* =====================================================================
   NINJA DODGE  —  Pure reflex game: lean to dodge flying projectiles
   Shurikens / arrows / fireballs fly left-right & right-left across screen.
   Player must lean body to dodge. No attacking. 3 lives. Speed increases.
   Game over after 3 hits. Personal best = score at time of death.
   ===================================================================== */

// ── projectile types ─────────────────────────────────────────────────
const NJ_PROJ = [
  { id:'shuriken', col:'#c8d8e8', col2:'#8898a8', label:'⭐', dmg:1, r:0.025, spins:true  },
  { id:'arrow',    col:'#c89b4a', col2:'#8b6914', label:'→',  dmg:1, r:0.018, spins:false },
  { id:'fireball', col:'#ff6a00', col2:'#ff0000', label:'🔥', dmg:1, r:0.032, spins:true  },
  { id:'axe',      col:'#aaa',    col2:'#777',    label:'🪓', dmg:1, r:0.028, spins:true  },
  { id:'bomb',     col:'#333',    col2:'#111',    label:'💣', dmg:2, r:0.038, spins:false },
];

function njDrawShuriken(x, y, r, rot){
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = '#c8d8e8'; ctx.strokeStyle = '#8898a8'; ctx.lineWidth = 1.5;
  for(let i=0;i<4;i++){
    ctx.save(); ctx.rotate(i * Math.PI / 2);
    ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(r*0.5, -r); ctx.lineTo(-r*0.5, -r); ctx.closePath();
    ctx.fill(); ctx.stroke(); ctx.restore();
  }
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0,0,r*0.2,0,TAU); ctx.fill();
  ctx.restore();
}

function njDrawArrow(x, y, r, fromLeft){
  ctx.save(); ctx.translate(x, y);
  if(!fromLeft) ctx.scale(-1, 1);
  ctx.strokeStyle = '#c89b4a'; ctx.lineWidth = r * 0.3;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-r*2, 0); ctx.lineTo(r*1.2, 0); ctx.stroke();
  ctx.fillStyle = '#8b6914';
  ctx.beginPath(); ctx.moveTo(r*2, 0); ctx.lineTo(r*0.8, -r*0.5); ctx.lineTo(r*0.8, r*0.5); ctx.closePath(); ctx.fill();
  // fletching
  ctx.strokeStyle = '#ff6b5a'; ctx.lineWidth = r*0.15;
  ctx.beginPath(); ctx.moveTo(-r*1.5, 0); ctx.lineTo(-r*2, -r*0.4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-r*1.5, 0); ctx.lineTo(-r*2,  r*0.4); ctx.stroke();
  ctx.restore();
}

function njDrawFireball(x, y, r, t){
  ctx.save(); ctx.translate(x, y);
  // core
  const g = ctx.createRadialGradient(0,0,0, 0,0,r);
  g.addColorStop(0, '#fff8e0'); g.addColorStop(0.4, '#ff8c00'); g.addColorStop(1, 'rgba(200,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0,0,r,0,TAU); ctx.fill();
  // flicker
  ctx.globalAlpha = 0.4 + 0.3*Math.sin(t*20);
  ctx.fillStyle = '#ffdd00'; ctx.beginPath(); ctx.arc(r*0.1, -r*0.1, r*0.5, 0, TAU); ctx.fill();
  ctx.restore();
}

function njDrawAxe(x, y, r, rot){
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = '#aaa'; ctx.strokeStyle = '#777'; ctx.lineWidth = 1;
  // handle
  ctx.fillStyle = '#8b5e3c'; ctx.fillRect(-r*0.1, 0, r*0.2, r*1.4);
  // head
  ctx.fillStyle = '#c0c0c0';
  ctx.beginPath(); ctx.moveTo(-r, -r*0.3); ctx.lineTo(r*0.2, -r*1.0); ctx.lineTo(r*0.2, r*0.4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#888'; ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();
}

// ── menu icon ─────────────────────────────────────────────────────────
function drawNinjaIcon(x, y, s){
  ctx.save(); ctx.translate(x, y);
  // background dark circle
  ctx.fillStyle = '#1a1a2e';
  ctx.beginPath(); ctx.arc(0, 0, s*0.5, 0, TAU); ctx.fill();
  // shuriken
  ctx.fillStyle = '#c8d8e8';
  for(let i=0;i<4;i++){
    ctx.save(); ctx.rotate(i*Math.PI/2 + sceneT);
    ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(s*0.12, -s*0.28); ctx.lineTo(-s*0.12, -s*0.28); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0,0,s*0.06,0,TAU); ctx.fill();
  // mask eyes
  ctx.fillStyle = '#ff4444';
  ctx.beginPath(); ctx.arc(-s*0.08, s*0.3, s*0.06, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc( s*0.08, s*0.3, s*0.06, 0, TAU); ctx.fill();
  ctx.restore();
}

// ── scene ─────────────────────────────────────────────────────────────
scenes.ninja = {
  game: true,
  ownCursors: true,
  music: 'action',

  enter(d = {}){
    this.state  = 'menu';
    this.projs  = [];
    this.pops   = [];
    this.parts  = [];
    this.btns   = [];
    this.lives  = 3;
    this.score  = 0;
    this.t      = 0;
    this.waveT  = 0;
    this.nextSpawn = 0;
    this.spawnInterval = 1.6;
    this.speed  = 1.0;
    this.hurtT  = 0;        // screen-flash on hit
    this.leanVal = 0;       // smoothed lean
    this.dodgeAnim = 0;     // dodge flash
    this.warningProjs = []; // upcoming projectile warnings
    this._buildMenu();
  },

  _buildMenu(){
    this.btns = [];
    const W2 = W/2;
    this.btns.push(new HoverButton(W2, H/2 + 20,  280, 56, '⚡  Start Dodging!', () => this._startGame()));
    this.btns.push(new HoverButton(W2, H/2 + 90,  280, 56, '🏠  Back to Menu',   () => go('menu')));
  },

  _startGame(){
    this.state  = 'play';
    this.projs  = [];
    this.pops   = [];
    this.parts  = [];
    this.btns   = [];
    this.lives  = 3;
    this.score  = 0;
    this.t      = 0;
    this.waveT  = 0;
    this.nextSpawn = 0.8;
    this.speed  = 1.0;
    this.hurtT  = 0;
    this.leanVal = 0;
    this.dodgeAnim = 0;
  },

  exit(){ this.btns = []; },

  keys(k){
    if(k === 'Escape'){ if(this.state==='play') this.state='menu'; else go('menu'); }
  },

  // ── update ──────────────────────────────────────────────────────────
  update(dt){
    if(this.state === 'menu'){ updateButtons(this.btns, dt, sceneT); stepPops(this.pops, dt); return; }
    if(this.state === 'over'){ updateButtons(this.btns, dt, sceneT); stepPops(this.pops, dt); stepParts(this.parts, dt); return; }

    this.t     += dt;
    this.waveT += dt;
    this.hurtT  = Math.max(0, this.hurtT - dt * 4);
    this.dodgeAnim = Math.max(0, this.dodgeAnim - dt * 3);

    // speed ramp — increases every 15 seconds
    this.speed = 1.0 + this.t * 0.018;
    // score accumulates per second survived
    this.score = Math.floor(this.t * 10 + this.lives * 20);

    // lean detection from body pose
    const ex = I.ex;
    let targetLean = 0;
    if(ex && ex.length > 0){
      const f = exF(ex);
      targetLean = clamp(f.lean * 4, -1, 1);  // lean: torso lean direction, amplified
    }
    this.leanVal += (targetLean - this.leanVal) * Math.min(1, dt * 8);

    // spawn projectiles
    this.nextSpawn -= dt;
    if(this.nextSpawn <= 0){
      this._spawnProj();
      // faster spawns over time, but minimum 0.5s
      this.spawnInterval = Math.max(0.5, 1.6 - this.t * 0.015);
      this.nextSpawn = this.spawnInterval * rand(0.75, 1.25);
    }

    // move projectiles
    for(const p of this.projs){
      p.x += p.vx * dt * this.speed;
      p.rot += p.rotV * dt * this.speed;
      p.age += dt;
      // warn ripple
      p.warnAge += dt;
    }

    // player body zone (center column, based on lean)
    // Player is treated as a vertical strip that shifts left/right with lean
    const playerCX = W/2 + this.leanVal * W * 0.22;
    const playerW  = W * 0.14;    // hit width
    const playerH  = H * 0.65;    // hit height (tall, standing person)
    const playerY  = H * 0.18;    // top of player

    // collision
    for(let i = this.projs.length - 1; i >= 0; i--){
      const p = this.projs[i];
      const r = p.type.r * H;

      // remove off-screen
      if(p.x < -r * 3 || p.x > W + r * 3){
        this.projs.splice(i, 1);
        this.dodgeAnim = Math.min(1, this.dodgeAnim + 0.4);
        continue;
      }

      // hit check: proj center vs player zone
      if(p.x > playerCX - playerW/2 - r && p.x < playerCX + playerW/2 + r &&
         p.y > playerY - r && p.y < playerY + playerH + r){
        // HIT
        this.lives -= p.type.dmg;
        this.hurtT  = 1.0;
        this.projs.splice(i, 1);
        pop(this.pops, p.x, p.y, p.type.dmg > 1 ? '-2 💥' : 'HIT! 💢', '#ff4444', 46);
        burst(this.parts, p.x, p.y, 20, ['#ff4444','#ff8800','#fff'], 300, r, 0.7, 0.9);
        zNoiseBurst(0.25, 0.5, 'sawtooth', 180, {to:60, att:0.02});
        if(this.lives <= 0){ this._endGame(); return; }
        continue;
      }
    }

    stepPops(this.pops, dt);
    stepParts(this.parts, dt);
  },

  _spawnProj(){
    // pick type, weighted toward shurikens early
    const weights = this.t < 20 ? [5, 3, 2, 1, 0] :
                    this.t < 40 ? [4, 3, 3, 2, 1] :
                                  [3, 2, 3, 3, 2];
    let total = 0; for(const w of weights) total += w;
    let r = rand(0, total);
    let typeIdx = 0;
    for(let i=0;i<weights.length;i++){ r-=weights[i]; if(r<=0){typeIdx=i;break;} }
    const type = NJ_PROJ[typeIdx];

    const fromLeft = Math.random() < 0.5;
    const pR = type.r * H;
    const startX = fromLeft ? -pR * 2 : W + pR * 2;
    // vertical position: varies, avoid top/bottom edges, bias toward mid
    const pY = H * rand(0.2, 0.75);
    const speed = (W * 0.55 + this.t * 8) * this.speed;
    const vx = fromLeft ? speed : -speed;

    this.projs.push({
      type,
      x: startX,
      y: pY,
      vx,
      rot: 0,
      rotV: type.spins ? (fromLeft ? 6 : -6) * rand(0.8, 1.4) : 0,
      fromLeft,
      age: 0,
      warnAge: 0,
    });
  },

  _endGame(){
    this.state = 'over';
    const best = store.get('ninja_best', 0);
    if(this.score > best) store.set('ninja_best', this.score);
    earnCoins(Math.floor(this.score / 15));
    this.btns = [];
    this.btns.push(new HoverButton(W/2, H - 110, 260, 54, '🔄 Try Again', () => this._startGame()));
    this.btns.push(new HoverButton(W/2, H -  50, 260, 54, '🏠 Menu',      () => go('menu')));
    // big burst
    burst(this.parts, W/2, H/2, 50, ['#ff4444','#ff8800','#ffd700','#fff'], 400, 30, 1.2, 0.9);
  },

  // ── draw ────────────────────────────────────────────────────────────
  draw(){
    // dark dojo background
    ctx.fillStyle = '#0d0d1a'; ctx.fillRect(0,0,W,H);
    // subtle grid floor
    ctx.save();
    ctx.strokeStyle = 'rgba(60,60,120,0.25)'; ctx.lineWidth = 1;
    const gS = 80;
    for(let x=0;x<W;x+=gS){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
    for(let y=0;y<H;y+=gS){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }
    ctx.restore();

    if(this.state === 'menu'){ this._drawMenu(); return; }

    // hurt flash
    if(this.hurtT > 0.05){
      ctx.save();
      ctx.fillStyle = `rgba(255,0,0,${this.hurtT * 0.3})`;
      ctx.fillRect(0,0,W,H);
      ctx.restore();
    }

    this._drawPlayer();
    this._drawProjectiles();
    drawPops(this.pops);
    drawParts(this.parts);
    this._drawHUD();

    if(this.state === 'over') this._drawOver();
  },

  _drawMenu(){
    text('🥷 NINJA DODGE', W/2, 130, 64, '#ff6a00', 'center', 700);
    text('Lean your body left and right to dodge projectiles!', W/2, 200, 26, '#c8c8ff', 'center');
    text('3 lives — survive as long as you can!', W/2, 236, 24, '#888', 'center');

    // animated shuriken in background
    for(let i=0;i<4;i++){
      const x = W * [0.15, 0.85, 0.2, 0.8][i];
      const y = H * [0.35, 0.4, 0.7, 0.65][i];
      const spd = [1.2, -0.9, 0.7, -1.1][i];
      njDrawShuriken(x, y, 28, sceneT * spd);
    }

    // projectile type guide
    const guide = [
      { label:'Shuriken', col:'#c8d8e8', pts: '+10 pts' },
      { label:'Arrow',    col:'#c89b4a', pts: '+10 pts' },
      { label:'Fireball', col:'#ff6a00', pts: '+10 pts' },
      { label:'Bomb 💣',  col:'#cc8800', pts: '-2 lives!' },
    ];
    const gy = H * 0.55;
    for(let i=0;i<guide.length;i++){
      const gx = W/2 + (i-1.5)*160;
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      roundRect(gx-60, gy-30, 120, 70, 10); ctx.fill();
      text(guide[i].label, gx, gy+2, 20, guide[i].col, 'center', 600);
      text(guide[i].pts, gx, gy+28, 17, i===3?'#ff5a5a':'#78c878', 'center');
    }

    drawPops(this.pops);
    drawButtons(this.btns);
  },

  _drawPlayer(){
    const lean = this.leanVal;
    const cx   = W/2 + lean * W * 0.22;
    const topY = H * 0.18;
    const h    = H * 0.65;

    // dodge flash
    if(this.dodgeAnim > 0.1){
      ctx.save();
      ctx.globalAlpha = this.dodgeAnim * 0.5;
      ctx.fillStyle = '#78ff78';
      ctx.beginPath(); ctx.arc(cx, topY + h*0.5, h*0.3, 0, TAU); ctx.fill();
      ctx.restore();
    }

    // draw simple stick ninja figure leaning
    ctx.save();
    ctx.translate(cx, topY + h*0.5);
    ctx.rotate(lean * 0.25);

    const u  = h * 0.08;   // unit
    const bodyCol  = this.hurtT > 0.1 ? '#ff4444' : '#2a2a3e';
    const accentCol = '#5a5aaa';

    // legs
    ctx.strokeStyle = accentCol; ctx.lineWidth = u*0.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, u*2.5); ctx.lineTo(-u*1.2, u*5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, u*2.5); ctx.lineTo( u*1.2, u*5); ctx.stroke();

    // body
    ctx.fillStyle = bodyCol;
    ctx.beginPath(); ctx.roundRect(-u*1.1, -u*2.5, u*2.2, u*5, u*0.4); ctx.fill();
    // sash
    ctx.fillStyle = '#ff4444';
    ctx.fillRect(-u*1.1, -u*0.3, u*2.2, u*0.5);

    // arms
    ctx.strokeStyle = accentCol; ctx.lineWidth = u*0.4;
    ctx.beginPath(); ctx.moveTo(-u*1.1, -u*1.5); ctx.lineTo(-u*2.5, u*0.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo( u*1.1, -u*1.5); ctx.lineTo( u*2.5, u*0.5); ctx.stroke();

    // head
    ctx.fillStyle = '#1a1a2e';
    ctx.beginPath(); ctx.arc(0, -u*3.5, u*1.3, 0, TAU); ctx.fill();
    // mask eyes
    ctx.fillStyle = '#ff4444';
    ctx.beginPath(); ctx.arc(-u*0.5, -u*3.5, u*0.3, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc( u*0.5, -u*3.5, u*0.3, 0, TAU); ctx.fill();

    ctx.restore();

    // lean direction hint arrows
    if(Math.abs(lean) > 0.3){
      ctx.save();
      const arrowX = lean < 0 ? cx - 80 : cx + 80;
      ctx.fillStyle = `rgba(120,255,120,${Math.abs(lean)*0.6})`;
      ctx.font = `bold 36px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(lean < 0 ? '◀' : '▶', arrowX, topY + h*0.5);
      ctx.restore();
    }
  },

  _drawProjectiles(){
    const t = sceneT;
    for(const p of this.projs){
      const r = p.type.r * H;
      ctx.save();
      // warning line from edge
      if(p.warnAge < 0.6){
        const alpha = (0.6 - p.warnAge) / 0.6 * 0.4;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = p.type.col;
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.moveTo(p.fromLeft ? 0 : W, p.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      }

      // glow
      ctx.shadowColor = p.type.col;
      ctx.shadowBlur  = 15;

      if(p.type.id === 'shuriken') njDrawShuriken(p.x, p.y, r, p.rot);
      else if(p.type.id === 'arrow') njDrawArrow(p.x, p.y, r, p.fromLeft);
      else if(p.type.id === 'fireball') njDrawFireball(p.x, p.y, r, t + p.age);
      else if(p.type.id === 'axe') njDrawAxe(p.x, p.y, r, p.rot);
      else {
        // bomb
        ctx.fillStyle = '#333';
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
        ctx.fillStyle = '#666';
        ctx.beginPath(); ctx.arc(p.x - r*0.25, p.y - r*0.3, r*0.3, 0, TAU); ctx.fill();
        // fuse spark
        ctx.fillStyle = '#ffd700';
        const spark = Math.sin(t*15 + p.age*20);
        ctx.beginPath(); ctx.arc(p.x + r*0.3, p.y - r*0.8 + spark*4, 4, 0, TAU); ctx.fill();
        text('💣', p.x, p.y + r*0.4, r*1.6, '', 'center');
      }
      ctx.restore();
    }
  },

  _drawHUD(){
    // lives hearts
    const heartStr = '❤️'.repeat(this.lives) + '🖤'.repeat(Math.max(0, 3 - this.lives));
    text(heartStr, W/2, 44, 36, '#fff', 'center');

    // score
    text(this.score, W - 80, 44, 32, '#ffd700', 'center', 700);
    text('score', W - 80, 70, 18, '#888', 'center');

    // time survived
    const mins = Math.floor(this.t / 60);
    const secs = Math.floor(this.t % 60);
    const timeStr = mins > 0 ? `${mins}:${secs.toString().padStart(2,'0')}` : `${secs}s`;
    text(timeStr, 70, 44, 32, '#a0a0ff', 'center', 700);
    text('time', 70, 70, 18, '#888', 'center');

    // speed level
    const speedLv = Math.floor((this.speed - 1.0) / 0.1) + 1;
    if(speedLv > 1){
      const spCol = speedLv > 8 ? '#ff4444' : speedLv > 5 ? '#ff8800' : '#ffd700';
      text('⚡ Speed ' + speedLv, W/2, H - 36, 24, spCol, 'center', 700);
    }

    // lean hint if body not detected
    if(!I.ex || I.ex.length === 0){
      ctx.globalAlpha = 0.6;
      text('Stand in front of camera and lean left/right!', W/2, H - 36, 22, '#888', 'center');
      ctx.globalAlpha = 1;
    }
  },

  _drawOver(){
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillRect(0,0,W,H);

    text('💀 GAME OVER', W/2, H/2 - 190, 60, '#ff4444', 'center', 700);

    const best = store.get('ninja_best', 0);
    const isNew = this.score >= best && this.score > 0;

    text(this.score + ' pts', W/2, H/2 - 110, 70, '#ffd700', 'center', 700);
    text('Survived: ' + Math.floor(this.t) + 's', W/2, H/2 - 40, 32, '#c8c8ff', 'center');

    if(isNew){
      text('⭐ NEW BEST!', W/2, H/2 + 10, 36, '#ffd700', 'center', 700);
    } else {
      text('Best: ' + best + ' pts', W/2, H/2 + 10, 28, '#888', 'center');
    }

    const speedReached = Math.floor((this.speed - 1.0) / 0.1) + 1;
    text('Max speed level: ' + speedReached, W/2, H/2 + 50, 24, '#a0a0ff', 'center');

    drawPops(this.pops);
    drawParts(this.parts);
    drawButtons(this.btns);
    ctx.restore();
  },
};
