// Synthesised audio (no copyrighted files). "Happy Birthday to You" is public domain.
let ctx, master, dry, wet;
let muted = false;
let ambientTimer = null;

const N = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880, C6: 1046.5 };

function impulse(sec = 2.4, decay = 3) {
  const len = Math.floor(ctx.sampleRate * sec);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}

export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.8;
    master.connect(ctx.destination);
    dry = ctx.createGain();
    dry.connect(master);
    const conv = ctx.createConvolver();
    conv.buffer = impulse();
    wet = ctx.createGain();
    wet.gain.value = 0.38;
    wet.connect(conv);
    conv.connect(master);
  }
  if (ctx.state === "suspended") ctx.resume();
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.setTargetAtTime(m ? 0 : 0.8, ctx.currentTime, 0.05);
}
export const isMuted = () => muted;

function box(freq, t, dur = 1.3, vol = 0.22) {
  const o = ctx.createOscillator();
  const o2 = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "sine";
  o.frequency.value = freq;
  o2.type = "triangle";
  o2.frequency.value = freq * 2;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  o2.connect(g);
  g.connect(dry);
  g.connect(wet);
  o.start(t);
  o2.start(t);
  o.stop(t + dur + 0.05);
  o2.stop(t + dur + 0.05);
}

function noise(t, dur, { type = "lowpass", from = 1200, to = 300, vol = 0.3, q = 1 } = {}) {
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(to, 20), t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f);
  f.connect(g);
  g.connect(dry);
  g.connect(wet);
  src.start(t);
}

const now = () => ctx.currentTime + 0.01;
const ok = () => ctx && !muted;

export const sfx = {
  tap() { if (!ok()) return; box(N.E5, now(), 0.35, 0.12); },
  tick() { if (!ok()) return; noise(now(), 0.025, { type: "highpass", from: 3000, to: 2000, vol: 0.06 }); },
  whoosh() { if (!ok()) return; noise(now(), 0.7, { type: "bandpass", from: 300, to: 3200, vol: 0.22, q: 0.8 }); },
  pop() {
    if (!ok()) return;
    const t = now();
    noise(t, 0.12, { type: "highpass", from: 5000, to: 800, vol: 0.5 });
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(280, t);
    o.frequency.exponentialRampToValueAtTime(60, t + 0.12);
    g.gain.setValueAtTime(0.45, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    o.connect(g);
    g.connect(dry);
    o.start(t);
    o.stop(t + 0.16);
  },
  blow() { if (!ok()) return; noise(now(), 0.9, { type: "lowpass", from: 2400, to: 200, vol: 0.35 }); },
  chime(up = true) {
    if (!ok()) return;
    const t = now();
    const seq = up ? [N.C5, N.E5, N.G5, N.C6] : [N.C6, N.G5, N.E5, N.C5];
    seq.forEach((f, i) => box(f, t + i * 0.09, 1.4, 0.16));
  },
  sparkle() {
    if (!ok()) return;
    const t = now();
    [N.G5, N.C6, N.E5, N.A5].forEach((f, i) => box(f * (i % 2 ? 2 : 1), t + i * 0.05, 0.6, 0.07));
  },
  heart() {
    if (!ok()) return;
    const t = now();
    [N.C5, N.G5, N.C6].forEach((f, i) => box(f, t + i * 0.07, 1.6, 0.14));
    noise(t, 0.5, { type: "bandpass", from: 500, to: 2600, vol: 0.14 });
  },
};

// ---- music ----
// Happy Birthday: [note, beats]
const HB = [
  ["G4", 0.75], ["G4", 0.25], ["A4", 1], ["G4", 1], ["C5", 1], ["B4", 2],
  ["G4", 0.75], ["G4", 0.25], ["A4", 1], ["G4", 1], ["D5", 1], ["C5", 2],
  ["G4", 0.75], ["G4", 0.25], ["G5", 1], ["E5", 1], ["C5", 1], ["B4", 1], ["A4", 1],
  ["F5", 0.75], ["F5", 0.25], ["E5", 1], ["C5", 1], ["D5", 1], ["C5", 2],
];

let hbTimer = null;
export function playBirthday(onDone, bpm = 112) {
  if (!ctx) return 0;
  const spb = 60 / bpm;
  let t = ctx.currentTime + 0.15;
  const start = t;
  HB.forEach(([n, b]) => {
    if (!muted) box(N[n], t, Math.max(0.9, b * spb * 1.6), 0.2);
    t += b * spb;
  });
  const total = t - start;
  clearTimeout(hbTimer);
  hbTimer = setTimeout(() => onDone?.(), total * 1000);
  return total;
}

export function stopBirthday() {
  clearTimeout(hbTimer);
}

// Soft ambient bed: sparse pentatonic notes + low pad.
export function startAmbient() {
  if (!ctx || ambientTimer) return;
  const scale = [N.C5, N.D5, N.E5, N.G5, N.A5, N.E5, N.G5, N.D5];
  let i = 0;
  const step = () => {
    if (!muted) {
      box(scale[i % scale.length], ctx.currentTime + 0.02, 2.4, 0.05);
      if (i % 4 === 0) box(N.C4 / 2, ctx.currentTime + 0.02, 3.2, 0.08);
    }
    i++;
  };
  step();
  ambientTimer = setInterval(step, 1500);
}
export function stopAmbient() {
  clearInterval(ambientTimer);
  ambientTimer = null;
}
