import { describe, expect, it } from 'vitest';
import { GRAMMAR, QUESTIONS, SOUNDS, VOCAB, VOCAB_BY_ID, WORD_PARTS, WORD_PARTS_BY_ID, GRAMMAR_BY_ID, SOUNDS_BY_ID } from './content';
import { grammarOrder } from '../engine/curriculum/grammarOrder';

const ALL_IDS = new Set([...VOCAB, ...GRAMMAR, ...WORD_PARTS, ...SOUNDS].map((x) => x.id));
const IPA_ALLOWED = /^\/[a-zɑɒæɐɔəɘɛɜɞɪʊʌʃʒθðŋɡɹɾʔːˈˌ.\s̃ʰ()]+\/$/u;
const SPARKLE = /[\u2728\u2726\u2727\u2734\u2735\u2747\u{1F31F}\u{1F4AB}\u{1F387}\u{1F386}]/u;

describe('integritas konten', () => {
  it('ID unik dan berformat kanonik', () => {
    const ids = [...VOCAB, ...GRAMMAR, ...WORD_PARTS, ...SOUNDS, ...QUESTIONS].map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const v of VOCAB) expect(v.id).toMatch(/^v_[a-z_]+_[a-z_]+$/);
    for (const g of GRAMMAR) expect(g.id).toMatch(/^g_[a-z_]+$/);
    for (const w of WORD_PARTS) expect(w.id).toMatch(/^wp_[a-z]+$/);
    for (const s of SOUNDS) expect(s.id).toMatch(/^s_[a-z_]+$/);
  });

  it('vocab: arti ≤ 60 karakter, ≥ 1 contoh, IPA valid, rujukan ada', () => {
    for (const v of VOCAB) {
      expect(v.meaningId.length, v.id).toBeLessThanOrEqual(60);
      expect(v.examples.length, v.id).toBeGreaterThan(0);
      expect(v.ipa.us, v.id).toMatch(IPA_ALLOWED);
      if (v.ipa.uk) expect(v.ipa.uk, v.id).toMatch(IPA_ALLOWED);
      for (const wp of v.wordParts ?? []) expect(WORD_PARTS_BY_ID[wp], `${v.id} → ${wp}`).toBeTruthy();
      for (const f of v.family ?? []) expect(VOCAB_BY_ID[f], `${v.id} → ${f}`).toBeTruthy();
      expect(v.sources.length).toBeGreaterThan(0);
      for (const e of v.examples) expect(e.en, v.id).toMatch(/\[\[.+\]\]/);
    }
  });

  it('grammar: prasyarat ada & tanpa siklus, setiap pola punya soal', () => {
    for (const g of GRAMMAR) {
      for (const p of g.prerequisites) expect(GRAMMAR_BY_ID[p], `${g.id} → ${p}`).toBeTruthy();
      expect(QUESTIONS.some((q) => q.targets.includes(g.id)), `${g.id} tanpa soal`).toBe(true);
    }
    const order = grammarOrder().map((g) => g.id);
    for (const g of GRAMMAR) for (const p of g.prerequisites) expect(order.indexOf(p)).toBeLessThan(order.indexOf(g.id));
  });

  it('soal: jawaban valid, pembahasan wajib, target ada', () => {
    for (const q of QUESTIONS) {
      expect(q.answer, q.id).toBeGreaterThanOrEqual(0);
      expect(q.answer, q.id).toBeLessThan(q.options.length);
      expect(new Set(q.options).size, `${q.id} opsi ganda`).toBe(q.options.length);
      expect(q.explanationId.length, q.id).toBeGreaterThan(5);
      expect(q.targets.length, q.id).toBeGreaterThan(0);
      for (const t of q.targets) expect(ALL_IDS.has(t), `${q.id} → ${t}`).toBe(true);
      if (q.distractorNotesId) expect(q.distractorNotesId.length, q.id).toBeLessThanOrEqual(q.options.length);
    }
  });

  it('sounds: minimal pair berbeda kata', () => {
    for (const s of SOUNDS) for (const p of s.minimalPairs ?? []) expect(p.a).not.toBe(p.b);
    expect(SOUNDS_BY_ID.s_th_voiceless).toBeTruthy();
  });

  it('tanpa karakter sparkle di konten', () => {
    const blob = JSON.stringify([VOCAB, GRAMMAR, WORD_PARTS, SOUNDS, QUESTIONS]);
    expect(SPARKLE.test(blob)).toBe(false);
  });
});
