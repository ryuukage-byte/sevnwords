import type { Accent } from '../types/content';

let cachedVoices: SpeechSynthesisVoice[] = [];

function synth(): SpeechSynthesis | null {
  return typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
}

export function loadVoices(): SpeechSynthesisVoice[] {
  const s = synth();
  if (!s) return [];
  cachedVoices = s.getVoices();
  return cachedVoices;
}

if (typeof window !== 'undefined' && synth()) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = () => loadVoices();
}

export function pickVoice(accent: Accent): SpeechSynthesisVoice | null {
  const voices = cachedVoices.length ? cachedVoices : loadVoices();
  const lang = accent === 'uk' ? 'en-GB' : 'en-US';
  const norm = (l: string) => l.replace('_', '-').toLowerCase();
  return (
    voices.find((v) => norm(v.lang) === lang.toLowerCase() && /natural|enhanced|premium|google/i.test(v.name)) ??
    voices.find((v) => norm(v.lang) === lang.toLowerCase()) ??
    voices.find((v) => norm(v.lang).startsWith('en')) ??
    null
  );
}

/** Apakah browser punya suara Inggris? */
export function hasEnglishVoice(): boolean {
  if (!synth()) return false;
  const v = cachedVoices.length ? cachedVoices : loadVoices();
  // beberapa browser memuat suara secara asinkron; anggap ada bila daftar masih kosong
  return v.length === 0 || v.some((x) => x.lang.toLowerCase().startsWith('en'));
}

export function speak(text: string, accent: Accent, rate = 0.9): boolean {
  const s = synth();
  if (!s || !text) return false;
  s.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = accent === 'uk' ? 'en-GB' : 'en-US';
  const voice = pickVoice(accent);
  if (voice) u.voice = voice;
  u.rate = rate;
  s.speak(u);
  return true;
}

// ── Efek suara (disintesis, tanpa file) ─────────────────────────────────────
// Diadaptasi dari SevnQuest: kompresor master + nada sinus berfilter low-pass agar lembut,
// tidak menusuk, dan tidak "menghukum". Tema diganti ke perpustakaan: ketuk pena, lonceng
// kuningan meja baca, buku ditutup, koin jatuh di nampan, halaman dibalik.

export type SoundKind = 'click' | 'correct' | 'wrong' | 'coin' | 'levelup' | 'page' | 'start';

let ctx: AudioContext | null = null;
let master: DynamicsCompressorNode | null = null;
let noise: AudioBuffer | null = null;

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function out(c: AudioContext): AudioNode {
  if (!master) {
    master = c.createDynamicsCompressor();
    master.threshold.setValueAtTime(-16, c.currentTime);
    master.knee.setValueAtTime(24, c.currentTime);
    master.ratio.setValueAtTime(8, c.currentTime);
    master.attack.setValueAtTime(0.003, c.currentTime);
    master.release.setValueAtTime(0.2, c.currentTime);
    master.connect(c.destination);
  }
  return master;
}

function noiseBuffer(c: AudioContext): AudioBuffer {
  if (noise && noise.sampleRate === c.sampleRate) return noise;
  const len = Math.floor(c.sampleRate * 0.25);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.969 * b2 + w * 0.153852;
    d[i] = (b0 + b1 + b2) * 0.3;
  }
  noise = buf;
  return buf;
}

/** Satu nada sinus berfilter dengan selubung serang-cepat / luruh-eksponensial. */
function tone(c: AudioContext, o: { at: number; f0: number; f1?: number; peak: number; decay: number; lp: number }): void {
  const osc = c.createOscillator();
  const g = c.createGain();
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(o.lp, o.at);
  osc.type = 'sine';
  osc.frequency.setValueAtTime(o.f0, o.at);
  if (o.f1) osc.frequency.exponentialRampToValueAtTime(o.f1, o.at + o.decay * 0.8);
  g.gain.setValueAtTime(0.0001, o.at);
  g.gain.linearRampToValueAtTime(o.peak, o.at + Math.min(0.008, o.decay / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, o.at + o.decay);
  osc.connect(lp).connect(g).connect(out(c));
  osc.start(o.at);
  osc.stop(o.at + o.decay + 0.01);
}

/** Desir udara pendek (halaman dibalik / mulai). */
function swoosh(c: AudioContext, at: number, from: number, to: number, peak: number, dur: number): void {
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.setValueAtTime(1.6, at);
  bp.frequency.setValueAtTime(from, at);
  bp.frequency.exponentialRampToValueAtTime(to, at + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(peak, at + dur * 0.25);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  src.connect(bp).connect(g).connect(out(c));
  src.start(at);
  src.stop(at + dur + 0.01);
}

export function playSound(kind: SoundKind): void {
  try {
    const c = audio();
    if (!c) return;
    const t = c.currentTime;
    switch (kind) {
      case 'click': // ketukan pena bulu di meja kayu
        tone(c, { at: t, f0: 210, f1: 120, peak: 0.05, decay: 0.028, lp: 480 });
        break;
      case 'correct': // lonceng kuningan meja baca: D5 + kuint + oktaf
        tone(c, { at: t, f0: 587.33, peak: 0.06, decay: 0.75, lp: 1400 });
        tone(c, { at: t, f0: 880, peak: 0.025, decay: 0.45, lp: 1400 });
        tone(c, { at: t, f0: 1174.66, peak: 0.012, decay: 0.3, lp: 1400 });
        break;
      case 'wrong': // buku tebal ditutup pelan: rendah, hangat, tidak menghukum
        tone(c, { at: t, f0: 140, f1: 95, peak: 0.06, decay: 0.1, lp: 260 });
        tone(c, { at: t + 0.05, f0: 110, f1: 80, peak: 0.06, decay: 0.08, lp: 260 });
        break;
      case 'coin': // koin jatuh di nampan kuningan
        tone(c, { at: t, f0: 1180, f1: 1420, peak: 0.05, decay: 0.22, lp: 2000 });
        tone(c, { at: t + 0.015, f0: 1770, peak: 0.018, decay: 0.15, lp: 2400 });
        break;
      case 'levelup': // arpeggio lonceng mayor naik (D–F#–A–D–F#)
        [587.33, 739.99, 880, 1174.66, 1479.98].forEach((f, i) =>
          tone(c, { at: t + i * 0.08, f0: f, peak: 0.045, decay: 0.7, lp: 1900 }));
        tone(c, { at: t + 0.42, f0: 293.66, peak: 0.03, decay: 1.1, lp: 900 });
        break;
      case 'page': // halaman dibalik
        swoosh(c, t, 2400, 700, 0.05, 0.16);
        break;
      case 'start': // sampul buku dibuka: desir + dentum kayu lembut
        swoosh(c, t, 1400, 320, 0.09, 0.14);
        tone(c, { at: t + 0.04, f0: 120, f1: 65, peak: 0.05, decay: 0.09, lp: 220 });
        break;
    }
  } catch {
    /* audio tidak tersedia */
  }
}

/** Kompatibilitas: nama lama. */
export function sfx(kind: 'ok' | 'bad' | 'reward'): void {
  playSound(kind === 'ok' ? 'correct' : kind === 'bad' ? 'wrong' : 'coin');
}

/** Getar halus (Android). Diabaikan bila tidak didukung atau pemain mematikannya. */
export function haptic(kind: 'tap' | 'success' | 'error' | 'celebrate'): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const pattern = kind === 'tap' ? 8 : kind === 'success' ? [12, 40, 18] : kind === 'error' ? [30, 50, 30] : [20, 60, 20, 60, 40];
  try { navigator.vibrate(pattern); } catch { /* abaikan */ }
}
