// Son : écoute au micro (accordeur, accords, notes) et synthèse de cordes pincées.
// SOURCE : écrit pour ce projet. Hauteur : fonction de différence carrée normalisée (méthode
// de McLeod). Accords : profil des 12 notes (« chroma ») tiré d'une transformée de Fourier.
import { NOTES } from './chords.js';

export const OPEN_MIDI = [67, 60, 64, 69]; // G4 C4 E4 A4
export const midiToFreq = (m) => 440 * 2 ** ((m - 69) / 12);
export const freqToMidi = (f) => 69 + 12 * Math.log2(f / 440);

export function rms(buf) {
  let s = 0;
  for (const v of buf) s += v * v;
  return Math.sqrt(s / buf.length);
}

// Renvoie {freq, clarity} ou null. Couvre 150 à 1100 Hz.
export function detectPitch(buf, rate) {
  const min = Math.floor(rate / 1100), max = Math.ceil(rate / 150), n = buf.length - max - 1;
  if (n < max) return null;
  const nsdf = new Float32Array(max + 2);
  for (let t = min - 1; t <= max + 1; t++) {
    let ac = 0, en = 0;
    for (let i = 0; i < n; i++) { const a = buf[i], b = buf[i + t]; ac += a * b; en += a * a + b * b; }
    nsdf[t] = en ? (2 * ac) / en : 0;
  }
  let best = 0;
  const peaks = [];
  for (let t = min; t <= max; t++) {
    if (nsdf[t] > 0 && nsdf[t] >= nsdf[t - 1] && nsdf[t] > nsdf[t + 1]) { peaks.push(t); best = Math.max(best, nsdf[t]); }
  }
  if (best < 0.85) return null;
  const t = peaks.find((p) => nsdf[p] >= best * 0.93);
  const a = nsdf[t - 1], b = nsdf[t], c = nsdf[t + 1], d = a - 2 * b + c;
  return { freq: rate / (t + (d ? (a - c) / (2 * d) : 0)), clarity: b };
}

function fftMag(input) {
  const n = input.length, re = new Float64Array(n), im = new Float64Array(n);
  for (let i = 0, j = 0; i < n; i++) {
    re[j] = input[i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1)));
    let m = n >> 1;
    while (m >= 1 && j & m) { j ^= m; m >>= 1; }
    j |= m;
  }
  for (let len = 2; len <= n; len <<= 1) {
    const h = len >> 1, ang = (-2 * Math.PI) / len;
    for (let k = 0; k < h; k++) {
      const wr = Math.cos(ang * k), wi = Math.sin(ang * k);
      for (let i = k; i < n; i += len) {
        const x = re[i + h] * wr - im[i + h] * wi, y = re[i + h] * wi + im[i + h] * wr;
        re[i + h] = re[i] - x; im[i + h] = im[i] - y; re[i] += x; im[i] += y;
      }
    }
  }
  const mag = new Float64Array(n / 2);
  for (let i = 0; i < n / 2; i++) mag[i] = Math.hypot(re[i], im[i]);
  return mag;
}

// Force de chacune des 12 notes dans le son (max = 1). buf : puissance de 2, 16384 conseillé.
export function chroma(buf, rate) {
  const mag = fftMag(buf), hz = rate / buf.length, peaks = [];
  const hi = Math.min(mag.length - 2, Math.ceil(1250 / hz));
  for (let i = Math.floor(185 / hz); i <= hi; i++) {
    if (mag[i] >= mag[i - 1] && mag[i] > mag[i + 1]) {
      const a = mag[i - 1], b = mag[i], c = mag[i + 1], d = a - 2 * b + c;
      peaks.push({ f: (i + (d ? (a - c) / (2 * d) : 0)) * hz, a: b });
    }
  }
  const top = Math.max(0, ...peaks.map((p) => p.a));
  const out = new Array(12).fill(0);
  if (!top) return out;
  const keep = peaks.filter((p) => p.a > top * 0.04);
  // On retire à chaque note ce qui vient des harmoniques des notes plus graves.
  for (const p of keep) for (const q of keep) {
    if (q.f < p.f * 1.5) continue;
    const k = Math.round(q.f / p.f);
    if (k <= 5 && Math.abs(q.f / p.f / k - 1) < 0.012) q.a = Math.max(0, q.a - p.a * (k === 2 ? 0.35 : 0.6));
  }
  // Les accords usuels ne dépassent pas 680 Hz : au-dessus, ce ne sont que des harmoniques.
  for (const p of keep) if (p.f < 680) {
    const pc = ((Math.round(freqToMidi(p.f)) % 12) + 12) % 12;
    out[pc] = Math.max(out[pc], Math.sqrt(p.a / top));
  }
  const m = Math.max(...out);
  return m ? out.map((v) => v / m) : out;
}

const TEMPLATES = [];
for (let r = 0; r < 12; r++) for (const iv of [[0, 4, 7], [0, 3, 7], [0, 4, 7, 10], [0, 3, 7, 10], [0, 4, 7, 11], [0, 5, 7]]) TEMPLATES.push(iv.map((i) => (r + i) % 12));
const similar = (ch, pcs) => {
  const norm = Math.hypot(...ch);
  return norm ? pcs.reduce((s, p) => s + ch[p], 0) / (norm * Math.sqrt(pcs.length)) : 0;
};

// Le son entendu correspond-il à l'accord dont les notes sont pcs (0 = Do) ?
export function matchChord(ch, pcs) {
  const want = [...new Set(pcs)];
  if (!want.every((p) => ch[p] > 0.22)) return false;
  const s = similar(ch, want);
  return s > 0.8 && s >= Math.max(...TEMPLATES.map((t) => similar(ch, t))) - 0.035;
}

// ---------- Contexte audio ----------
let ctx = null;
export function audioContext() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = ctx || new AC();
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return ctx;
}

// Corde pincée (algorithme de Karplus-Strong), un son par note, gardé en mémoire.
export function pluckSamples(freq, rate, dur = 1.6) {
  const out = new Float32Array(Math.floor(rate * dur)), period = rate / freq - 0.5;
  const n = Math.floor(period), frac = period - n;
  const at = (i) => (i < 0 ? 0 : out[i]);
  let last = 0;
  for (let i = 0; i < out.length; i++) {
    let x = 0;
    if (i < n) { last = 0.5 * last + 0.5 * (Math.random() * 2 - 1); x = last; }
    const d0 = (1 - frac) * at(i - n) + frac * at(i - n - 1), d1 = (1 - frac) * at(i - n - 1) + frac * at(i - n - 2);
    out[i] = x + 0.996 * 0.5 * (d0 + d1);
  }
  const fade = Math.floor(rate * 0.1);
  for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
  return out;
}
const bufs = new Map();
export function playMidi(midi, delay = 0, gain = 0.5) {
  const c = audioContext();
  if (!c) return;
  if (!bufs.has(midi)) {
    const s = pluckSamples(midiToFreq(midi), c.sampleRate), b = c.createBuffer(1, s.length, c.sampleRate);
    b.getChannelData(0).set(s);
    bufs.set(midi, b);
  }
  const src = c.createBufferSource(), g = c.createGain();
  src.buffer = bufs.get(midi); g.gain.value = gain;
  src.connect(g).connect(c.destination);
  src.start(c.currentTime + delay);
}
export function strum(frets, up = false, gain = 0.4) {
  const order = up ? [3, 2, 1, 0] : [0, 1, 2, 3];
  order.forEach((s, i) => { if (frets[s] >= 0) playMidi(OPEN_MIDI[s] + frets[s], i * 0.022, gain * (up ? 0.7 : 1)); });
}
export function click(accent) {
  const c = audioContext();
  if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.frequency.value = accent ? 1200 : 800;
  g.gain.setValueAtTime(0.25, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.06);
  o.connect(g).connect(c.destination);
  o.start(); o.stop(c.currentTime + 0.07);
}

// ---------- Micro ----------
let stream = null, analyser = null, loop = null, session = 0;
const big = new Float32Array(16384);
export const micOn = () => !!loop;
export function stopMic() {
  session++;
  clearInterval(loop); loop = null;
  stream?.getTracks().forEach((t) => t.stop());
  stream = null; analyser = null;
}
// Appelle onFrame({rate, long, short, level}) environ 12 fois par seconde.
export async function startMic(onFrame) {
  stopMic();
  const mine = session, c = audioContext();
  if (!c || !navigator.mediaDevices?.getUserMedia) throw new Error('Le micro n’est pas disponible dans ce navigateur.');
  let s;
  try {
    s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  } catch (e) {
    throw new Error(e.name === 'NotAllowedError' ? 'Le micro est refusé. Autorise-le dans Réglages de l’iPhone › l’app utilisée › Micro.' : 'Impossible d’ouvrir le micro.');
  }
  // L'écran a été quitté pendant la demande d'autorisation.
  if (mine !== session) { s.getTracks().forEach((t) => t.stop()); return false; }
  stream = s;
  analyser = c.createAnalyser();
  analyser.fftSize = big.length;
  c.createMediaStreamSource(s).connect(analyser);
  loop = setInterval(() => {
    analyser.getFloatTimeDomainData(big);
    const short = big.subarray(big.length - 4096);
    onFrame({ rate: c.sampleRate, long: big, short, level: rms(short.subarray(2048)) });
  }, 80);
  return true;
}

// Attend que la personne joue ce qu'on lui demande. Il faut une nouvelle attaque
// à chaque fois : une corde qui résonne encore ne compte pas deux fois.
export class Listener {
  constructor(onHit) { this.onHit = onHit; this.target = null; this.floor = 0; this.armedAt = 0; this.good = 0; }
  want(target, now = performance.now()) {
    // Une cible différente ne peut pas être confondue avec le son précédent : on écoute tout de suite.
    const same = JSON.stringify(target) === JSON.stringify(this.target);
    this.target = target; this.armedAt = same ? 0 : now; this.good = 0;
  }
  frame({ rate, long, short, level }, now = performance.now()) {
    if (!this.target) return;
    if (level < this.floor || !this.floor) this.floor = Math.max(level, 0.0015);
    else this.floor *= 1.02;
    if (level > 0.006 && level > this.floor * 1.8) { this.floor = level; this.armedAt = now; this.good = 0; return; }
    if (!this.armedAt || level < 0.003) return;
    let hit;
    if (this.target.pcs) {
      if (now - this.armedAt < 330) return;
      hit = matchChord(chroma(long, rate), this.target.pcs);
    } else {
      if (now - this.armedAt < 90) return;
      const p = detectPitch(short, rate);
      hit = !!p && Math.abs(freqToMidi(p.freq) - this.target.midi) < 0.5;
    }
    this.good = hit ? this.good + 1 : 0;
    if (this.good >= 2) { this.armedAt = 0; this.good = 0; this.onHit(); }
  }
}
export const noteName = (midi) => NOTES[((Math.round(midi) % 12) + 12) % 12];
