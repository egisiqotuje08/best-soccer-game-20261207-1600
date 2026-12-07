// audio.js — synthesized WebAudio sound: whistle, kicks, post ping and crowd reactions.
export function createAudio() {
  return { ctx: null, muted: false, master: null };
}

export function ensureAudio(audio) {
  if (audio.ctx) {
    if (audio.ctx.state === "suspended") audio.ctx.resume();
    return audio.ctx;
  }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  audio.ctx = new Ctor();
  audio.master = audio.ctx.createGain();
  audio.master.gain.value = 0.5;
  audio.master.connect(audio.ctx.destination);
  return audio.ctx;
}

export function setMuted(audio, muted) {
  audio.muted = muted;
  if (audio.master) audio.master.gain.value = muted ? 0 : 0.5;
}

function tone(audio, frequency, duration, type, gainValue, slideTo) {
  const ctx = ensureAudio(audio);
  if (!ctx || audio.muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
  gain.gain.setValueAtTime(gainValue, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audio.master);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

function noiseBurst(audio, duration, filterFrequency, gainValue, sweepTo) {
  const ctx = ensureAudio(audio);
  if (!ctx || audio.muted) return;
  const length = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(filterFrequency, ctx.currentTime);
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, ctx.currentTime + duration);
  filter.Q.value = 0.7;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainValue, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(audio.master);
  source.start();
}

export function playWhistle(audio, blasts = 1) {
  for (let i = 0; i < blasts; i++) {
    setTimeout(() => tone(audio, 2350, 0.16, "square", 0.08, 2100), i * 210);
  }
}

export function playKick(audio, power) {
  tone(audio, 120 + power * 0.12, 0.09, "sine", 0.28, 55);
  noiseBurst(audio, 0.05, 900, 0.08);
}

export function playPostPing(audio) {
  tone(audio, 1180, 0.28, "triangle", 0.16, 940);
}

export function playCrowdCheer(audio, intensity = 1) {
  noiseBurst(audio, 1.5, 700, 0.22 * intensity, 1400);
  noiseBurst(audio, 1.1, 1100, 0.14 * intensity, 800);
}

export function playCrowdGroan(audio) {
  noiseBurst(audio, 0.8, 500, 0.12, 300);
}

export function playCrowdSwell(audio) {
  noiseBurst(audio, 0.55, 800, 0.07, 1200);
}
