/* =====================================================================
   BALLOON BURST — balloons float up from the bottom. Reach up and pop them with either hand.
   Normal = points · Golden = lots of points · Spiky = costs a life.
   It gets faster over time, then the wind starts blowing the balloons sideways.
   Pop lots of balloons in a quick chain to earn coins.
   ===================================================================== */
const BCOLORS = ['#ff5a6e', '#ffb02e', '#4fd27a', '#4db8ff', '#b46bff', '#ff7ad9'];
const BSKY = [
  { name:'Sunny Sky',   top:'#6cc6ff', bot:'#dff4ff' },
  { name:'Sunset Drift',top:'#ff8a5b', bot:'#ffe0b0' },
  { name:'Starry Night',top:'#141a4d', bot:'#5a4aa8', stars:true },
];
const mixHex = (hex, to, k) => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return `rgb(${Math.round(r + (to - r) * k)},${Math.round(g + (to - g) * k)},${Math.round(b + (to - b) * k)})`; };
const lighten = (hex, k) => mixHex(hex, 255, k), shade = (hex, k) => mixHex(hex, 0, 1 - k);
const CHAIN_WINDOW = 1.4;       // seconds you have to pop the next balloon to keep the chain alive

scenes.balloon = {
  game:true, ownCursors:true, music:'balloon', hint:'Reach up and pop balloons with either hand · avoid the spiky ones!',
  enter(){
    Object.assign(this, { balloons:[], parts:[], pops:[], clouds:[], score:0, lives:3, t:0, spawnT:0.6, state:'ready', readyT:2.6, chain:0, bestChain:0, chainT:0, popped:0, golds:0,
      shake:0, flash:0, flashCol:'255,255,255', inv:0, wind:0, windT:0, windMsg:false, coinN:0, best:+store.get('mp-best-balloon', 0), sky:0, banner:{ text:BSKY[0].name, t:0 }, banked:false });
    for (let i = 0; i < 7; i++) this.clouds.push({ x:rand(0, 1), y:rand(0.05, 0.6), s:rand(0.6, 1.5), v:rand(0.004, 0.012) });
    Music.setLevel(0.5);
  },
  exit(){ Music.setLevel(1); pSlideStop(this); if (!this.banked) { this.banked = true; /* coins were paid straight into the wallet as they were earned */ } },
  mult(){ return 1 + Math.min(3, Math.floor(this.chain / 10)); },
  spawn(){
    const t = this.t, r = Math.random(), pSpike = Math.min(0.3, 0.1 + t * 0.0018), pGold = 0.07;
    const type = r < pSpike ? 'spike' : r > 1 - pGold ? 'gold' : 'normal';
    const rad = H * (type === 'gold' ? 0.062 : type === 'spike' ? 0.078 : rand(0.07, 0.092));
    const up = H * (0.2 + Math.min(0.32, t * 0.0026)) * (type === 'gold' ? 1.35 : 1) * rand(0.85, 1.2);
    this.balloons.push({ type, x:rand(rad, W - rad), y:H + rad * 1.6, vx:0, up, rad, col:pick(BCOLORS), ph:rand(0, TAU), sway:rand(0.5, 1.2) });
    bbSnd.spawn(this.balloons[this.balloons.length - 1]);
  },
  burstAt(b, big){
    this.popFx(b, big);   // shreds, confetti, flash and the falling string (65b_balloonart.js)
  },
  update(dt){
    this.parts = stepParts(this.parts, dt); this.pops = stepPops(this.pops, dt);
    this.banner.t += dt; this.shake = Math.max(0, this.shake - dt * 3); this.flash = Math.max(0, this.flash - dt * 2.5); this.inv = Math.max(0, this.inv - dt);
    for (const c of this.clouds) { c.x += c.v * dt; if (c.x > 1.2) { c.x = -0.2; c.y = rand(0.05, 0.6); } }
    if (this.state === 'ready') { const p = this.readyT; this.readyT -= dt; if (Math.ceil(p) !== Math.ceil(this.readyT) && this.readyT > 0) bbSnd.tick(); if (this.readyT <= 0) { this.state = 'play'; bbSnd.go(); this.goFx(); } return; }
    this.t += dt;
    const sk = Math.floor(this.t / 60) % BSKY.length;
    if (sk !== this.sky) { this.skyFrom = this.sky; this.skyFade = 0; this.sky = sk; this.banner = { text:BSKY[sk].name, t:0 }; bbSnd.sky(sk); }
    Music.setLevel(clamp(0.4 + this.t / 120, 0, 1));
    if (!this.vs) Music.setTempo(0.95 + Math.min(0.25, this.t / 400));

    // wind starts after ~25 s and slowly gets stronger: gentle gusts that push balloons sideways
    const amp = this.t < 25 ? 0 : Math.min(1, (this.t - 25) / 110);
    this.windT += dt;
    const target = amp * Math.sin(this.windT * 0.45) * (0.6 + 0.4 * Math.sin(this.windT * 1.3));
    this.wind += (target - this.wind) * Math.min(1, dt * 1.5);
    if (amp > 0 && !this.windMsg) { this.windMsg = true; this.bannerFx('The wind is picking up!', '#dff6ff', '150,220,255'); bbSnd.windStart(); }

    // chain timeout
    if (this.chain > 0) { this.chainT -= dt; if (this.chainT <= 0) { if (this.chain >= 5) { pop(this.pops, W / 2, H * 0.4, `Chain ${this.chain} ended`, '#e8f4ff', 0.035, 1); bbSnd.chainEnd(this.chain); } this.chain = 0; } }

    // spawn: quicker and quicker, often in little groups
    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      const n = 1 + (Math.random() < Math.min(0.5, this.t / 150) ? 1 : 0) + (Math.random() < Math.min(0.3, this.t / 250) ? 1 : 0);
      for (let i = 0; i < n; i++) this.spawn();
      this.spawnT = Math.max(0.3, 1.05 - this.t * 0.0075) + n * 0.12;
    }

    // popping: the hand (or the path it just swept) touches a balloon
    const pts = cursors().map(c => ({ x:c.x, y:c.y }));
    const segs = I.segments.filter(s => s.speed >= 0);
    const reach = H * 0.03;
    for (const b of this.balloons) {
      if (b.dead) continue;
      b.ph += dt * b.sway * 2.2;
      b.vx += (this.wind * H * 0.5 - b.vx) * Math.min(1, dt * 1.2);
      b.x += (b.vx + Math.sin(b.ph) * H * 0.03) * dt; b.y -= b.up * dt;
      if (b.x < b.rad) { b.x = b.rad; b.vx = Math.abs(b.vx) * 0.5; } if (b.x > W - b.rad) { b.x = W - b.rad; b.vx = -Math.abs(b.vx) * 0.5; }
      let hit = pts.some(p => Math.hypot(p.x - b.x, (p.y - b.y) * 0.9) < b.rad * 1.05 + reach);
      if (!hit) for (const s of segs) { const dx = s.x2 - s.x1, dy = s.y2 - s.y1, l2 = dx * dx + dy * dy || 1, u = clamp(((b.x - s.x1) * dx + (b.y - s.y1) * dy) / l2, 0, 1); if (Math.hypot(s.x1 + dx * u - b.x, (s.y1 + dy * u - b.y) * 0.9) < b.rad * 1.0 + reach) { hit = true; break; } }
      if (hit) this.hitBalloon(b);
    }
    this.balloons = this.balloons.filter(b => !b.dead && b.y > -b.rad * 3);

    if (this.lives <= 0) go('over', { game:'balloon', score:this.score, detail:`${this.popped} balloons · best chain ${this.bestChain} · ${this.golds} golden`, coins:this.coinN });
  },
  hitBalloon(b){
    b.dead = true;
    if (b.type === 'spike') {
      this.burstAt(b, true);
      if (this.inv > 0) { bbSnd.pop(b, 0); return; }
      this.lives--; this.inv = 1.2; this.shake = 1; this.flash = 0.5; this.flashCol = '255,60,60'; this.chain = 0; bbSnd.spike(b); this.hurtFx(b);
      pop(this.pops, b.x, b.y, 'Ouch!  -1 ♥', '#ff5a5a', 0.06, 1.1);
      return;
    }
    const gold = b.type === 'gold', m = this.mult(), pts = (gold ? 50 : 10) * m;
    this.score += pts; this.popped++; if (gold) this.golds++;
    this.chain++; this.chainT = CHAIN_WINDOW; this.bestChain = Math.max(this.bestChain, this.chain);
    this.burstAt(b, gold);
    bbSnd.pop(b, this.chain);
    if (gold) { bbSnd.gold(b); this.goldFx(b); this.flash = 0.3; this.flashCol = '255,225,90'; }
    pop(this.pops, b.x, b.y, `+${pts}`, gold ? '#ffe14a' : '#fff', gold ? 0.06 : 0.04, 0.8);
    // quick-chain coins: every 10 balloons popped in a row (each within ~1.4 s of the last) pays 1, 2, 3... coins
    if (this.chain > 0 && this.chain % 10 === 0) {
      const c = Math.min(5, this.chain / 10);
      this.coinN += earnCoins(c); bbSnd.chain(c);
      this.chainFx(this.chain, c);
    }
  },
  rescale(sc){ for (const arr of [this.parts, this.pops, this.fx || [], this.amb || []]) for (const o of arr) sc(o, true); for (const b of this.balloons) { b.r = b.rad; sc(b, true); b.up *= b.r / b.rad; b.rad = b.r; delete b.r; } },   // balloons keep their size relative to the screen

  draw(now){
    const S = BSKY[this.sky];
    ctx.save();
    if (this.shake > 0) ctx.translate(rand(-1, 1) * this.shake * H * 0.012, rand(-1, 1) * this.shake * H * 0.012);
    ctx.drawImage(cachedLayer('bb' + this.sky, g => {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, S.top); gr.addColorStop(1, S.bot); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      if (S.stars) { g.fillStyle = '#fff'; for (let n = 0; n < 80; n++) { g.globalAlpha = rand(0.3, 1); g.beginPath(); g.arc(rand(0, W), rand(0, H * 0.7), rand(1, 2.2), 0, TAU); g.fill(); } g.globalAlpha = 1; }
    }), 0, 0);
    for (const c of this.clouds) { const x = c.x * W, y = c.y * H, r = H * 0.05 * c.s; ctx.fillStyle = this.sky === 2 ? 'rgba(180,170,255,0.18)' : 'rgba(255,255,255,0.7)'; for (const [dx, dy, k] of [[0, 0, 1], [0.9, 0.1, 0.8], [-0.9, 0.12, 0.75], [0.35, -0.35, 0.7]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, r * k, 0, TAU); ctx.fill(); } }
    // wind streaks
    if (Math.abs(this.wind) > 0.08) {
      ctx.strokeStyle = this.sky === 2 ? 'rgba(220,220,255,0.25)' : 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2;
      for (let i = 0; i < 12; i++) { const y = (i * 0.083 + 0.03) * H, x = ((i * 211 + sceneT * 600 * this.wind) % (W + 200) + W + 200) % (W + 200) - 100, l = Math.abs(this.wind) * W * 0.12; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sign(this.wind) * l, y + 2); ctx.stroke(); }
    }
    for (const b of this.balloons) this.drawBalloon(b);
    drawParts(this.parts); drawPops(this.pops);
    ctx.restore();
    if (this.flash > 0) { ctx.fillStyle = `rgba(${this.flashCol},${this.flash * 0.4})`; ctx.fillRect(0, 0, W, H); }
    this.drawHud();
    if (this.state === 'ready') {
      const n = Math.ceil(this.readyT);
      text(n > 0 && this.readyT < 2.5 ? String(n) : 'Get ready!', W / 2, H * 0.45, H * 0.2, '#fff');
      text('Pop the balloons with your hands · avoid the spiky ones', W / 2, H * 0.6, H * 0.03, '#fff', 'center', 700);
    }
  },
  drawBalloon(b){
    const r = b.rad, sw = Math.sin(b.ph) * r * 0.08;
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(clamp(b.vx / (H * 1.5), -0.25, 0.25));
    // string
    ctx.strokeStyle = b.type === 'spike' ? 'rgba(60,40,60,0.7)' : 'rgba(80,80,100,0.6)'; ctx.lineWidth = Math.max(1.5, r * 0.04);
    ctx.beginPath(); ctx.moveTo(0, r * 1.2); ctx.bezierCurveTo(sw * 3, r * 1.7, -sw * 3, r * 2.1, sw, r * 2.6); ctx.stroke();
    if (b.type === 'gold') { const gl = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 2.2); gl.addColorStop(0, 'rgba(255,225,90,0.5)'); gl.addColorStop(1, 'rgba(255,225,90,0)'); ctx.fillStyle = gl; ctx.fillRect(-r * 2.2, -r * 2.2, r * 4.4, r * 4.4); }
    if (b.type === 'spike') {      // spikes first, so the body sits on top
      ctx.fillStyle = '#3a1630'; const n = 12;
      for (let i = 0; i < n; i++) { const a = i / n * TAU + Math.sin(sceneT * 2) * 0.05; ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.17) * r * 1.0, Math.sin(a - 0.17) * r * 1.1); ctx.lineTo(Math.cos(a) * r * 1.45, Math.sin(a) * r * 1.55); ctx.lineTo(Math.cos(a + 0.17) * r * 1.0, Math.sin(a + 0.17) * r * 1.1); ctx.closePath(); ctx.fill(); }
    }
    const bc = b.type === 'gold' ? ['#fff3a0', '#ffc800', '#c98a00'] : b.type === 'spike' ? ['#c04a6a', '#7a1f4a', '#3a1630'] : [lighten(b.col, 0.5), b.col, shade(b.col, 0.7)];
    const gr = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r * 1.15); gr.addColorStop(0, bc[0]); gr.addColorStop(0.55, bc[1]); gr.addColorStop(1, bc[2]);
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 1.12, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = bc[2]; ctx.beginPath(); ctx.moveTo(-r * 0.12, r * 1.1); ctx.lineTo(r * 0.12, r * 1.1); ctx.lineTo(0, r * 1.25); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-r * 0.38, -r * 0.45, r * 0.16, r * 0.3, -0.5, 0, TAU); ctx.fill();
    if (b.type === 'spike') {      // angry face
      ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.3); ctx.lineTo(-r * 0.12, -r * 0.1); ctx.moveTo(r * 0.5, -r * 0.3); ctx.lineTo(r * 0.12, -r * 0.1); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-r * 0.3, 0.02 * r, r * 0.08, 0, TAU); ctx.arc(r * 0.3, 0.02 * r, r * 0.08, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-r * 0.35, r * 0.5); for (let i = 0; i <= 6; i++) ctx.lineTo(-r * 0.35 + i * r * 0.117, r * (0.5 + (i % 2 ? 0.1 : -0.02))); ctx.stroke();
    }
    if (b.type === 'gold') { ctx.fillStyle = '#fff'; const tw = 0.6 + 0.4 * Math.sin(sceneT * 8 + b.ph); ctx.globalAlpha = tw; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, rr = i % 2 ? r * 0.12 : r * 0.3; ctx.lineTo(r * 0.35 + Math.cos(a) * rr * 0.6, -r * 0.35 + Math.sin(a) * rr * 0.6); } ctx.fill(); ctx.globalAlpha = 1; text('★', 0, r * 0.05, r * 0.7, '#fff6c8'); }
    ctx.restore();
  },
  drawHud(){
    const fk = Math.min(1, W / (H * 1.3));
    text(String(this.score), W * 0.04, H * 0.085, H * 0.075 * fk, '#fff', 'left');
    text(`Best ${this.best}`, W * 0.04, H * 0.14, H * 0.03 * fk, 'rgba(255,255,255,0.85)', 'left', 600);
    text(`● ${this.coinN} coins`, W * 0.04, H * 0.185, H * 0.032 * fk, '#ffd23f', 'left', 800);
    for (let i = 0; i < 3; i++) text('♥', W * (0.86 + i * 0.045), H * 0.07, H * 0.06 * fk, i < this.lives ? '#ff3b6b' : 'rgba(255,255,255,0.4)');
    if (this.chain >= 2) {
      const k = clamp(this.chainT / CHAIN_WINDOW, 0, 1), bw = Math.min(W * 0.25, H * 0.5);
      text(`Chain ${this.chain}  ×${this.mult()}`, W / 2, H * 0.085, H * 0.055 * fk, this.mult() > 1 ? '#ffe14a' : '#fff');
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; roundRect(W / 2 - bw / 2, H * 0.105, bw, H * 0.014, H * 0.007); ctx.fill();
      ctx.fillStyle = k > 0.35 ? '#7fe6ff' : '#ff8a5b'; roundRect(W / 2 - bw / 2, H * 0.105, Math.max(H * 0.014, bw * k), H * 0.014, H * 0.007); ctx.fill();
      const nx = (Math.floor(this.chain / 10) + 1) * 10; text(`coins at ${nx}`, W / 2, H * 0.145, H * 0.022 * fk, 'rgba(255,255,255,0.85)', 'center', 600);
    }
    if (Math.abs(this.wind) > 0.12) text(`${this.wind > 0 ? '→' : '←'} wind`, W / 2, H * 0.95, H * 0.035 * fk, 'rgba(255,255,255,0.85)', 'center', 700);
    if (this.banner.t < 2.4) { ctx.globalAlpha = Math.min(1, (2.4 - this.banner.t) * 2); text(this.banner.text, W / 2, H * 0.3, H * 0.06 * fk, '#fff'); ctx.globalAlpha = 1; }
  },
};
