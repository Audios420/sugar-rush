// js/audio.js — Web Audio synthesized cues + pitch-escalating cascades
let audioCtx = null;
let muted = false;

export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }

export function initAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

function playTone(freq, type, duration, vol = 0.3) {
  if (muted || !audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration + 0.05);
}

export function playPop(pitch = 1) {
  playTone(380 * pitch, 'sine', 0.1, 0.35);
}
export function playThud() {
  playTone(90, 'triangle', 0.15, 0.4);
}
export function playBoom() {
  if (muted || !audioCtx) return;
  const bufSize = audioCtx.sampleRate * 0.35;
  const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
  const src = audioCtx.createBufferSource();
  src.buffer = buf;
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(300, audioCtx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(40, audioCtx.currentTime + 0.35);
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.5, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
  src.connect(filter).connect(gain).connect(audioCtx.destination);
  src.start();
}
export function playChime(step = 0) {
  const base = 523.25; // C5
  const freq = base * Math.pow(2, step / 12);
  playTone(freq, 'sine', 0.28, 0.22);
}
export function playWin() {
  playChime(0); setTimeout(() => playChime(4), 120); setTimeout(() => playChime(7), 240);
}
export function playLose() {
  playTone(200, 'sawtooth', 0.4, 0.2);
}
