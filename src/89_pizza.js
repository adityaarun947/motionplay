/* =====================================================================
   PIZZA TOSS — Catch dough flying up from the chef, then flick it to the
   right customer table before it cools! Swipe your hand UP to catch, then
   swing LEFT or RIGHT to serve. Toppings rain down as bonus catch targets.
   Great for all ages — no legs required. Key: p
   ===================================================================== */

const PT_COLS = {
  dough:  '#f5dba7',
  sauce:  '#e63946',
  cheese: '#ffe14a',
  basil:  '#4fd27a',
  pepperoni:'#c0392b',
  mushroom: '#a07040',
};

const PT_TABLES = [
  { label:'Family', emoji:'🍕', col:'#4fd27a',  x:0.14 },
  { label:'Kids',   emoji:'⭐', col:'#ffd23f',  x:0.50 },
  { label:'Chef',   emoji:'👨‍🍳', col:'#ff5a6e', x:0.86 },
];

const PT_TOPPING_TYPES = ['sauce','cheese','basil','pepperoni','mushroom'];

// A "throw" is one dough disc going up. Topping pickups are small discs.
function ptNewDough(g){
  const spd = H * (0.65 + g.lvl * 0.04);
  return { type:'dough', x: W * (0.3 + Math.random() * 0.4), y: H * 1.1,
    vx: (Math.random() - 0.5) * W * 0.18, vy: -spd,
    r: H * 0.075, rot: 0, rotV: (Math.random() - 0.5) * 4,
    toppings:[], cool:0, caught:false, served:false, dead:false, flash:0 };
}
function ptNewTopping(g){
  const tp = PT_TOPPING_TYPES[Math.floor(Math.random() * PT_TOPPING_TYPES.length)];
  return { type:'topping', tp, x: rand(W * 0.08, W * 0.92), y: -H * 0.05,
    vy: H * (0.22 + Math.random() * 0.14), r: H * 0.028, dead:false, flash:0 };
}

scenes.pizza = {
  game:true, music:'pizza', ownCursors:true,
  hint:'Swipe UP to catch dough · swing LEFT or RIGHT to serve the right table',

  enter(){
    Object.assign(this, {
      doughs:[], toppings:[], parts:[], pops:[], scores:[],
      score:0, lives:3, t:0, lvl:0,
      spawnT:1.0, tSpawnT:2.0,
      state:'ready', readyT:3.2,
      held:null, heldHand:null, heldT:0,
      tableFlash:[0,0,0],
      coolRate:0.055,
      shake:0, flash:0,
      coinN:0, best:+store.get('mp-best-pizza',0),
      banner:{ text:'', t:0 },
    });
  },

  exit(){ pSlideStop && pSlideStop(this); },

  /* return index of table closest to screen-x, or -1 if none close enough */
  _tableIdx(sx){
    let best = -1, bd = W * 0.22;
    for (let i = 0; i < PT_TABLES.length; i++){
      const d = Math.abs(sx - PT_TABLES[i].x * W);
      if (d < bd){ bd = d; best = i; }
    }
    return best;
  },

  /* try to serve held dough toward the cursor position sx */
  _serve(sx){
    const sc = this;
    if (!sc.held) return;
    const tidx = sc._tableIdx(sx);
    if (tidx < 0) return;

    const tgt = PT_TABLES[tidx];
    // "correct" table cycles: table = (lvl + score) % 3
    const correct = (Math.floor(sc.score / 3) + sc.lvl) % 3;
    const pts = tidx === correct ? (100 + sc.held.toppings.length * 25) : 20;
    const ok = tidx === correct;

    sc.score += pts;
    if (sc.score > sc.best){ sc.best = sc.score; store.set('mp-best-pizza', sc.best); }

    sc.tableFlash[tidx] = 1.0;
    sc.held.served = true;
    sc.held.dead = true;

    // big score pop at the table
    const tx = tgt.x * W, ty = H * 0.42;
    pop(sc.pops, tx, ty, ok ? `+${pts}` : `+${pts} (wrong!)`, ok ? '#ffd23f' : '#ff7a7a', 0.048, 1.4);
    if (ok){
      ptSnd.serve(pts);
      ptPizzaFx(sc.parts, tx, ty, sc.held.toppings);
    } else {
      ptSnd.wrong();
    }

    // coins
    if (ok){ const c = Math.floor(pts / 50) + 1; for (let i = 0; i < c; i++) WALLET.earn(1); sc.coinN += c; }

    sc.held = null; sc.heldHand = null; sc.heldT = 0;
  },

  update(dt){
    this.parts  = stepParts(this.parts,  dt);
    this.pops   = stepPops (this.pops,   dt);
    this.shake  = Math.max(0, this.shake - dt * 3);
    this.flash  = Math.max(0, this.flash - dt * 2.5);
    this.banner.t += dt;
    this.tableFlash = this.tableFlash.map(f => Math.max(0, f - dt * 2));

    if (this.state === 'ready'){
      this.readyT -= dt;
      if (this.readyT <= 0){ this.state = 'play'; ptSnd.go(); }
      return;
    }
    if (this.state === 'over') return;

    this.t   += dt;
    this.lvl  = Math.min(5, Math.floor(this.t / 30));
    this.heldT += this.held ? dt : 0;

    // spawn dough
    this.spawnT -= dt;
    if (this.spawnT <= 0){
      this.doughs.push(ptNewDough(this));
      ptSnd.toss();
      this.spawnT = Math.max(0.55, 1.6 - this.lvl * 0.14);
    }

    // spawn toppings
    this.tSpawnT -= dt;
    if (this.tSpawnT <= 0){
      this.toppings.push(ptNewTopping(this));
      this.tSpawnT = Math.max(0.8, 2.4 - this.lvl * 0.18);
    }

    // ---- physics for doughs ----
    const G = H * 0.9;
    const curspts = cursors().map(c=>({x:c.x, y:c.y}));
    const segs = I.segments || [];

    for (const d of this.doughs){
      if (d.dead) continue;
      if (d.caught){
        // follow the hand that caught it
        const hand = d.catchHand;
        const c = curspts[hand] || curspts[0];
        if (c){ d.x += (c.x - d.x) * Math.min(1, dt * 12); d.y += (c.y - H*0.07 - d.y) * Math.min(1, dt * 12); }
        d.rot += d.rotV * dt * 0.5;
        // cool down while held
        d.cool += dt * this.coolRate;
        if (d.cool >= 1 && this !== this.held?.parent){
          d.dead = true;
          if (this.held === d){ this.held = null; this.heldHand = null; }
          pop(this.pops, d.x, d.y, 'Too cold!', '#aad4ff', 0.038, 1.0);
          ptSnd.cold();
          this._loseLife();
        }
        d.flash = Math.max(0, d.flash - dt * 2);
        continue;
      }
      d.vy += G * dt;
      d.x  += d.vx * dt;
      d.y  += d.vy * dt;
      d.rot += d.rotV * dt;
      if (d.x < d.r){ d.x = d.r; d.vx *= -0.4; }
      if (d.x > W - d.r){ d.x = W - d.r; d.vx *= -0.4; }

      // catch check — hand sweeps upward fast near the dough
      if (!this.held){
        for (let hi = 0; hi < curspts.length; hi++){
          const c = curspts[hi];
          if (!c) continue;
          if (Math.hypot(c.x - d.x, c.y - d.y) < d.r * 1.5){
            d.caught = true;
            d.catchHand = hi;
            d.catchX = c.x;   // serve gesture is measured from where you caught it
            this.held = d;
            this.heldHand = hi;
            this.heldT = 0;
            d.flash = 1;
            ptSnd.catch();
            pop(this.pops, d.x, d.y, 'Caught!', '#ffe14a', 0.038, 0.9);
            break;
          }
        }
      }

      // missed — went off screen
      if (d.y > H * 1.15 && !d.caught){
        d.dead = true;
        this._loseLife();
        ptSnd.drop();
      }
    }

    // ---- physics for toppings ----
    for (const tp of this.toppings){
      if (tp.dead) continue;
      tp.y += tp.vy * dt;
      // catch toppings to add to held dough
      if (this.held){
        for (const c of curspts){
          if (!c) continue;
          if (Math.hypot(c.x - tp.x, c.y - tp.y) < tp.r * 2 + this.held.r * 0.5){
            tp.dead = true;
            this.held.toppings.push(tp.tp);
            ptSnd.topping();
            pop(this.pops, tp.x, tp.y, tp.tp, PT_COLS[tp.tp], 0.03, 0.8);
            break;
          }
        }
      }
      if (tp.y > H * 1.1) tp.dead = true;
    }

    // ---- serve gesture: when holding a dough and flinging sideways ----
    if (this.held){
      // detect a fast sideways swipe from gesture system
      const g = I.gesture;
      if (g && g.swipeX && Math.abs(g.swipeX) > W * 0.08){
        this._serve(this.held.x + g.swipeX * 1.6);
      }
      // also serve when the hand flicks sideways from where the dough was caught.
      // (Measuring from the catch point — not the screen centre — lets all three
      // tables be served, including the middle "Kids" table.)
      const heldD = this.held;
      if (heldD && !heldD.served){
        for (const c of curspts){
          if (!c) continue;
          const fromX = heldD.catchX ?? c.x;
          if (Math.abs(c.x - fromX) > W * 0.12){
            this._serve(c.x);
            break;
          }
        }
      }
    }

    // clean dead
    this.doughs   = this.doughs.filter(d  => !d.dead  || d.served);
    this.toppings = this.toppings.filter(t => !t.dead);

    // game over?
    if (this.lives <= 0 && this.state === 'play'){
      this.state = 'over';
      ptSnd.over();
      setTimeout(() => go('over', { score:this.score, best:this.best, game:'pizza', coinN:this.coinN }), 1600);
    }
  },

  _loseLife(){
    this.lives--;
    this.shake = 1;
    this.flash = 1;
  },

  draw(){
    // ---- background ----
    const bg = cachedLayer('pizza-bg', g => {
      const gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#1a0a04'); gr.addColorStop(1, '#3d1a06');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      // kitchen tiles
      g.strokeStyle = 'rgba(255,200,100,0.07)'; g.lineWidth = 1;
      const ts = H * 0.065;
      for (let r = 0; r < H / ts + 1; r++) for (let c = 0; c < W / ts + 1; c++){
        g.strokeRect(c * ts, r * ts, ts, ts);
      }
    });
    ctx.drawImage(bg, 0, 0);

    // shake
    if (this.shake > 0){ ctx.save(); ctx.translate((Math.random()-0.5)*this.shake*8, (Math.random()-0.5)*this.shake*4); }

    // ---- tables ----
    for (let i = 0; i < PT_TABLES.length; i++){
      const t = PT_TABLES[i], tx = t.x * W, ty = H * 0.72;
      const glow = this.tableFlash[i];
      ctx.save();
      if (glow > 0){ ctx.shadowColor = t.col; ctx.shadowBlur = 40 * glow; }
      // table top
      ctx.fillStyle = glow > 0 ? mixHex(t.col, '#f0d090', glow * 0.6) : '#5c3a1a';
      roundRect(tx - W*0.1, ty, W*0.2, H*0.07, 8); ctx.fill();
      // legs
      ctx.fillStyle = '#3a1f06';
      ctx.fillRect(tx - W*0.07, ty + H*0.07, W*0.018, H*0.07);
      ctx.fillRect(tx + W*0.052, ty + H*0.07, W*0.018, H*0.07);
      // label
      ctx.restore();
      text(t.label, tx, ty - H*0.028, H*0.028, t.col, 'center', 700);
      // correct table indicator (pulsing arrow)
      const correct = (Math.floor(this.score / 3) + this.lvl) % 3;
      if (i === correct && this.held){
        const pulse = 0.6 + 0.4 * Math.sin(this.t * 6);
        ctx.save(); ctx.globalAlpha = pulse;
        ctx.fillStyle = '#ffe14a';
        const ax = tx, ay = ty - H*0.075;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax-H*0.025, ay-H*0.04); ctx.lineTo(ax+H*0.025, ay-H*0.04); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }

    // ---- chef (bottom centre) ----
    const chefX = W/2, chefY = H*0.88;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(chefX, chefY - H*0.09, H*0.055, 0, TAU); ctx.fill();
    // chef hat
    ctx.fillStyle = '#fff'; roundRect(chefX - H*0.045, chefY - H*0.18, H*0.09, H*0.08, H*0.015); ctx.fill();
    ctx.fillStyle = '#fff'; roundRect(chefX - H*0.055, chefY - H*0.11, H*0.11, H*0.02, 4); ctx.fill();
    // body
    ctx.fillStyle = '#fff'; roundRect(chefX - H*0.055, chefY - H*0.075, H*0.11, H*0.09, H*0.015); ctx.fill();
    ctx.fillStyle = '#e63946'; // scarf
    ctx.fillRect(chefX - H*0.03, chefY - H*0.08, H*0.06, H*0.012);
    // face
    ctx.fillStyle = '#1b1f4a';
    ctx.beginPath(); ctx.arc(chefX - H*0.015, chefY - H*0.1, H*0.008, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(chefX + H*0.015, chefY - H*0.1, H*0.008, 0, TAU); ctx.fill();
    // animated arms
    const armAng = Math.sin(this.t * 2.5) * 0.3;
    for (const sd of [-1, 1]){
      ctx.save(); ctx.translate(chefX + sd*H*0.055, chefY - H*0.05);
      ctx.rotate(sd * (0.6 + armAng));
      ctx.fillStyle = '#fff'; roundRect(-H*0.012, 0, H*0.025, H*0.07, H*0.012); ctx.fill();
      ctx.restore();
    }

    // ---- toppings in air ----
    for (const tp of this.toppings){
      if (tp.dead) continue;
      ctx.save();
      ctx.fillStyle = PT_COLS[tp.tp];
      ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.arc(tp.x, tp.y, tp.r, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.restore();
      ctx.fillStyle = '#fff'; text(tp.tp[0].toUpperCase(), tp.x, tp.y + tp.r*0.35, tp.r * 1.2, '#fff', 'center', 700);
    }

    // ---- doughs in air ----
    for (const d of this.doughs){
      if (d.dead && !d.served) continue;
      ctx.save();
      ctx.translate(d.x, d.y); ctx.rotate(d.rot);
      // cool tint
      const cool = d.cool || 0;
      ctx.globalAlpha = 1 - cool * 0.5;
      // dough disc
      const doughCol = cool > 0.5 ? ptMixHex('#f5dba7', '#7ab8f5', (cool - 0.5) * 2) : '#f5dba7';
      ctx.fillStyle = doughCol;
      ctx.beginPath(); ctx.ellipse(0, 0, d.r, d.r * 0.32, 0, 0, TAU); ctx.fill();
      // sauce swirl on caught doughs
      if (d.caught || d.toppings.length > 0){
        ctx.strokeStyle = '#e63946'; ctx.lineWidth = d.r * 0.08;
        ctx.beginPath(); ctx.arc(0, 0, d.r * 0.55, 0.3, 2.5); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, d.r * 0.3, 0.3, 2.5); ctx.stroke();
      }
      // topping dots
      d.toppings.forEach((tp, ti) => {
        const a = ti * 2.1; const tr = d.r * 0.5;
        ctx.fillStyle = PT_COLS[tp] || '#fff';
        ctx.beginPath(); ctx.arc(Math.cos(a)*tr, Math.sin(a)*tr, d.r * 0.1, 0, TAU); ctx.fill();
      });
      // cool overlay shimmer
      if (cool > 0.4){
        ctx.fillStyle = `rgba(120,180,255,${(cool-0.4)*0.5})`;
        ctx.beginPath(); ctx.ellipse(0, 0, d.r, d.r * 0.32, 0, 0, TAU); ctx.fill();
      }
      // catch flash
      if (d.flash > 0){ ctx.strokeStyle = `rgba(255,225,74,${d.flash})`; ctx.lineWidth = d.r * 0.12; ctx.beginPath(); ctx.ellipse(0,0,d.r*1.1,d.r*0.36*1.1,0,0,TAU); ctx.stroke(); }
      ctx.globalAlpha = 1;
      ctx.restore();
    }

    // ---- particles and score pops ----
    drawParts(this.parts);
    drawPops(this.pops);

    // ---- HUD ----
    if (this.shake > 0) ctx.restore();
    if (this.flash > 0){ ctx.save(); ctx.fillStyle = `rgba(255,80,80,${this.flash*0.22})`; ctx.fillRect(0,0,W,H); ctx.restore(); }

    // score
    text(String(this.score), W*0.045, H*0.1, H*0.065, '#fff', 'left', 900);
    text('Best ' + Math.max(this.best, this.score), W*0.045, H*0.148, H*0.024, 'rgba(255,255,255,0.75)', 'left', 600);
    // lives (hearts)
    for (let i = 0; i < 3; i++){
      const on = i < this.lives;
      ctx.fillStyle = on ? '#ff5a6e' : 'rgba(255,90,110,0.2)';
      const hx = W - H*(0.06 + (2-i)*0.082), hy = H*0.07;
      ctx.beginPath(); ctx.arc(hx, hy, H*0.034, 0, TAU); ctx.fill();
    }

    // ready / over overlay
    if (this.state === 'ready'){
      ctx.save(); ctx.globalAlpha = 0.72; ctx.fillStyle = '#000'; ctx.fillRect(0,0,W,H); ctx.restore();
      text('PIZZA TOSS', W/2, H*0.38, H*0.11, '#ffd23f', 'center', 900);
      text('Catch the dough — then swing toward the glowing table', W/2, H*0.475, H*0.031, '#ffe9a0', 'center', 600);
      const c = Math.ceil(this.readyT);
      if (c > 0) text(String(c), W/2, H*0.6, H*0.16, '#fff', 'center', 900);
    }
    if (this.state === 'over'){
      ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = '#000'; ctx.fillRect(0,0,W,H); ctx.restore();
      text('Game Over', W/2, H*0.44, H*0.09, '#ff5a6e', 'center', 900);
      text(`Score: ${this.score}`, W/2, H*0.59, H*0.055, '#fff', 'center', 700);
    }

    // hint banner
    if (this.banner.t < 3.5 && this.banner.text){
      ctx.save(); ctx.globalAlpha = Math.min(1, (3.5 - this.banner.t) * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; roundRect(W/2 - W*0.3, H*0.26, W*0.6, H*0.055, H*0.015); ctx.fill();
      text(this.banner.text, W/2, H*0.295, H*0.032, '#ffd23f', 'center', 700);
      ctx.restore();
    }
  }
};

/* ---- Pizza sound helpers ---- */
const ptSnd = {
  go()    { zTone(220, 0.18, 'sine', 0.18); },
  toss()  { zNoiseBurst(0.06, 0.04, 'highpass', 800); },
  catch() { zTone(440, 0.08, 'triangle', 0.22); },
  topping(){ zTone(660, 0.05, 'sine', 0.15); },
  serve(pts){ const f = pts > 80 ? 880 : pts > 50 ? 660 : 440; zTone(f, 0.14, 'triangle', 0.28); },
  wrong() { zNoiseBurst(0.08, 0.06, 'lowpass', 200); },
  cold()  { zNoiseBurst(0.1,  0.05, 'lowpass', 150); },
  drop()  { zNoiseBurst(0.14, 0.08, 'lowpass', 120); },
  over()  { zTone(180, 0.5, 'sawtooth', 0.3, { to:60 }); },
};

/* ---- Pizza VFX ---- */
function ptPizzaFx(parts, x, y, toppings){
  const cols = ['#ffd23f','#f5dba7','#e63946',...toppings.map(t => PT_COLS[t] || '#fff')];
  for (let i = 0; i < 22; i++){
    const a = rand(0, TAU), spd = rand(H*0.12, H*0.4);
    parts.push({ x, y, vx:Math.cos(a)*spd, vy:Math.sin(a)*spd - H*0.08,
      life:1, maxLife:rand(0.5, 1.1), r:rand(H*0.008, H*0.022),
      col:cols[i % cols.length], gravity:true });
  }
}

/* helper: mix two hex colours (local alias — mixHex is defined in 65_balloon.js) */
const ptMixHex = (a, b, t) => mixHex(a, b, t);
/* Pizza Toss menu icon */
function drawPizzaIcon(x, y, w, h){
  const cx = x + w / 2, cy = y + h * 0.46, r = h * 0.26;
  const spin = sceneT * 1.4;
  // dough disc spinning
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(spin);
  ctx.fillStyle = '#f5dba7';
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.33, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#e8c97a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0.3, 2.5); ctx.stroke();
  // sauce
  ctx.strokeStyle = '#e63946'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0.3, 2.5); ctx.stroke();
  // topping dots
  const tcols = ['#c0392b','#4fd27a','#ffe14a'];
  for (let i = 0; i < 6; i++){
    const a = i * TAU/6, tr = r * 0.42;
    ctx.fillStyle = tcols[i%3];
    ctx.beginPath(); ctx.arc(Math.cos(a)*tr, Math.sin(a)*tr, r*0.08, 0, TAU); ctx.fill();
  }
  ctx.restore();

  // small chef hat below
  const hy = y + h * 0.78;
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(cx, hy - h*0.025, h*0.04, Math.PI, 0); ctx.fill();
  roundRect(cx - h*0.055, hy, h*0.11, h*0.025, 3); ctx.fill();
}
