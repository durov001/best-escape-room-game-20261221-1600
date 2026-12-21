// audio.js — tiny WebAudio weight for clicks, turns and the filing cut.
// No assets: every sound is two oscillators and a noise burst, so a lock
// answering at once is felt as much as seen. Created lazily on first input
// because browsers refuse audio before a gesture.

let ctx = null;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { ctx = null; }
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "triangle", gain = 0.12, slideTo = null) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + dur);
}

function noise(dur, gain = 0.08, freq = 3200) {
  const ac = ensure();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass"; filter.frequency.value = freq;
  const amp = ac.createGain(); amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export const sfx = {
  click() { tone(660, 0.06, "square", 0.05); },
  keypad() { tone(880, 0.07, "sine", 0.1); },
  dial() { noise(0.05, 0.06, 1800); tone(220, 0.05, "triangle", 0.06); },
  jam() { tone(140, 0.28, "sawtooth", 0.12, 82); noise(0.18, 0.1, 700); },
  cut() { noise(0.42, 0.16, 4200); tone(1180, 0.3, "triangle", 0.08, 640); },
  unlock() { tone(392, 0.14, "triangle", 0.12); setTimeout(() => tone(587, 0.2, "triangle", 0.12), 110); },
  pickup() { tone(784, 0.1, "sine", 0.1); setTimeout(() => tone(1046, 0.14, "sine", 0.1), 80); },
  escape() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.34, "triangle", 0.13), i * 140)); },
};
