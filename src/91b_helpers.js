/* =====================================================================
   DRAWING HELPERS
   ===================================================================== */

function drawBasketballCourt(){
  // hardwood floor
  const floorY = H * 0.72;
  for (let fy = floorY; fy < H; fy += H*0.028){
    ctx.fillStyle = `hsl(28,${60 - ((fy-floorY)/H)*20}%,${22 + ((fy-floorY)/H)*8}%)`;
    ctx.fillRect(0, fy, W, H*0.028 + 1);
  }
  // floor shine
  const shine = ctx.createLinearGradient(0, floorY, 0, H);
  shine.addColorStop(0, 'rgba(255,180,80,0.08)');
  shine.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shine; ctx.fillRect(0, floorY, W, H - floorY);

  // court lines
  ctx.strokeStyle = 'rgba(255,200,100,0.22)';
  ctx.lineWidth = Math.max(2, H*0.004);
  ctx.beginPath(); ctx.moveTo(0, floorY); ctx.lineTo(W, floorY); ctx.stroke();

  // three-point arc hint (decorative)
  ctx.beginPath(); ctx.arc(W*0.5, floorY, W*0.28, Math.PI, 0); ctx.stroke();

  // sky / wall gradient
  const wallGr = ctx.createLinearGradient(0,0,0,floorY);
  wallGr.addColorStop(0,'#0d1a2e'); wallGr.addColorStop(1,'#1a2a40');
  ctx.fillStyle = wallGr; ctx.fillRect(0,0,W,floorY);

  // arena lights
  for (let li = 0; li < 4; li++){
    const lx = W*(0.15 + li*0.23), ly = H*0.04;
    ctx.fillStyle = 'rgba(255,240,180,0.55)';
    ctx.beginPath(); ctx.arc(lx, ly, H*0.018, 0, TAU); ctx.fill();
    const lg = ctx.createRadialGradient(lx,ly,0,lx,ly,H*0.22);
    lg.addColorStop(0,'rgba(255,240,160,0.13)'); lg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx,ly,H*0.22,0,TAU); ctx.fill();
  }
}

function drawBackboard(hx, hy, rimR){
  // backboard rectangle
  const bw = rimR * 3.6, bh = rimR * 2.4;
  const bx = hx - bw/2, by = hy - bh - rimR*0.3;

  // board
  ctx.fillStyle = 'rgba(220,235,255,0.92)';
  roundRect(bx, by, bw, bh, rimR*0.18); ctx.fill();
  ctx.strokeStyle = '#ff6600'; ctx.lineWidth = Math.max(2, rimR*0.14);
  roundRect(bx, by, bw, bh, rimR*0.18); ctx.stroke();

  // inner target rectangle
  const iw = bw*0.52, ih = bh*0.44;
  const ix = hx - iw/2, iy = by + bh*0.44;
  ctx.strokeStyle = '#ff6600'; ctx.lineWidth = Math.max(2, rimR*0.1);
  roundRect(ix, iy, iw, ih, rimR*0.08); ctx.stroke();

  // pole
  ctx.fillStyle = '#8898bb';
  ctx.fillRect(hx - rimR*0.12, hy - rimR*2.6, rimR*0.24, rimR*2.6);

  // arm connecting rim to board
  ctx.strokeStyle = '#8898bb'; ctx.lineWidth = rimR*0.18;
  ctx.beginPath(); ctx.moveTo(hx + rimR, hy); ctx.lineTo(hx + rimR*0.1, hy - rimR*0.3); ctx.stroke();
}

function drawHoopRim(hx, hy, rimR, flash){
  const rimCol = flash > 0 ? `hsl(${30 + flash*20},100%,${55 + flash*25}%)` : '#d04000';
  ctx.strokeStyle = rimCol;
  ctx.lineWidth = Math.max(4, rimR * 0.22);
  ctx.beginPath(); ctx.ellipse(hx, hy, rimR, rimR * 0.22, 0, 0, TAU); ctx.stroke();

  // inner highlight
  ctx.strokeStyle = flash > 0 ? '#fff' : '#ff8030';
  ctx.lineWidth = Math.max(2, rimR * 0.08);
  ctx.beginPath(); ctx.ellipse(hx, hy - rimR*0.04, rimR*0.78, rimR*0.14, 0, Math.PI*1.1, Math.PI*1.9); ctx.stroke();
}

function drawBasketNet(hx, hy, rimR, netH, shake){
  const segs = 10, shakeAmt = shake * rimR * 0.14;
  ctx.strokeStyle = 'rgba(240,240,240,0.82)';
  ctx.lineWidth = Math.max(1, rimR*0.055);

  // vertical net strings
  for (let i = 0; i <= segs; i++){
    const t  = i / segs;
    const tx = hx - rimR + t * rimR * 2; // top x
    const bx = hx + (tx - hx) * 0.42 + Math.sin(sceneT*4 + i) * shakeAmt; // bottom x converges
    const by = hy + netH + Math.sin(sceneT*5 + i*0.7) * shakeAmt;
    ctx.beginPath();
    ctx.moveTo(tx, hy);
    ctx.quadraticCurveTo(tx + (bx-tx)*0.4, hy + netH*0.55, bx, by);
    ctx.stroke();
  }

  // horizontal rings (3 levels)
  for (let row = 1; row <= 3; row++){
    const frac = row / 3.5;
    const rw   = rimR * (1 - frac * 0.6);
    const ry   = hy + netH * frac;
    const sway = Math.sin(sceneT*4 + row) * shakeAmt * frac;
    ctx.beginPath(); ctx.ellipse(hx + sway, ry, rw, rw*0.18, 0, 0, TAU); ctx.stroke();
  }
}

function drawBasketball(cx, cy, r, spin){
  // main ball — orange with realistic shading
  const grad = ctx.createRadialGradient(cx - r*0.3, cy - r*0.35, r*0.05, cx, cy, r*1.1);
  grad.addColorStop(0,  '#ff9b3f');
  grad.addColorStop(0.4,'#e86000');
  grad.addColorStop(0.75,'#b84000');
  grad.addColorStop(1,  '#6a1800');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();

  // black seam lines (curved, rotating with spin)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(spin);
  ctx.strokeStyle = '#1a0800';
  ctx.lineWidth = Math.max(1, r*0.065);

  // vertical seam
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.bezierCurveTo(r*0.6, -r*0.3, r*0.6, r*0.3, 0, r);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.bezierCurveTo(-r*0.6, -r*0.3, -r*0.6, r*0.3, 0, r);
  ctx.stroke();

  // horizontal seam
  ctx.beginPath();
  ctx.moveTo(-r, 0);
  ctx.bezierCurveTo(-r*0.3, -r*0.55, r*0.3, -r*0.55, r, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-r, 0);
  ctx.bezierCurveTo(-r*0.3, r*0.55, r*0.3, r*0.55, r, 0);
  ctx.stroke();

  ctx.restore();

  // specular highlight
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath(); ctx.ellipse(cx - r*0.3, cy - r*0.32, r*0.22, r*0.14, -0.6, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath(); ctx.ellipse(cx - r*0.1, cy - r*0.18, r*0.35, r*0.2, -0.4, 0, TAU); ctx.fill();
}

/* ---- sound effects ---- */
function bkSnd(id){
  try {
    if (id === 'throw'){
      zNoiseBurst(0.08, 0.3, 'bandpass', 180, { q:5, to:0.0, att:0.01 });
    } else if (id === 'score'){
      zTone(660, 0.08, 'sine', 0.4, { att:0.01 });
      zTone(880, 0.14, 'sine', 0.35, { att:0.01, delay:0.06 });
      zTone(1100, 0.1, 'sine', 0.25, { att:0.01, delay:0.13 });
    } else if (id === 'rim'){
      zTone(260, 0.12, 'square', 0.3, { att:0.005, to:0.0 });
      zNoiseBurst(0.06, 0.25, 'bandpass', 400, { q:3, att:0.005 });
    } else if (id === 'bounce'){
      zTone(180, 0.07, 'square', 0.15, { att:0.005, to:0.0 });
    } else if (id === 'over'){
      zTone(330, 0.15, 'sine', 0.4, { att:0.01 });
      zTone(220, 0.3,  'sine', 0.35, { att:0.01, delay:0.15 });
    }
  } catch(e){}
}
