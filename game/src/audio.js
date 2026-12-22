// SIGNAL v15 — authored revision (rev 2: audio).
// audio.js — tiny WebAudio foley: keypad blips, clank, whistle. No assets.
let ctx = null;
function ac() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); return ctx; }
function tone(f, t = .12, type = 'sine', g = .12, slide = 0) {
  try { const c = ac(), o = c.createOscillator(), v = c.createGain();
    o.type = type; o.frequency.value = f;
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, c.currentTime + t);
    v.gain.setValueAtTime(g, c.currentTime);
    v.gain.exponentialRampToValueAtTime(.001, c.currentTime + t);
    o.connect(v).connect(c.destination); o.start(); o.stop(c.currentTime + t);
  } catch (e) { /* silent in headless */ }
}
export const sfx = {
  key: () => tone(880, .07, 'square', .05),
  good: () => { tone(660, .1, 'triangle', .12); setTimeout(() => tone(990, .16, 'triangle', .12), 90); },
  bad: () => tone(180, .22, 'sawtooth', .08, 120),
  clank: () => { tone(220, .18, 'square', .1, 90); tone(1400, .06, 'square', .04); },
  lever: () => { tone(140, .3, 'sawtooth', .09, 70); setTimeout(() => tone(320, .14, 'square', .1), 240); },
  whistle: () => { tone(740, .5, 'sine', .1, 880); tone(1108, .5, 'sine', .06, 1320); },
};
