/* =====================================================================
   MOLE FACE DRAWING  — full featured, accurate to spec
   ===================================================================== */
function drawMoleFace(cx, cy, r, emerge, isBomb, angle, isGolden){
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle || 0);

  const col   = isGolden ? '#d4aa00' : (isBomb ? '#444' : '#7a4420');
  const fur   = isGolden ? '#e8c840' : (isBomb ? '#555' : '#8f5530');
  const belly = isGolden ? '#ffe080' : (isBomb ? '#666' : '#c27640');

  const rr = r; // shorthand

  // body (rounded rectangle style)
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.ellipse(0, rr * 0.25, rr * 0.72, rr * 0.9, 0, 0, TAU);
  ctx.fill();

  // belly patch
  ctx.fillStyle = belly;
  ctx.beginPath();
  ctx.ellipse(0, rr * 0.42, rr * 0.42, rr * 0.6, 0, 0, TAU);
  ctx.fill();

  // fur texture lines
  ctx.strokeStyle = isGolden ? '#b8960a' : (isBomb ? '#333' : '#6a3a18');
  ctx.lineWidth = Math.max(1, rr * 0.04);
  for (const [fx, fy, ang] of [[-rr*0.5, -rr*0.1, -0.5],[rr*0.5, -rr*0.1, 0.5],[-rr*0.3, rr*0.5, -0.3],[rr*0.3, rr*0.5, 0.3]]){
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(-rr*0.12, 0); ctx.lineTo(rr*0.12, 0); ctx.stroke();
    ctx.restore();
  }

  // head
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(0, -rr * 0.5, rr * 0.58, 0, TAU);
  ctx.fill();

  // ears
  for (const ex of [-1, 1]){
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(ex * rr * 0.52, -rr * 0.95, rr * 0.18, rr * 0.24, ex * 0.3, 0, TAU); ctx.fill();
    ctx.fillStyle = isGolden ? '#ffe080' : '#ff9aaa';
    ctx.beginPath(); ctx.ellipse(ex * rr * 0.52, -rr * 0.95, rr * 0.1, rr * 0.15, ex * 0.3, 0, TAU); ctx.fill();
  }

  // eyes
  const eyeBlink = emerge < 0.4 ? 0 : 1;   // blink when emerging
  for (const ex of [-1, 1]){
    // eye white
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(ex * rr * 0.26, -rr * 0.6, rr * 0.14, rr * 0.14 * eyeBlink, 0, 0, TAU); ctx.fill();
    // pupil
    ctx.fillStyle = isBomb ? '#ff3333' : '#1a0a00';
    ctx.beginPath(); ctx.ellipse(ex * rr * 0.26 + ex * rr * 0.04, -rr * 0.6, rr * 0.08, rr * 0.08 * eyeBlink, 0, 0, TAU); ctx.fill();
    // shine dot
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath(); ctx.arc(ex * rr * 0.22, -rr * 0.65, rr * 0.03, 0, TAU); ctx.fill();
  }

  // nose
  const noseCol = isGolden ? '#d4a000' : (isBomb ? '#ff3333' : '#e55a5a');
  ctx.fillStyle = noseCol;
  ctx.beginPath(); ctx.ellipse(0, -rr * 0.44, rr * 0.13, rr * 0.09, 0, 0, TAU); ctx.fill();

  // nostrils
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  for (const nx of [-1, 1]){
    ctx.beginPath(); ctx.arc(nx * rr * 0.06, -rr * 0.44, rr * 0.03, 0, TAU); ctx.fill();
  }

  // mouth / expression
  ctx.strokeStyle = '#3a1a00'; ctx.lineWidth = Math.max(1, rr * 0.05);
  ctx.beginPath();
  if (isBomb){
    // worried look for bomb
    ctx.arc(0, -rr * 0.28, rr * 0.18, Math.PI * 1.1, Math.PI * 1.9);
  } else {
    ctx.arc(0, -rr * 0.32, rr * 0.2, 0.2, Math.PI - 0.2);
  }
  ctx.stroke();

  // whiskers
  ctx.strokeStyle = isGolden ? '#a08000' : 'rgba(255,255,255,0.65)';
  ctx.lineWidth = Math.max(1, rr * 0.025);
  for (const [wx, wy, wl, wa] of [
    [-rr*0.14, -rr*0.46, rr*0.42, -0.15],
    [-rr*0.14, -rr*0.44, rr*0.38, 0.1],
    [ rr*0.14, -rr*0.46, rr*0.42, Math.PI + 0.15],
    [ rr*0.14, -rr*0.44, rr*0.38, Math.PI - 0.1],
  ]){
    ctx.save(); ctx.translate(wx, wy); ctx.rotate(wa);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(wl, 0); ctx.stroke();
    ctx.restore();
  }

  // golden crown
  if (isGolden){
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.moveTo(-rr*0.3, -rr*1.08);
    ctx.lineTo(-rr*0.3, -rr*1.3);
    ctx.lineTo(-rr*0.15, -rr*1.18);
    ctx.lineTo(0, -rr*1.38);
    ctx.lineTo(rr*0.15, -rr*1.18);
    ctx.lineTo(rr*0.3, -rr*1.3);
    ctx.lineTo(rr*0.3, -rr*1.08);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#a08000'; ctx.lineWidth = 2; ctx.stroke();
  }

  // bomb-specific fuse
  if (isBomb){
    ctx.strokeStyle = '#888'; ctx.lineWidth = Math.max(2, rr * 0.07);
    ctx.beginPath(); ctx.moveTo(0, -rr * 1.0); ctx.quadraticCurveTo(rr * 0.2, -rr * 1.2, rr * 0.1, -rr * 1.4); ctx.stroke();
    // spark
    if (Math.sin(sceneT * 20) > 0){
      ctx.fillStyle = '#ff0'; ctx.beginPath(); ctx.arc(rr * 0.1, -rr * 1.4, rr * 0.08, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f80'; ctx.beginPath(); ctx.arc(rr * 0.1, -rr * 1.4, rr * 0.05, 0, TAU); ctx.fill();
    }
  }

  ctx.restore();
}

/* ---- Sound effects ---- */
function wmSnd(id){
  try {
    if (id === 'whack'){
      zNoiseBurst(0.06, 0.55, 'bandpass', 320, { q: 8, to: 0.0, att: 0.005 });
      zTone(220, 0.09, 'square', 0.18, { to: 0.0, att: 0.005 });
    } else if (id === 'golden'){
      zTone(660, 0.08, 'sine', 0.4, { att: 0.01 });
      zTone(880, 0.12, 'sine', 0.3, { att: 0.01, delay: 0.04 });
    } else if (id === 'bomb'){
      zNoiseBurst(0.18, 0.7, 'lowpass', 80, { q: 1, to: 0.0, att: 0.005 });
    } else if (id === 'over'){
      zTone(330, 0.15, 'sine', 0.4, { att: 0.01 });
      zTone(220, 0.3,  'sine', 0.35, { att: 0.01, delay: 0.15 });
    }
  } catch(e){}
}
