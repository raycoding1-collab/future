/* Generative score. notes(from,to) is a pure function of film time, so the live page and the rendered video play the same music. */
(() => {
const mid = m => 440 * 2 ** ((m - 69) / 12), BAR = 3.5;
const CH = [[45,52,57,60,64],[41,48,57,60,65],[48,55,60,64,71],[43,50,59,62,67],[45,52,60,64,67],[50,57,60,65,69],[41,48,57,60,64],[38,50,57,60,65],[40,47,55,59,66],[45,52,59,60,64],[43,50,57,59,67],[48,55,60,64,67]];
const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); };
function notes(a, b, st, total) {
  const out = []; for (let k = Math.max(0, Math.floor(a / BAR) - 1); k * BAR < b; k++) { const t0 = k * BAR, c = CH[Math.floor(k / 2) % CH.length], build = Math.min(1, t0 / 20), end = t0 > total - 8;
    if (t0 >= a && t0 < b) { c.slice(1).forEach((m, i) => out.push({ t: t0 + i * .03, k: 'pad', f: mid(m), d: BAR * 1.45, v: .034 })); out.push({ t: t0, k: 'bass', f: mid(c[0] - 12), d: BAR, v: .15 }); }
    for (let i = 0; i < 16; i++) { const t = t0 + i * BAR / 16; if (t < a || t >= b || end) continue; if (rnd(k * 16 + i) < .28 + .34 * build) { const m = c[1 + Math.floor(rnd(k * 31 + i * 7) * 4)] + (rnd(k + i * 3) < .55 ? 12 : 24); out.push({ t, k: 'pluck', f: mid(m), d: .9, v: .045 + .035 * rnd(i + k), pan: rnd(i * 5 + k) * 1.4 - .7 }); } if (k > 5 && i % 4 === 0) out.push({ t, k: 'tick', f: 0, d: .05, v: i % 8 ? .02 : .034, pan: .3 }); } }
  st.forEach((s, i) => { const t = s + (i ? 0 : .2); if (t >= a && t < b) { out.push({ t, k: 'whoosh', d: 3, v: .11 }); out.push({ t: t + 2.7, k: 'thud', d: 1.4, v: .34 }); } if (s + 6.4 >= a && s + 6.4 < b) out.push({ t: s + 6.4, k: 'pen', d: 2.4, v: .035 }); });
  return out;
}
let nb; const noise = c => { if (nb && nb.sampleRate === c.sampleRate) return nb; nb = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); const d = nb.getChannelData(0); let s = 1; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823 - 1; } return nb; };
function chain(c) { const g = c.createGain(), w = c.createGain(), d1 = c.createDelay(1), d2 = c.createDelay(1), fb = c.createGain(), lp = c.createBiquadFilter(), cp = c.createDynamicsCompressor(); d1.delayTime.value = .33; d2.delayTime.value = .47; fb.gain.value = .42; w.gain.value = .42; lp.frequency.value = 2600; g.connect(cp); g.connect(w); w.connect(d1); d1.connect(lp); lp.connect(d2); d2.connect(fb); fb.connect(d1); lp.connect(cp); d2.connect(cp); cp.connect(c.destination); return g; }
function play(c, dest, n, t) {
  const g = c.createGain(), p = c.createStereoPanner(), e = g.gain; p.pan.value = n.pan || 0; g.connect(p); p.connect(dest);
  const osc = (type, f, det = 0) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.start(t); o.stop(t + n.d + .1); return o; };
  const ns = (type, f, q) => { const s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = noise(c); b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(g); s.start(t); s.stop(t + n.d); return b; };
  if (n.k === 'pad') { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1300, t + n.d / 2); f.frequency.linearRampToValueAtTime(400, t + n.d); osc('sawtooth', n.f, -6).connect(f); osc('sawtooth', n.f, 7).connect(f); f.connect(g); e.setValueAtTime(0, t); e.linearRampToValueAtTime(n.v, t + n.d * .35); e.linearRampToValueAtTime(0, t + n.d); }
  else if (n.k === 'bass') { osc('sine', n.f).connect(g); osc('triangle', n.f, 4).connect(g); e.setValueAtTime(0, t); e.linearRampToValueAtTime(n.v, t + .12); e.linearRampToValueAtTime(0, t + n.d); }
  else if (n.k === 'pluck') { osc('triangle', n.f).connect(g); osc('sine', n.f * 2, 3).connect(g); e.setValueAtTime(n.v, t); e.exponentialRampToValueAtTime(.0004, t + n.d); }
  else if (n.k === 'tick') { ns('highpass', 6500, .6); e.setValueAtTime(n.v, t); e.exponentialRampToValueAtTime(.0004, t + n.d); }
  else if (n.k === 'pen') { ns('bandpass', 3800, 2.2); for (let i = 0; i <= 12; i++) e.linearRampToValueAtTime(i % 2 ? n.v : n.v * .15, t + i * n.d / 13); e.linearRampToValueAtTime(0, t + n.d); }
  else if (n.k === 'whoosh') { const b = ns('bandpass', 1400, .8); b.frequency.setValueAtTime(1800, t); b.frequency.exponentialRampToValueAtTime(160, t + n.d); e.setValueAtTime(0, t); e.linearRampToValueAtTime(n.v, t + 1); e.linearRampToValueAtTime(0, t + n.d - .1); }
  else { const o = osc('sine', 90); o.frequency.exponentialRampToValueAtTime(38, t + .5); o.connect(g); e.setValueAtTime(n.v, t); e.exponentialRampToValueAtTime(.0005, t + n.d); }
}
/* live player */
const S = window.SCORE = { on: true, notes, chain, play, ctx: null };
let bus, head = 0; const LOOK = .35;
S.start = t => { if (!S.on) return; S.ctx ||= new (window.AudioContext || window.webkitAudioContext)(); S.ctx.resume(); S.stop(); bus = chain(S.ctx); bus.gain.value = .9; head = t; };
S.stop = () => { if (bus) { const b = bus; b.gain.setTargetAtTime(0, S.ctx.currentTime, .06); setTimeout(() => b.disconnect(), 500); bus = null; } };
S.tick = (t, st, total) => { if (!bus) return; if (t - head > 1) head = t; const to = t + LOOK; if (to > head) { notes(head, to, st, total).forEach(n => play(S.ctx, bus, n, S.ctx.currentTime + Math.max(0, n.t - t) + .02)); head = to; } };
S.render = async (st, total) => { const c = new OfflineAudioContext(2, Math.ceil(total * 44100), 44100), b = chain(c); b.gain.setValueAtTime(.9, total - 3); b.gain.linearRampToValueAtTime(0, total); notes(0, total, st, total).forEach(n => play(c, b, n, n.t)); return c.startRendering(); };
})();
