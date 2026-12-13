// Synthesized WebAudio: wind, plinks, reel clicks, splash. No assets.
let ctx = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (muted) return; const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, c.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), c.currentTime + dur);
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dur);
}
export const sfx = {
  cast: () => tone(520, 0.18, 'sine', 0.05, -260),
  plip: () => tone(880, 0.12, 'sine', 0.06, -420),
  bite: () => { tone(1320, 0.1, 'triangle', 0.09); setTimeout(() => tone(1760, 0.14, 'triangle', 0.09), 90); },
  hook: () => tone(300, 0.16, 'square', 0.05, 500),
  click: () => tone(1900, 0.03, 'square', 0.025),
  splash: () => { tone(220, 0.3, 'sine', 0.1, -140); tone(660, 0.2, 'triangle', 0.05, -300); },
  coin: () => { tone(1568, 0.09, 'triangle', 0.07); setTimeout(() => tone(2093, 0.16, 'triangle', 0.07), 80); },
  snap: () => tone(1400, 0.22, 'sawtooth', 0.07, -1200),
  crack: () => tone(180, 0.35, 'sawtooth', 0.06, -90),
  buy: () => sfx.coin(),
};
