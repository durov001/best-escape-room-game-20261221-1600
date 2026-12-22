// audio.js — a night hall heard through a belt: motor hum, slat clatter,
// the padlock's click, the keypad's beep, the dial's ratchet, the chute's
// hollow swallow. All synthesized; nothing loads, nothing blocks the first click.
let ctx = null, master = null, humOsc = null, humGain = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  return ctx;
}
function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
}
function noise(dur, gain = 0.1, lowpass = 900, delay = 0) {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, (ctx.sampleRate * dur) | 0);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lowpass;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f); f.connect(g); g.connect(master); src.start(t0);
}
export const sfx = {
  keypadBeep() { tone(1180, 0.09, "square", 0.05); },
  keypadAccept() { tone(880, 0.1, "square", 0.06); tone(1320, 0.16, "square", 0.06, null, 0.1); },
  padlockClick() { noise(0.05, 0.16, 3200); tone(2400, 0.06, "triangle", 0.08, 900); },
  dialRatchet() { noise(0.03, 0.08, 2400); },
  dialSettle() { tone(520, 0.22, "triangle", 0.1, 340); noise(0.08, 0.06, 700, 0.05); },
  beltStrain() { tone(64, 0.5, "sawtooth", 0.05, 52); noise(0.4, 0.03, 300); },
  beltReverse() { tone(180, 0.7, "sawtooth", 0.045, 90); noise(0.6, 0.05, 500); },
  caseTip() { noise(0.25, 0.1, 600); tone(150, 0.3, "triangle", 0.08, 70, 0.05); },
  chuteSwallow() { tone(320, 0.8, "sine", 0.12, 55); noise(0.7, 0.09, 420, 0.08); },
  tagFlap() { noise(0.06, 0.05, 3800); },
  announcement() { tone(659, 0.18, "sine", 0.07); tone(523, 0.3, "sine", 0.07, null, 0.2); },
  claimed() { [523, 659, 784].forEach((f, i) => tone(f, 0.35, "triangle", 0.09, null, i * 0.13)); },
};
export function startBeltHum() {
  if (!ensureAudio() || humOsc) return;
  humOsc = ctx.createOscillator(); humOsc.type = "sawtooth"; humOsc.frequency.value = 58;
  const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 220;
  humGain = ctx.createGain(); humGain.gain.value = 0.018;
  humOsc.connect(f); f.connect(humGain); humGain.connect(master); humOsc.start();
}
export function setBeltHum(held, reversed) {
  if (!humOsc) return;
  const t = ctx.currentTime;
  humOsc.frequency.linearRampToValueAtTime(held ? 41 : reversed ? 66 : 58, t + 0.25);
  humGain.gain.linearRampToValueAtTime(held ? 0.03 : 0.018, t + 0.25);
}
