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

let ctx: AudioContext | null = null;
/** Efek suara pendek (tanpa file): benar / salah / klaim. */
export function sfx(kind: 'ok' | 'bad' | 'reward'): void {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    const notes = kind === 'ok' ? [660, 880] : kind === 'bad' ? [220, 180] : [523, 659, 784];
    notes.forEach((f, i) => {
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      o.type = kind === 'bad' ? 'square' : 'triangle';
      o.frequency.value = f;
      const t = ctx!.currentTime + i * 0.09;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.08, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      o.connect(g).connect(ctx!.destination);
      o.start(t);
      o.stop(t + 0.14);
    });
  } catch {
    /* audio tidak tersedia */
  }
}
