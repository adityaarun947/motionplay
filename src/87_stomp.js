/* =====================================================================
   BEAT STOMP — a rhythm game. Move cards slide along the stage on the beat;
   do each move (hands up, claps, leans, stomps, squats, jumps…) as its card reaches the ring.
   PERFECT / GREAT / GOOD by timing · combos raise the multiplier · drops are FEVER (×2) · hold cards for bonus beats.
   Misses drain the crowd's hype; if it runs out the crowd goes home (not in the Easy song).
   The song is played by its own little band, scheduled on the audio clock so the cards land exactly on the beat.
   Rules here; drawing, effects and sound design in 87b_stompart.js.
   ===================================================================== */
const BS_LAT = 0.13;                                     // camera → tablet → TV delay, taken off when judging body moves
const BS_WIN = { perfect:0.16, great:0.3, good:0.46 };   // seconds either side of the beat
const BS_LOOK = 2.6;                                      // seconds a card is on the lane before it reaches the ring
const BS_PTS = { perfect:300, great:200, good:100 };
// fig = how the pictogram on the card stands (same mirror-style as the coach: "left" is on the left of the screen)
const BS_MOVES = {
  lArm:  { say:'LEFT HAND UP',   col:'#ff5a6e', fig:{ aL:168, aR:14 } },
  rArm:  { say:'RIGHT HAND UP',  col:'#ffb02e', fig:{ aL:14, aR:168 } },
  both:  { say:'RAISE THE ROOF', col:'#ff7ad9', fig:{ aL:162, aR:162 }, hold:true },
  out:   { say:'ARMS OUT WIDE',  col:'#3ee0c0', fig:{ aL:90, aR:90 }, hold:true },
  clap:  { say:'CLAP!',          col:'#ffe14a', fig:{ clap:1 }, event:true },
  hips:  { say:'HANDS ON HIPS',  col:'#4fd27a', fig:{ hips:1 }, hold:true },
  leanL: { say:'LEAN LEFT',      col:'#7fe6ff', fig:{ lean:-20, aL:24, aR:24 }, hold:true },
  leanR: { say:'LEAN RIGHT',     col:'#ff9a3f', fig:{ lean:20, aL:24, aR:24 }, hold:true },
  kneeL: { say:'LEFT STOMP',     col:'#4db8ff', fig:{ kL:0.9, aL:30, aR:30 }, legs:true },
  kneeR: { say:'RIGHT STOMP',    col:'#b46bff', fig:{ kR:0.9, aL:30, aR:30 }, legs:true },
  squat: { say:'SQUAT DOWN',     col:'#9be36f', fig:{ squat:1, aL:70, aR:70 }, legs:true },
  jump:  { say:'JUMP!',          col:'#ff4f8a', fig:{ up:1, aL:155, aR:155 }, legs:true, event:true },
};
// the song form (bars): intro has the count-in, drops are FEVER
const BS_FORM = [['intro', 4], ['verse', 8], ['build', 4], ['drop', 8], ['break', 4], ['verse', 8], ['build', 4], ['drop', 8], ['outro', 4]];
const BS_SONGS = [
  { id:'sunny', name:'Sunny Groove', sub:'Easy · arms, claps & leans', tag:'Seniors welcome · no fail', bpm:96, col:'#ffb02e', col2:'#ff5a8a', C:'senior', fail:false, style:'disco', seed:11, hold:0.4,
    gaps:{ verse:4, build:4, drop:2, break:4, outro:4 }, pool:['lArm', 'rArm', 'both', 'out', 'clap', 'hips', 'leanL', 'leanR'], dropPool:['lArm', 'rArm', 'clap', 'out', 'both'],
    prog:[[65, 69, 72], [62, 65, 69], [58, 62, 65], [60, 64, 67]], roots:[41, 38, 34, 36],
    lead:melody('0:81:2 2:84:2 4:86:3 8:84:2 10:81:2 12:79:3 16:77:2 18:81:2 20:84:2 22:86:2 24:84:4 32:82:2 34:81:2 36:79:2 38:81:2 40:77:4 44:79:2 46:81:2 48:84:3 52:86:2 54:84:2 56:81:6'),
    pal:{ bg0:'#1c0a2a', bg1:'#47124a', a:'255,176,46', b:'255,90,138', c:'255,230,120' } },
  { id:'neon', name:'Neon Nights', sub:'Normal · arms, leans & stomps', tag:'Kids & family', bpm:106, col:'#ff4fd8', col2:'#29e3ff', C:'kids', fail:true, style:'synth', seed:23, hold:0.25,
    gaps:{ verse:4, build:2, drop:2, break:4, outro:4 }, pool:['lArm', 'rArm', 'both', 'out', 'clap', 'hips', 'leanL', 'leanR', 'kneeL', 'kneeR', 'squat'], dropPool:['lArm', 'rArm', 'clap', 'kneeL', 'kneeR', 'both', 'out', 'squat'],
    prog:[[57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62]], roots:[33, 29, 36, 31],
    lead:melody('0:76:4 4:79:2 6:76:2 8:74:4 12:72:4 16:77:4 20:76:2 22:74:2 24:72:6 32:79:4 36:81:2 38:79:2 40:76:4 44:74:4 48:72:2 50:74:2 52:76:4 56:71:6'),
    pal:{ bg0:'#0a0626', bg1:'#2a0f5e', a:'255,79,216', b:'41,227,255', c:'180,120,255' } },
  { id:'hyper', name:'Hyper Jump', sub:'Hard · jumps, squats & doubles', tag:'Full-body workout', bpm:120, col:'#29e3ff', col2:'#9be36f', C:'kids', fail:true, style:'edm', seed:37, hold:0.15, doubles:true,
    gaps:{ verse:2, build:2, drop:2, break:4, outro:2 }, pool:['lArm', 'rArm', 'both', 'out', 'clap', 'hips', 'leanL', 'leanR', 'kneeL', 'kneeR', 'squat', 'jump'], dropPool:['clap', 'jump', 'squat', 'kneeL', 'kneeR', 'both', 'lArm', 'rArm'],
    prog:[[62, 65, 69], [58, 62, 65], [65, 69, 72], [60, 64, 67]], roots:[38, 34, 41, 36],
    lead:melody('0:81:1 2:81:1 3:79:1 4:77:2 6:74:2 8:77:1 10:79:1 11:81:2 14:84:2 16:82:1 18:82:1 19:81:1 20:79:2 22:77:2 24:74:4 32:81:1 34:81:1 35:79:1 36:77:2 38:74:2 40:72:2 42:74:2 44:77:2 46:79:2 48:81:2 50:84:2 52:86:3 56:84:2 58:81:2 60:79:3'),
    pal:{ bg0:'#020a1e', bg1:'#06304a', a:'41,227,255', b:'155,227,111', c:'255,79,138' } },
];
// section of a bar → { name, start, bars, i (bar within section) }
function bsSection(bar){ let s = 0; for (const [name, n] of BS_FORM) { if (bar < s + n) return { name, start:s, bars:n, i:bar - s }; s += n; } return { name:'end', start:s, bars:0, i:0 }; }
const BS_BARS = BS_FORM.reduce((a, [, n]) => a + n, 0);

// the chart: cards on beats, chosen so each move flows into the next
function bsChart(song, legsOK){
  const R = mulberry32(song.seed * 977 + (legsOK ? 1 : 0)), notes = [], ok = id => legsOK || !BS_MOVES[id].legs;
  const pool = song.pool.filter(ok), dropPool = song.dropPool.filter(ok);
  let last = null, bar0 = 0;
  const pick2 = (arr, gapSec) => {
    let c = arr.filter(id => id !== last && !(gapSec < 1.4 && BS_MOVES[id].legs && last && BS_MOVES[last].legs && !(id === 'jump' && last === 'squat')));
    if (!c.length) c = arr.filter(id => id !== last); if (!c.length) c = arr;
    return c[Math.floor(R() * c.length)];
  };
  const spb = 60 / song.bpm;
  for (const [name, n] of BS_FORM) {
    const gap = song.gaps[name];
    if (gap) {
      const first = bar0 * 4, end = name === 'outro' ? bar0 * 4 + 4 : (bar0 + n) * 4 - (name === 'build' ? 1 : 0);
      let k = 0;
      for (let b = first; b < end; b += gap, k++) {
        let id;
        if (name === 'drop' && k === 0) id = 'both';                                      // every drop opens with RAISE THE ROOF
        else if (name === 'build') id = ['lArm', 'rArm'][k % 2] === last ? (k % 2 ? 'lArm' : 'rArm') : ['lArm', 'rArm'][k % 2];   // builds ping-pong left/right
        else id = pick2(name === 'drop' ? dropPool : pool, gap * spb);
        if (!ok(id)) id = pick2(pool, gap * spb);
        const M = BS_MOVES[id];
        let hold = 0;
        if (M.hold && gap >= 4 && name !== 'build' && R() < song.hold) hold = 2;
        notes.push({ beat:b, id, hold });
        if (song.doubles && name === 'drop' && (id === 'clap' || id === 'jump') && R() < 0.5 && b + 1 < end) notes.push({ beat:b + 1, id, hold:0, dbl:true });
        last = id;
      }
    }
    bar0 += n;
  }
  // the big finish: one last RAISE THE ROOF held to the end
  notes.push({ beat:(BS_BARS - 2) * 4, id:'both', hold:4, finale:true });
  notes.sort((a, b) => a.beat - b.beat);
  return notes.map(n => Object.assign(n, { T:n.beat * spb, T2:(n.beat + n.hold) * spb, st:'wait', best:Infinity, bd:0, grade:null, held:0, ticks:0, off:0 }));
}

/* ---------------- the band: every sound is scheduled ahead on the audio clock ---------------- */
const BSA = {
  ready:false,
  init(){
    if (this.ready || !actx) return; Music.init();
    const dest = Music.master || actx.destination;
    this.filt = actx.createBiquadFilter(); this.filt.type = 'lowpass'; this.filt.frequency.value = 18000; this.filt.Q.value = 0.9;
    this.song = actx.createGain(); this.song.gain.value = 0.95; this.song.connect(this.filt);
    this.ana = actx.createAnalyser(); this.ana.fftSize = 64; this.ana.smoothingTimeConstant = 0.6; this.filt.connect(this.ana);
    this.filt.connect(dest);
    this.pump = actx.createGain(); this.pump.connect(this.song);                 // chords & pads "breathe" with the kick
    this.rev = actx.createConvolver(); const n = actx.sampleRate * 1.8, ir = actx.createBuffer(2, n, actx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
    this.rev.buffer = ir; this.revIn = actx.createGain(); this.revIn.gain.value = 0.32; this.revIn.connect(this.rev); this.rev.connect(this.song);
    this.fx = actx.createGain(); this.fx.gain.value = 0.9; this.fx.connect(actx.destination);   // hit sounds (not muted with the music)
    this.fbin = new Uint8Array(this.ana.frequencyBinCount);
    this.ready = true;
  },
  o(t, f, dur, type, vol, dest, x = {}){
    const o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (x.det) o.detune.value = x.det;
    if (x.to) o.frequency.exponentialRampToValueAtTime(x.to, t + (x.toT || dur));
    let n = o; if (x.cut) { const fl = actx.createBiquadFilter(); fl.type = x.ft || 'lowpass'; fl.frequency.setValueAtTime(x.cut, t); if (x.cutTo) fl.frequency.exponentialRampToValueAtTime(x.cutTo, t + dur * 0.9); fl.Q.value = x.q || 0.8; n = n.connect(fl); }
    const att = x.att || 0.004; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att);
    if (x.sus) { g.gain.setValueAtTime(vol, t + dur * x.sus); } g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(g).connect(dest || this.song); if (x.rev) g.connect(this.revIn);
    if (x.vib) { const l = actx.createOscillator(), lg = actx.createGain(); l.frequency.value = x.vib[1]; lg.gain.value = x.vib[0]; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur + 0.05); }
    o.start(t); o.stop(t + dur + 0.05);
  },
  n(t, dur, vol, type, f, dest, x = {}){
    if (!noiseBuf) return;
    const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g = actx.createGain(); s.buffer = noiseBuf; s.loop = true;
    fl.type = type; fl.frequency.setValueAtTime(f, t); if (x.to) fl.frequency.exponentialRampToValueAtTime(x.to, t + dur); fl.Q.value = x.q || 0.7;
    const att = x.att || 0.002; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let n = s.connect(fl).connect(g); if (x.pan != null && actx.createStereoPanner) { const p = actx.createStereoPanner(); p.pan.value = x.pan; n = n.connect(p); }
    n.connect(dest || this.song); if (x.rev) g.connect(this.revIn);
    s.start(t, Math.random()); s.stop(t + dur + 0.05);
  },
  kick(t, v, big){ this.o(t, big ? 170 : 150, big ? 0.42 : 0.3, 'sine', 0.9 * v, null, { to:big ? 40 : 46, toT:0.12, att:0.001 }); this.n(t, 0.012, 0.25 * v, 'highpass', 3000); },
  snare(t, v){ this.n(t, 0.2, 0.32 * v, 'bandpass', 1900, null, { q:0.6, rev:true }); this.o(t, 200, 0.1, 'triangle', 0.22 * v, null, { to:130 }); },
  clap(t, v){ for (const d of [0, 0.011, 0.023]) this.n(t + d, 0.03, 0.3 * v, 'bandpass', 1300, null, { q:1.2 }); this.n(t + 0.03, 0.18, 0.22 * v, 'bandpass', 1200, null, { q:1, rev:true }); },
  hat(t, v, open){ this.n(t, open ? 0.24 : 0.04, (open ? 0.1 : 0.12) * v, 'highpass', open ? 7000 : 8500); },
  crash(t, v){ this.n(t, 1.8, 0.16 * v, 'highpass', 5200, null, { rev:true }); this.n(t, 0.9, 0.08 * v, 'bandpass', 9000, null, { q:2 }); },
  impact(t, v){ this.o(t, 70, 1.4, 'sine', 0.7 * v, null, { to:28, att:0.002 }); this.n(t, 1.2, 0.25 * v, 'lowpass', 900, null, { to:80, rev:true }); },
  riser(t, dur, v){ this.n(t, dur, 0.13 * v, 'bandpass', 300, null, { to:7000, q:2.5, att:dur * 0.9 }); this.o(t, 110, dur, 'sawtooth', 0.05 * v, null, { to:880, att:dur * 0.9, cut:900, cutTo:6000 }); },
  pumpAt(t, spb){ const g = this.pump.gain; g.cancelScheduledValues(t); g.setValueAtTime(0.25, t); g.linearRampToValueAtTime(1, t + spb * 0.55); },
  // one chord in the song's voice
  chord(t, ch, dur, style, v){
    if (style === 'disco') for (const m of ch) { this.o(t, mtof(m + 12), dur, 'sine', 0.05 * v, this.pump, { att:0.004, rev:true }); this.o(t, mtof(m + 24), dur * 0.5, 'triangle', 0.018 * v, this.pump); }
    else if (style === 'synth') for (const m of ch) for (const d of [-9, 9]) this.o(t, mtof(m + 12), dur, 'sawtooth', 0.022 * v, this.pump, { det:d, cut:1800, att:0.02, sus:0.6 });
    else for (const m of ch) for (const d of [-14, 0, 14]) this.o(t, mtof(m + 12), dur, 'sawtooth', 0.018 * v, this.pump, { det:d, cut:3200, att:0.006, sus:0.5, rev:true });
  },
  bass(t, m, dur, style, v){
    if (style === 'disco') this.o(t, mtof(m), dur, 'square', 0.1 * v, null, { cut:700, cutTo:300, q:2 });
    else if (style === 'synth') { this.o(t, mtof(m), dur, 'sawtooth', 0.11 * v, null, { cut:600, cutTo:180, q:3 }); }
    else { this.o(t, mtof(m), dur, 'sawtooth', 0.09 * v, null, { cut:900, cutTo:220, q:4 }); this.o(t, mtof(m - 12), dur, 'sine', 0.16 * v); }
  },
  lead(t, m, dur, style, v){
    if (style === 'disco') { this.o(t, mtof(m), dur, 'triangle', 0.07 * v, null, { rev:true, vib:[3, 5.5] }); this.o(t, mtof(m + 12), dur * 0.6, 'sine', 0.02 * v); }
    else if (style === 'synth') { this.o(t, mtof(m), dur, 'square', 0.04 * v, null, { cut:2600, rev:true, vib:[4, 5] }); this.o(t, mtof(m), dur, 'sawtooth', 0.025 * v, null, { det:12, cut:2200 }); }
    else { this.o(t, mtof(m), Math.max(0.12, dur), 'sawtooth', 0.045 * v, null, { cut:4200, cutTo:900, rev:true }); this.o(t, mtof(m + 12), 0.12, 'square', 0.015 * v, null, { cut:5000 }); }
  },
  arp(t, m, style, v){ this.o(t, mtof(m), 0.16, style === 'disco' ? 'triangle' : 'square', 0.024 * v, null, { cut:style === 'edm' ? 3500 : 2400, rev:true }); },
  // the scheduler: plays one 16th-step of the song
  step(song, s, t, spb){
    const sd = spb / 4, s16 = s % 16, bar = Math.floor(s / 16), sec = bsSection(bar), ci = bar % 4, ch = song.prog[ci], root = song.roots[ci], st = song.style;
    if (sec.name === 'end') { if (s16 === 0 && bar === BS_BARS) { this.chord(t, song.prog[0], spb * 6, st, 1.3); this.bass(t, song.roots[0], spb * 4, st, 1); this.crash(t, 1.2); this.kick(t, 1, true); } return; }
    const N = sec.name, beat = s16 % 4 === 0, q = s16 / 4;
    const lastBuildBar = N === 'build' && sec.i === sec.bars - 1;
    // drums
    const kickOn = (N === 'intro' && sec.i >= 2) || N === 'verse' || N === 'drop' || N === 'outro' || (N === 'build' && !lastBuildBar);
    if (kickOn && beat) { this.kick(t, N === 'drop' ? 1 : 0.85, st === 'edm' && N === 'drop'); if (st !== 'disco' || N === 'drop') this.pumpAt(t, spb); }
    if (N === 'build' && sec.i >= 2 && !lastBuildBar && s16 % 2 === 0) this.kick(t, 0.6);
    if ((N === 'verse' || N === 'drop' || N === 'outro') && (s16 === 4 || s16 === 12)) { if (st === 'synth') this.snare(t, 1); else this.clap(t, 1); }
    if (N === 'build') { const every = sec.i === 0 ? 4 : sec.i === 1 ? 2 : 1, vv = 0.45 + 0.5 * (sec.i * 16 + s16) / (sec.bars * 16); if (s16 % every === 0 && !(lastBuildBar && s16 >= 12)) this.snare(t, vv); }
    if (N !== 'break' && N !== 'build') { if (st === 'disco') { if (s16 % 4 === 2) this.hat(t, 0.9, true); } else if (st === 'synth') { if (s16 % 2 === 0) this.hat(t, s16 % 4 === 2 ? 1 : 0.55); } else { this.hat(t, s16 % 4 === 2 ? 1 : 0.45, s16 % 4 === 2 && N === 'drop'); } }
    if (N === 'break' && s16 % 4 === 2) this.hat(t, 0.4);
    if (N === 'intro' && sec.i < 2 && s16 % 4 === 2) this.hat(t, 0.5);
    if (N === 'intro' && sec.i === 3 && beat) this.o(t, q === 3 ? 1760 : 880, 0.09, 'triangle', 0.08, null, { att:0.001 });   // count-in sticks: 3 · 2 · 1 · GO
    // crashes, risers, impacts
    if (s16 === 0 && sec.i === 0 && (N === 'drop' || N === 'verse')) { this.crash(t, N === 'drop' ? 1.2 : 0.7); if (N === 'drop') this.impact(t, 1); }
    if (N === 'build' && s16 === 0 && sec.i === 0) this.riser(t, spb * 4 * sec.bars - spb, 1);
    if (N === 'break' && s16 === 0 && sec.i === 0) this.crash(t, 0.5);
    // bass
    const bassOn = N !== 'break' && !(N === 'intro' && sec.i < 2) && !(lastBuildBar && s16 >= 8);
    if (bassOn) {
      if (st === 'disco') { if (s16 % 2 === 0) this.bass(t, root + (s16 % 4 === 2 ? 12 : 0), sd * 1.6, st, 1); }
      else if (st === 'synth') { if (true) this.bass(t, root + (s16 === 14 ? 7 : 0), sd * 0.9, st, s16 % 4 === 0 ? 1 : 0.7); }
      else { if (s16 % 4 === 2) this.bass(t, root + 12, sd * 1.8, st, 1); if (N === 'drop' && s16 % 4 === 3) this.bass(t, root + 12, sd * 0.8, st, 0.6); }
    }
    // chords
    if (st === 'disco') { if (N !== 'intro' || sec.i >= 1) { if (s16 % 8 === 6 || (N === 'drop' && s16 % 8 === 3)) this.chord(t, ch, sd * 2.2, st, N === 'drop' ? 1.2 : 1); if (N === 'break' && s16 === 0) this.chord(t, ch, spb * 4, 'synth', 1.2); } }
    else if (st === 'synth') { if (s16 === 0) this.chord(t, ch, spb * 4, st, N === 'drop' ? 1.2 : N === 'intro' ? 0.6 : 1); }
    else { if (N === 'drop') { if (s16 % 4 === 2 || s16 === 7 || s16 === 15) this.chord(t, ch, sd * 1.5, st, 1.3); } else if (s16 === 0) this.chord(t, ch, spb * 4, 'synth', N === 'build' ? 1.2 : 0.9); }
    // arpeggio (verses, breaks and builds) and the lead hook (drops)
    if ((N === 'verse' && st !== 'disco') || N === 'break' || (N === 'build' && st === 'edm')) { if (s16 % 2 === 0) { const k = [0, 1, 2, 1, 0, 2, 1, 2][s16 / 2], m = ch[k % 3] + 12 + (N === 'break' && s16 >= 8 ? 12 : 0); this.arp(t, m, st, N === 'break' ? 0.9 : 0.7); } }
    if (N === 'drop') { const L = song.lead[s % 64]; if (L) this.lead(t, L[0], sd * L[1] * 0.95, st, 1); }
    if (N === 'verse' && st === 'disco' && sec.i >= 4) { const L = song.lead[s % 64]; if (L) this.lead(t, L[0] - 12, sd * L[1] * 0.9, st, 0.55); }
  },
  // hit feedback: musical, in the key of the chord that is playing
  hit(grade, ch, style, pan){
    if (!this.ready || !audioOk()) return; const t = actx.currentTime + 0.005, D = this.fx;
    if (grade === 'miss') {
      this.n(t, 0.16, 0.22, 'bandpass', 600, D, { to:2600, q:3, pan }); this.n(t + 0.12, 0.14, 0.18, 'bandpass', 2400, D, { to:500, q:3, pan });   // record scratch
      this.o(t, 110, 0.25, 'sine', 0.25, D, { to:55 });
      const f = this.filt.frequency; f.cancelScheduledValues(t); f.setValueAtTime(650, t); f.exponentialRampToValueAtTime(18000, t + 0.5);
      return;
    }
    const v = grade === 'perfect' ? 1 : grade === 'great' ? 0.75 : 0.5;
    for (const m of ch) this.o(t, mtof(m + 24), 0.35, style === 'disco' ? 'triangle' : 'sawtooth', 0.03 * v, D, { cut:grade === 'perfect' ? 5200 : 3000, att:0.002 });
    this.o(t, mtof(ch[0] + 12), 0.2, 'sine', 0.08 * v, D, { att:0.001 });
    this.n(t, 0.05, 0.12 * v, 'highpass', 5000, D, { pan });
    if (grade === 'perfect') [0, 4, 7, 12].forEach((s, i) => this.o(t + 0.04 + i * 0.035, mtof(ch[0] + 36 + s), 0.3, 'sine', 0.025, D, { att:0.002 }));
  },
  tick(ch){ if (!this.ready || !audioOk()) return; const t = actx.currentTime + 0.005; this.o(t, mtof(ch[1] + 36), 0.18, 'sine', 0.05, this.fx, { att:0.002 }); this.n(t, 0.04, 0.06, 'highpass', 7000, this.fx); },
  // a crowd: a roar of filtered noise, "woo!"s and claps
  crowd(v = 1, pan = 0){
    if (!audioOk()) return; const t = actx.currentTime + 0.01, D = this.ready ? this.fx : actx.destination;
    this.n(t, 2.2, 0.12 * v, 'bandpass', 1100, D, { q:0.8, att:0.4 }); this.n(t, 1.6, 0.06 * v, 'bandpass', 2600, D, { q:1.5, att:0.3 });
    for (let k = 0; k < 6; k++) { const f = rand(500, 900); this.o(t + rand(0, 0.6), f, rand(0.4, 0.8), 'sine', 0.02 * v, D, { to:f * rand(1.4, 1.9), att:0.06, vib:[f * 0.02, 7] }); }
    for (let k = 0; k < 14; k++) this.n(t + rand(0, 1.4), 0.03, 0.05 * v, 'bandpass', rand(1200, 2400), D, { q:1.5, pan:rand(-0.8, 0.8) });
  },
  aww(v = 1){ if (!audioOk()) return; const t = actx.currentTime + 0.01, D = this.ready ? this.fx : actx.destination; for (let k = 0; k < 6; k++) { const f = rand(380, 560); this.o(t + rand(0, 0.15), f, 1.1, 'sawtooth', 0.012 * v, D, { to:f * 0.62, att:0.1, cut:1200 }); } this.n(t, 1.2, 0.05 * v, 'bandpass', 700, D, { to:400, att:0.2 }); },
  airhorn(){ if (!audioOk()) return; const t = actx.currentTime + 0.01, D = this.ready ? this.fx : actx.destination; for (const d of [0, 0.2, 0.32]) for (const f of [415, 523, 622]) this.o(t + d, f, d ? 0.12 : 0.18, 'sawtooth', 0.035, D, { to:f * 0.97, cut:2400, att:0.005 }); this.o(t + 0.44, 415, 0.7, 'sawtooth', 0.04, D, { to:330, cut:2400 }); this.o(t + 0.44, 523, 0.7, 'sawtooth', 0.035, D, { to:415, cut:2400 }); },
  spectrum(){ if (!this.ready) return null; this.ana.getByteFrequencyData(this.fbin); return this.fbin; },
};

scenes.stomp = {
  game:true, music:'none', ownCursors:true, hint:'Do each move as its card reaches the ring — on the beat!',
  enter(){
    Object.assign(this, { state:'pick', stateT:0, song:null, notes:[], score:0, combo:0, maxCombo:0, hype:0.5, counts:{ perfect:0, great:0, good:0, miss:0 }, holdBeats:0,
      t0:0, clkSrc:null, lastClk:0, step:0, songT:-1, visT:-1, legsOK:true, legsVotes:[], kbHit:false, dst:{ base:0, jumpLast:-9, clapApart:true, evJump:-9, evClap:-9 }, f:null, rel0:0,
      coinN:0, coinHits:0, best:+store.get('mp-best-stomp', 0), resT:0, failed:false, lastSect:'', judged:[] });
    this.bsInit && this.bsInit();
    const card = i => () => { const w = Math.min(W * 0.27, H * 0.5), gap = W * 0.025, tot = 3 * w + 2 * gap; return [W / 2 - tot / 2 + i * (w + gap), H * 0.24, w, H * 0.5]; };
    this.pickButtons = BS_SONGS.map((s, i) => HoverButton(s.name, s.sub, card(i), () => this.begin(i), s.col, { draw:(x, y, w, h) => this.drawSongIcon(s, x, y, w, h), best:null }));
    this.pickButtons.push(HoverButton('Back', '', () => [W * 0.03, H * 0.88, Math.min(W * 0.14, H * 0.3), H * 0.08], () => go('menu'), '#5b8cff'));
    this.buttons = this.pickButtons;
  },
  exit(){ this.stopAll(); },
  stopAll(){ if (BSA.ready) { const t = actx.currentTime; BSA.song.gain.cancelScheduledValues(t); BSA.song.gain.setTargetAtTime(0.0001, t, 0.05); BSA.filt.frequency.cancelScheduledValues(t); BSA.filt.frequency.setValueAtTime(18000, t); } },
  keys(k){
    if (this.state === 'pick') { const i = { '1':0, '2':1, '3':2 }[k]; if (i !== undefined) this.pickButtons[i].action(); }
    else if (k === ' ' || k === 'Enter') this.kbHit = true;     // no tablet: Space does whichever move is due
  },
  begin(i){
    this.song = BS_SONGS[i]; this.C = POSECFG[this.song.C]; this.FC = FITCFG[this.song.C]; this.state = 'ready'; this.stateT = 0; this.legsVotes = []; this.buttons = null;
    unlockAudio(); BSA.init(); if (BSA.ready) { BSA.song.gain.cancelScheduledValues(actx.currentTime); BSA.song.gain.setValueAtTime(0.95, actx.currentTime); }
    if (motionLive()) sendTracker({ t:'calibrate' });
    SFX.select();
  },
  // one clock for everything: the audio clock when sound is on, otherwise the page clock
  clock(){ const a = audioOk(); return { src:a ? 'a' : 'p', t:a ? actx.currentTime : performance.now() / 1000 }; },
  outLat(){ return audioOk() ? clamp((actx.outputLatency || 0) + (actx.baseLatency || 0), 0, 0.25) : 0; },
  startSong(){
    const c = this.clock(); this.clkSrc = c.src; this.t0 = c.t + 0.15; this.lastClk = c.t; this.step = 0;
    this.notes = bsChart(this.song, this.legsOK); this.total = this.notes.length; this.state = 'play'; this.stateT = 0;
    this.spb = 60 / this.song.bpm; this.endT = (BS_BARS * 4 + 6) * this.spb;
    this.onStart && this.onStart();
  },
  // body tracking → is each move happening right now?
  track(f, dt, now){
    const d = this.dst; this.rel0 = poseBase(d, f.drop, dt);
    if (this.rel0 < -this.FC.jumpOn && now - d.jumpLast > 0.3) { d.jumpLast = now; d.evJump = now; }
    const gap = Math.abs(f.wlx - f.wrx), high = Math.max(f.wly, f.wry) < 0.5;
    if (gap > this.C.clapNear + 0.25) d.clapApart = true;
    if (d.clapApart && high && gap < this.C.clapNear) { d.clapApart = false; d.evClap = now; }
  },
  okNow(id, now){
    if (this.kbHit) return true;
    const f = this.f; if (!f) return false;
    if (id === 'jump') return now - this.dst.evJump < 0.12;
    if (id === 'clap') return now - this.dst.evClap < 0.12;
    return poseScore(id, f, this.C, this.rel0).ok;
  },
  meter(id){ const f = this.f; if (!f) return 0; if (BS_MOVES[id].event) return 0; return poseScore(id, f, this.C, this.rel0).s; },
  mult(){ return 1 + Math.min(3, Math.floor(this.combo / 10)); },
  fever(){ return bsSection(Math.floor(this.visT / this.spb / 4)).name === 'drop'; },
  chordNow(){ const bar = Math.max(0, Math.floor(this.songT / this.spb / 4)); return this.song.prog[bar % 4]; },
  judge(n, grade){
    n.st = grade === 'miss' ? 'miss' : n.hold ? 'hold' : 'hit'; n.grade = grade; n.jt = this.visT;
    if (grade === 'miss') {
      this.counts.miss++; this.combo = 0; this.hype = Math.max(this.song.fail ? 0 : 0.05, this.hype - (this.song.id === 'hyper' ? 0.14 : 0.11));
      BSA.hit('miss', this.chordNow(), this.song.style, -0.6); this.onJudge && this.onJudge(n, grade); return;
    }
    this.counts[grade]++; this.combo++; this.maxCombo = Math.max(this.maxCombo, this.combo); this.coinHits++;
    const pts = BS_PTS[grade] * this.mult() * (this.fever() ? 2 : 1); this.score += pts; n.pts = pts;
    this.hype = Math.min(1, this.hype + (grade === 'perfect' ? 0.05 : grade === 'great' ? 0.035 : 0.02));
    BSA.hit(grade, this.chordNow(), this.song.style, -0.6);
    if (this.combo > 0 && this.combo % 25 === 0) { BSA.crowd(1.1); if (this.song.style === 'edm' || this.combo % 50 === 0) BSA.airhorn(); }
    this.onJudge && this.onJudge(n, grade);
  },
  update(dt){
    this.stateT += dt;
    this.fxStep && this.fxStep(dt);
    if (this.state === 'pick') { updateButtons(this.pickButtons, dt, sceneT); return; }
    if (this.state === 'results') { this.resT += dt; if (this.resT > 6.5) this.finish(); return; }
    const f = I.ex && motionLive() ? poseF(I.ex) : null; this.f = f;
    const now = performance.now() / 1000;
    if (f && this.C) this.track(f, dt, now);
    if (this.state === 'ready') {
      if (f && f.legs > 0) this.legsVotes.push(f.legs > 0.5 ? 1 : 0);
      if (this.stateT > 3.2) { this.legsOK = !motionLive() ? true : (this.legsVotes.length > 5 && this.legsVotes.reduce((a, b) => a + b, 0) / this.legsVotes.length > 0.6); this.startSong(); }
      return;
    }
    // song clock (survives the auto-pause: the gap is skipped)
    const c = this.clock();
    if (c.src !== this.clkSrc) { const cur = this.songT; this.clkSrc = c.src; this.t0 = c.t - cur; }
    else if (c.t - this.lastClk > dt + 0.25) this.t0 += c.t - this.lastClk - dt;
    this.lastClk = c.t; this.songT = c.t - this.t0; this.visT = this.songT - this.outLat();
    // schedule the band ahead
    if (c.src === 'a' && BSA.ready) { const sd = this.spb / 4; let g = 0; while (this.t0 + this.step * sd < c.t + 0.18 && g++ < 12) { if (this.step <= BS_BARS * 16) BSA.step(this.song, this.step, this.t0 + this.step * sd, this.spb); this.step++; } }
    else this.step = Math.max(this.step, Math.floor(this.songT / (this.spb / 4)));
    // judging
    const jt = this.visT - (this.kbHit || !motionLive() ? 0 : BS_LAT), nowP = now;
    for (const n of this.notes) {
      if (n.st === 'wait') {
        if (jt < n.T - BS_WIN.good) break;
        const ok = this.okNow(n.id, nowP);
        if (ok) { const d = jt - n.T; if (Math.abs(d) < n.best) { n.best = Math.abs(d); n.bd = d; } }
        if ((ok && jt >= n.T) || jt > n.T + BS_WIN.good) { this.kbHit = false; this.judge(n, n.best <= BS_WIN.perfect ? 'perfect' : n.best <= BS_WIN.great ? 'great' : n.best <= BS_WIN.good ? 'good' : 'miss'); }
        else if (ok && this.kbHit) { this.kbHit = false; this.judge(n, n.best <= BS_WIN.perfect ? 'perfect' : n.best <= BS_WIN.great ? 'great' : 'good'); }
      } else if (n.st === 'hold') {
        const ok = this.okNow(n.id, nowP) || !motionLive();
        n.off = ok ? 0 : n.off + dt;
        if (n.off > 0.35) { n.st = 'broke'; this.onHoldBreak && this.onHoldBreak(n); continue; }
        const beats = Math.floor((Math.min(jt, n.T2) - n.T) / this.spb + 1e-6);
        while (n.ticks < beats) { n.ticks++; const p = 50 * this.mult(); this.score += p; this.holdBeats++; BSA.tick(this.chordNow()); this.onHoldTick && this.onHoldTick(n); }
        if (jt >= n.T2) { n.st = 'done'; this.score += 100 * this.mult(); this.onHoldDone && this.onHoldDone(n); }
      }
    }
    this.kbHit = false;
    // sections (for effects) and the end
    const sec = bsSection(Math.floor(Math.max(0, this.visT) / this.spb / 4)).name;
    if (sec !== this.lastSect) { const prev = this.lastSect; this.lastSect = sec; this.onSection && this.onSection(sec, prev); }
    if (this.song.fail && this.hype <= 0) { this.failed = true; this.toResults(); return; }
    if (this.visT > this.endT) this.toResults();
  },
  toResults(){
    if (this.state === 'results') return;
    this.state = 'results'; this.resT = 0;
    const hit = this.counts.perfect + this.counts.great + this.counts.good, judged = hit + this.counts.miss;
    this.acc = judged ? (this.counts.perfect + this.counts.great * 0.7 + this.counts.good * 0.4) / Math.max(judged, this.failed ? judged : this.total) : 0;
    this.grade = this.failed ? 'F' : this.acc >= 0.95 ? 'S' : this.acc >= 0.85 ? 'A' : this.acc >= 0.7 ? 'B' : this.acc >= 0.5 ? 'C' : 'D';
    this.fc = !this.failed && this.counts.miss === 0 && hit > 0;
    let c = Math.floor(this.coinHits / 20); if (!this.failed) c += 3; if (this.fc) c += 5; if (this.grade === 'S') c += 3;
    this.coinN = earnCoins(c);
    if (this.failed) { this.stopAll(); BSA.aww(1.2); } else { BSA.crowd(1.4); setTimeout(() => BSA.crowd(1), 900); }
    this.onResults && this.onResults();
  },
  finish(){ const s = this.song; go('over', { game:'stomp', score:this.score, detail:`${s.name} · ${this.grade} · ${Math.round(this.acc * 100)}% · max combo ${this.maxCombo}`, coins:this.coinN }); },
  rescale(sc){ for (const o of this.fx || []) sc(o, true); },
};
