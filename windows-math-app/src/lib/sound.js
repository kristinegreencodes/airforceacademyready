// Tiny sound effects made with Web Audio (no sound files needed) and read-aloud.
import { store } from './store.js';
import { speechText } from './text.js';

let ctx = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', vol = 0.18) {
  const a = audio();
  if (!a) return;
  const t0 = a.currentTime + start;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  enabled: () => store.get().settings.sound,
  correct() {
    if (!this.enabled()) return;
    tone(660, 0, 0.16, 'triangle');
    tone(990, 0.09, 0.25, 'triangle');
  },
  wrong() {
    if (!this.enabled()) return;
    tone(220, 0, 0.22, 'sine', 0.14);
    tone(196, 0.12, 0.3, 'sine', 0.12);
  },
  tap() {
    if (!this.enabled()) return;
    tone(520, 0, 0.06, 'sine', 0.06);
  },
  complete() {
    if (!this.enabled()) return;
    [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.35, 'triangle', 0.16));
  },
};

// In the Android app, the page cannot use speechSynthesis, so the app passes
// text to Android's own text-to-speech through window.AndroidApp.
const android = () => (typeof window !== 'undefined' && window.AndroidApp) || null;

export const voice = {
  available: () => !!android() || 'speechSynthesis' in window,
  speak(text) {
    if (android()) { android().speak(speechText(text)); return; }
    if (!this.available()) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(speechText(text));
    u.rate = 0.92;
    u.pitch = 1.05;
    const voices = window.speechSynthesis.getVoices();
    const pick =
      voices.find((v) => /en-US/i.test(v.lang) && /natural|aria|jenny|zira/i.test(v.name)) ||
      voices.find((v) => /en-US/i.test(v.lang)) ||
      voices.find((v) => /^en/i.test(v.lang));
    if (pick) u.voice = pick;
    window.speechSynthesis.speak(u);
  },
  stop() {
    if (android()) { android().stopSpeaking(); return; }
    if (this.available()) window.speechSynthesis.cancel();
  },
};
