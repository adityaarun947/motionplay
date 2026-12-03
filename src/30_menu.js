/* =====================================================================
   MENU  —  4 pages of 4 games each. Big cards, easy hover targets.
   Page 1: Fruit Slash · Lane Runner · Zombie Siege · Fit Zone
   Page 2: Shape Fit · Penguin Slide · Balloon Burst · Simon Says
   Page 3: Boxing Dojo · Beat Stomp · Tightrope · Pizza Toss
   Page 4: Whack-a-Mole · Basketball · Fruit Basket · Ninja Dodge
   ===================================================================== */

const MENU_PAGES = [
  [
    { name:'Fruit Slash',   sub:'Swipe to slice',                 key:'fruit',   col:'#ff6b5a', icon:drawFruitIcon,   launch:() => go('fruit') },
    { name:'Lane Runner',   sub:'Step · jump · 1–2 players',      key:'runner',  col:'#4fd27a', icon:drawRunnerIcon,  launch:() => launch('runner') },
    { name:'Zombie Siege',  sub:'Aim & blast · 1–2 players',      key:'zombie',  col:'#b46bff', icon:drawZombieIcon,  launch:() => launch('zombie') },
    { name:'Fit Zone',      sub:'Guided workouts',                 key:'fithub',  col:'#3ee0c0', icon:drawFitIcon,    launch:() => go('fithub') },
  ],
  [
    { name:'Shape Fit',     sub:'Fit the hole · 1–2 players',     key:'shape',   col:'#ff8a3d', icon:drawShapeIcon,   launch:() => launch('shape') },
    { name:'Penguin Slide', sub:'Slip · jump · dash · 1–2',       key:'penguin', col:'#4db8ff', icon:drawPenguinIcon, launch:() => launch('penguin') },
    { name:'Balloon Burst', sub:'Reach & pop',                     key:'balloon', col:'#ff5a8a', icon:drawBalloonIcon, launch:() => go('balloon') },
    { name:'Simon Says',    sub:'Copy the moves',                  key:'simon',   col:'#ffd23f', icon:drawSimonIcon,   launch:() => go('simon') },
  ],
  [
    { name:'Boxing Dojo',   sub:'Punch · block · duck',            key:'boxing',  col:'#e63946', icon:drawBoxingIcon,  launch:() => go('boxing') },
    { name:'Beat Stomp',    sub:'Dance on the beat',               key:'stomp',   col:'#ff4fd8', icon:drawStompIcon,   launch:() => go('stomp') },
    { name:'Tightrope',     sub:'Lean to balance',                 key:'rope',    col:'#ffb02e', icon:drawRopeIcon,    launch:() => go('rope') },
    { name:'Pizza Toss',    sub:'Catch · top · serve',             key:'pizza',   col:'#ff9b3f', icon:drawPizzaIcon,   launch:() => go('pizza') },
  ],
  [
    { name:'Whack-a-Mole',  sub:'Swipe · timed · 1–2 players',    key:'mole',    col:'#8f5530', icon:drawMoleIcon,    launch:() => go('mole') },
    { name:'Basketball',    sub:'Moving hoop · endless · 1–2P',    key:'basket',  col:'#e86000', icon:drawBasketIcon,  launch:() => go('basket') },
    { name:'Fruit Basket',  sub:'Catch fruits · 1–2 players',      key:'fruitbasket', col:'#2ecc40', icon:drawBasketIcon,  launch:() => go('fruitbasket') },
    { name:'Ninja Dodge',   sub:'Lean to dodge · pure reflex',     key:'ninja',   col:'#ff4400', icon:drawNinjaIcon,   launch:() => go('ninja') },
  ],
  [
    { name:'Gravity Flip',  sub:'Flip gravity · endless runner',   key:'gravity', col:'#a855f7', icon:drawGravIcon,    launch:() => go('gravity') },
  ],
];

const PAGE_DOT_COLS = ['#ff6b5a','#4db8ff','#ffd23f','#8f5530','#2ecc40','#a855f7'];

scenes.menu = {
  hint:'Hold a hand over a game on the TV to start it',

  enter(){
    this.page  = 0;
    this.focus = 0;      // 0–3 card, 4 prev arrow, 5 next arrow
    this.transT   = 0;   // used for slide-in animation
    this.transDir = 0;
    this.pT       = 0;   // page timer
    this._buildButtons();
  },

  _cardRect(i){
    // 4 big cards arranged 2×2
    const PAD  = Math.min(W * 0.028, H * 0.038);
    const GAP  = Math.min(W * 0.022, H * 0.03);
    const col  = i % 2, row = Math.floor(i / 2);
    const totalW = W - PAD * 2;
    const cw = (totalW - GAP) / 2;
    const ch = cw * 1.18;
    const topY = H * 0.21;
    const x = PAD + col * (cw + GAP);
    const y = topY + row * (ch + GAP);
    return [x, y, cw, ch];
  },

  _buildButtons(){
    const sc = this;
    this.buttons = MENU_PAGES[this.page].map((g, i) => {
      return HoverButton(g.name, g.sub, () => sc._cardRect(i), g.launch, g.col, { draw:g.icon, best:g.key });
    });
    // prev / next arrows
    const arrowW = Math.min(W * 0.055, H * 0.075);
    const arrowH = arrowW * 1.4;
    const acy    = H * 0.835;
    if (this.page > 0){
      this.btnPrev = HoverButton('‹', '', () => [W*0.04, acy - arrowH/2, arrowW, arrowH], () => sc._gotoPage(sc.page - 1), '#c9d2ff');
    } else { this.btnPrev = null; }
    if (this.page < MENU_PAGES.length - 1){
      this.btnNext = HoverButton('›', '', () => [W - W*0.04 - arrowW, acy - arrowH/2, arrowW, arrowH], () => sc._gotoPage(sc.page + 1), '#c9d2ff');
    } else { this.btnNext = null; }
    // settings/customize
    const sbW = Math.min(W * 0.19, H * 0.33), sbH = H * 0.065;
    this.btnShop = HoverButton('Customize & shop', '', () => [W/2 - sbW/2, H*0.925, sbW, sbH], () => go('locker'), '#ffb36b');
  },

  _gotoPage(p){
    if (p < 0 || p >= MENU_PAGES.length) return;
    this.transDir = p > this.page ? 1 : -1;
    this.transT   = 0;
    this.page = p;
    this.focus = 0;
    this.pT = 0;
    this._buildButtons();
    SFX.select();
  },

  keys(k){
    const n = MENU_PAGES[this.page].length;
    if (k === 'ArrowLeft')  this.focus = this.focus <= 0 ? (this.page > 0 ? 4 : 0) : this.focus - 1;
    if (k === 'ArrowRight') this.focus = this.focus >= n - 1 ? (this.page < MENU_PAGES.length-1 ? 5 : n-1) : this.focus + 1;
    if (k === 'ArrowDown')  this.focus = Math.min(n - 1, this.focus + 2);
    if (k === 'ArrowUp')    this.focus = Math.max(0, this.focus - 2);
    if (k === 'Enter'){
      SFX.select();
      if (this.focus < n) this.buttons[this.focus].action();
      else if (this.focus === 4 && this.btnPrev) this.btnPrev.action();
      else if (this.focus === 5 && this.btnNext) this.btnNext.action();
    }
  },

  update(dt){
    this.transT = Math.min(1, this.transT + dt * 7);
    this.pT += dt;
    const all = [...this.buttons];
    if (this.btnPrev) all.push(this.btnPrev);
    if (this.btnNext) all.push(this.btnNext);
    if (this.btnShop) all.push(this.btnShop);
    all.forEach((b, i) => b.focus = I.kb && I.kb.active && i === this.focus);
    updateButtons(all, dt, sceneT);
  },

  draw(){
    // ---- background ----
    ctx.drawImage(cachedLayer('menu', g => {
      const gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#1b1f4a'); gr.addColorStop(1, '#0b0e1f');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }), 0, 0);

    // animated stars
    for (let i = 0; i < 48; i++){
      const x = (i * 197.3 + sceneT * 10 * (1 + i % 3)) % W;
      const y = (i * 113.7) % (H * 0.95);
      ctx.fillStyle = 'rgba(255,255,255,0.09)';
      ctx.beginPath(); ctx.arc(x, y, 1.5 + i % 3, 0, TAU); ctx.fill();
    }
    drawGhost(0.14);

    // slide-in offset
    const slide = (1 - easeOut(this.transT)) * W * 0.18 * this.transDir;

    ctx.save();
    ctx.translate(slide, 0);

    // ---- title ----
    text('MotionPlay', W/2, H*0.08, H*0.082, '#fff', 'center', 900);

    // page title pill
    const pageNames = ['Classics & Sport','Adventure & Rhythm','Combat & Chef','Garden & Reflex'];
    const ptx = W/2, pty = H*0.148;
    const ptw = H*0.42, pth = H*0.048;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    roundRect(ptx - ptw/2, pty - pth/2, ptw, pth, pth/2); ctx.fill();
    text(pageNames[this.page], ptx, pty + pth*0.14, pth*0.56, '#c9d2ff', 'center', 600);

    // ---- game cards ----
    drawButtons(this.buttons);

    // ---- page dots ----
    const dotR = H * 0.014, dotGap = dotR * 3.2, dotY = H * 0.835;
    const totDotW = MENU_PAGES.length * dotR * 2 + (MENU_PAGES.length - 1) * (dotGap - dotR * 2);
    const dotX0 = W/2 - totDotW/2 + dotR;
    for (let d = 0; d < MENU_PAGES.length; d++){
      const dx = dotX0 + d * dotGap;
      ctx.fillStyle = d === this.page ? PAGE_DOT_COLS[d] : 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.arc(dx, dotY, d === this.page ? dotR * 1.4 : dotR, 0, TAU); ctx.fill();
    }

    // ---- prev/next arrows ----
    if (this.btnPrev) drawButtons([this.btnPrev]);
    if (this.btnNext) drawButtons([this.btnNext]);

    ctx.restore(); // end slide

    // ---- footer ----
    if (this.btnShop) drawButtons([this.btnShop]);

    text(motionLive() ? 'Hold a hand over a game to start' : 'Use ← → and Enter, or click',
      W/2, H*0.197, H*0.03, '#8898cc', 'center', 500);
    text(`MotionPlay v22 · 17 games · 2-player`, 20, H*0.977, H*0.021, '#5a6690', 'left', 500);
    if (Music.muted) text('♪ off', W-20, H*0.03, H*0.021, '#9aa6d8', 'right', 500);
    text(`● ${WALLET.coins} coins`, W-20, H*0.977, H*0.025, '#ffd23f', 'right', 800);
  }
};

// ---- keep all existing icon draw functions ----
function drawFruitIcon(x, y, w, h){ const r = h * 0.17; ctx.save(); ctx.translate(x + w / 2 - r * 0.5, y + h * 0.33); drawFruit(FRUITS[0], r, 0); ctx.restore(); ctx.save(); ctx.translate(x + w / 2 + r * 0.9, y + h * 0.37); drawFruit(FRUITS[1], r * 0.7, 0); ctx.restore(); }
function drawRunnerIcon(x, y, w, h){
  const cx = x + w / 2, top = y + h * 0.12, bot = y + h * 0.58;
  ctx.fillStyle = '#3a3f55'; ctx.beginPath(); ctx.moveTo(cx - w * 0.08, top); ctx.lineTo(cx + w * 0.08, top); ctx.lineTo(cx + w * 0.38, bot); ctx.lineTo(cx - w * 0.38, bot); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9d2ff'; ctx.lineWidth = 3;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * w * 0.027, top); ctx.lineTo(cx + s * w * 0.127, bot); ctx.stroke(); }
  ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(cx, bot - h * 0.1, h * 0.05, 0, TAU); ctx.fill();
}
function drawPenguinIcon(x, y, w, h){
  const cx = x + w / 2, cy = y + h * 0.55, s = h * 0.62, bob = Math.sin(sceneT * 3) * s * 0.02;
  ctx.fillStyle = '#e8f6ff'; ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.08, s * 0.5, s * 0.1, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(cx, cy + bob); ctx.rotate(Math.sin(sceneT * 2) * 0.12);
  ctx.fillStyle = '#ff9a1f'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * s * 0.1, -s * 0.06); ctx.lineTo(sd * s * 0.2, s * 0.06); ctx.lineTo(sd * s * 0.04, s * 0.05); ctx.fill(); }
  ctx.fillStyle = '#1d2233'; for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * s * 0.26, -s * 0.28); ctx.rotate(sd * 0.9); ctx.beginPath(); ctx.ellipse(0, 0, s * 0.07, s * 0.2, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.fillStyle = '#262c42'; ctx.beginPath(); ctx.ellipse(0, -s * 0.28, s * 0.3, s * 0.3, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(0, -s * 0.62, s * 0.17, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ff4f6d'; roundRect(-s * 0.19, -s * 0.5, s * 0.38, s * 0.09, s * 0.04); ctx.fill();
  ctx.restore();
}
function drawSimonIcon(x, y, w, h){
  const cx = x + w / 2, cy = y + h * 0.42, r = h * 0.2, cols = ['#ff5a5a', '#4fd27a', '#5b8cff', '#ffd23f'], lit = Math.floor(sceneT * 2) % 4;
  cols.forEach((c, i) => { const a = i * Math.PI / 2 - Math.PI / 4; ctx.fillStyle = c; ctx.globalAlpha = i === lit ? 1 : 0.45; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r * 1.5, a - Math.PI / 4 + 0.05, a + Math.PI / 4 - 0.05); ctx.closePath(); ctx.fill(); });
  ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.55, 0, TAU); ctx.fill(); ctx.fillStyle = '#1b1f4a'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + sd * r * 0.2, cy - r * 0.08, r * 0.07, 0, TAU); ctx.fill(); } ctx.beginPath(); ctx.arc(cx, cy + r * 0.08, r * 0.2, 0.15, Math.PI - 0.15); ctx.stroke();
}
function drawBoxingIcon(x, y, w, h){
  const cx = x + w / 2, cy = y + h * 0.44, r = h * 0.17, p = Math.abs(Math.sin(sceneT * 3));
  for (const [sd, col] of [[-1, '#e63946'], [1, '#2f7cf6']]) { const k = sd < 0 ? p : 1 - p, gx = cx + sd * r * (1.5 - k * 0.7), gr = r * (0.85 + k * 0.3); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(gx, cy, gr, 0, TAU); ctx.fill(); ctx.fillStyle = '#f4f4fa'; ctx.fillRect(gx - gr * 0.5, cy + gr * 0.7, gr, gr * 0.5); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(gx - gr * 0.3, cy - gr * 0.3, gr * 0.28, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#ffe14a'; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + sceneT; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * 0.5, cy - r * 1.4 + Math.sin(a) * r * 0.25, 3, 0, TAU); ctx.fill(); }
}
function drawBalloonIcon(x, y, w, h){
  const cx = x + w / 2, cy = y + h * 0.4;
  for (const [dx, dy, r, c] of [[-0.2, 0.06, 0.17, '#ff5a6e'], [0.2, 0.02, 0.15, '#4db8ff'], [0, -0.06 + Math.sin(sceneT * 2) * 0.02, 0.19, '#ffc800']]) {
    const bx = cx + dx * w, by = cy + dy * h, rr = r * w;
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx, by + rr * 1.1); ctx.quadraticCurveTo(bx + 8, by + rr * 1.8, cx, y + h * 0.78); ctx.stroke();
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(bx, by, rr, rr * 1.12, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(bx - rr * 0.35, by - rr * 0.4, rr * 0.15, rr * 0.28, -0.5, 0, TAU); ctx.fill();
  }
}
function drawFitIcon(x, y, w, h){ drawCoach(x + w / 2, y + h * 0.66, h * 0.5, coachPose('jacks', sceneT, false), COACH_STYLE.kids); }
function drawZombieIcon(x, y, w, h){
  const fake = { type:'walker', size:1, phase:sceneT * 3, flash:0, lunge:0, dead:false, skin:'#7fb069', shirt:'#5a6b8c', hunch:0 };
  drawZombieBody(fake, x + w / 2, y + h * 0.62, h * 0.55, 1);
}
function drawShapeIcon(x, y, w, h){
  const cx = x + w / 2, top = y + h * 0.1, ww = w * 0.74, hh = h * 0.56;
  ctx.fillStyle = '#c9561a'; roundRect(cx - ww / 2, top, ww, hh, 10); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.restore();
  ctx.fillStyle = '#12163a'; drawSil(ctx, cx, top + hh * 0.95, hh * 0.78, coachPose('jacks', sceneT, false) && { aL:90 + Math.sin(sceneT * 2) * 55, aR:90 + Math.sin(sceneT * 2) * 55 }, '#12163a', 0);
}
function drawStompIcon(x, y, w, h){
  const cx = x + w / 2, bt = sceneT * 106 / 60, kick = 1 - (bt % 1);
  for (let i = 0; i < 7; i++) { const v = 0.3 + 0.7 * Math.abs(Math.sin(bt * Math.PI * 0.5 + i * 1.1)), bh = h * 0.18 * v, bx = cx + (i - 3) * w * 0.1; ctx.fillStyle = ['#ff4fd8', '#29e3ff', '#ffe14a'][i % 3]; ctx.globalAlpha = 0.55; roundRect(bx - w * 0.035, y + h * 0.6 - bh, w * 0.07, bh, w * 0.02); ctx.fill(); }
  ctx.globalAlpha = 1; const s = h * 0.36 * (1 + kick * 0.05); rStamp(bsCardSpr(['lArm', 'both', 'rArm', 'clap'][(Math.floor(Math.max(0, bt) / 2)) % 4]), cx, y + h * 0.33, s);
}
function drawRopeIcon(x, y, w, h){
  const cx = x + w / 2, ry = y + h * 0.52, sway = Math.sin(sceneT * 1.6) * 0.25;
  ctx.fillStyle = pGrad(ctx, 0, y, 0, y + h * 0.6, [[0, '#ffb86a'], [1, '#ff6a8a']]); ctx.globalAlpha = 0.25; roundRect(x + w * 0.08, y + h * 0.06, w * 0.84, h * 0.56, w * 0.05); ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = '#e8d6b0'; ctx.lineWidth = Math.max(2, h * 0.012); ctx.beginPath(); ctx.moveTo(x + w * 0.05, ry - h * 0.03); ctx.quadraticCurveTo(cx, ry + h * 0.04, x + w * 0.95, ry - h * 0.03); ctx.stroke();
  ctx.save(); ctx.translate(cx, ry + h * 0.005); ctx.rotate(sway);
  ropeFigure(ctx, h * 0.3, { step:sceneT * 3, glow:0.4, wind:sway * 2 });
  ctx.restore();
}

function drawBasketIcon(x, y, w, h){
  const cx = x + w/2, cy = y + h*0.52;
  // hoop
  ctx.strokeStyle = '#d04000'; ctx.lineWidth = Math.max(3, h*0.04);
  ctx.beginPath(); ctx.ellipse(cx + Math.sin(sceneT*2)*w*0.15, cy - h*0.12, h*0.17, h*0.04, 0, 0, TAU); ctx.stroke();
  // net lines
  ctx.strokeStyle = 'rgba(240,240,240,0.7)'; ctx.lineWidth = 1.5;
  for (let i = -2; i <= 2; i++){
    const nx = cx + Math.sin(sceneT*2)*w*0.15 + i*h*0.08;
    ctx.beginPath(); ctx.moveTo(nx, cy-h*0.08); ctx.lineTo(nx + i*h*0.02, cy+h*0.08); ctx.stroke();
  }
  // ball
  const bx = cx, by = cy + h*0.28 + Math.abs(Math.sin(sceneT*3))*h*0.08;
  drawBasketball(bx, by, h*0.16, sceneT*1.5);
}

function drawMoleIcon(x, y, w, h){
  // Mini mole peeking from a hole
  const cx = x + w / 2, cy = y + h * 0.72, r = h * 0.19;
  // dirt oval
  ctx.fillStyle = '#3a1f0a';
  ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.1, r * 1.1, r * 0.42, 0, 0, TAU); ctx.fill();
  // mole head
  const bob = Math.sin(sceneT * 3) * r * 0.06;
  drawMoleFace(cx, cy - r * 0.3 + bob, r, 1, false, Math.sin(sceneT * 1.5) * 0.08, false);
  // star burst
  for (let i = 0; i < 4; i++){
    const a = i * Math.PI / 2 + sceneT * 1.2;
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * 1.6, cy - r * 1.0 + Math.sin(a) * r * 0.6, r * 0.1, 0, TAU); ctx.fill();
  }
}

/* easeOut helper — MUST be a top-level declaration. A function declared inside
   an if-block is block-scoped under "use strict", so the old typeof guard left
   easeOut undefined for the rest of the file and killed the first frame. */
function easeOut(t){ return 1 - (1-t)*(1-t); }
