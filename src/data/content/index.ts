import { VOCAB, VOCAB_BY_ID } from './vocab';
import { GRAMMAR, GRAMMAR_BY_ID } from './grammar';
import { WORD_PARTS, WORD_PARTS_BY_ID } from './wordParts';
import { SOUNDS, SOUNDS_BY_ID } from './sounds';
import { QUESTIONS, QUESTIONS_BY_ID } from './questions';
import type { MasteryCategory } from '../../types/rpg';
import type { Cefr } from '../../types/content';

export { VOCAB, VOCAB_BY_ID, GRAMMAR, GRAMMAR_BY_ID, WORD_PARTS, WORD_PARTS_BY_ID, SOUNDS, SOUNDS_BY_ID, QUESTIONS, QUESTIONS_BY_ID };

export function categoryOf(id: string): MasteryCategory | null {
  if (id.startsWith('v_')) return 'vocab';
  if (id.startsWith('g_')) return 'grammar';
  if (id.startsWith('wp_')) return 'wordparts';
  if (id.startsWith('s_')) return 'sounds';
  return null;
}

export function cefrOf(id: string): Cefr | null {
  return (VOCAB_BY_ID[id]?.cefr ?? GRAMMAR_BY_ID[id]?.cefr ?? WORD_PARTS_BY_ID[id]?.cefr ?? SOUNDS_BY_ID[id]?.cefr ?? null) as Cefr | null;
}

/** Label singkat untuk sebuah materi (dipakai di daftar, deck, Recall). */
export function labelOf(id: string): string {
  const v = VOCAB_BY_ID[id];
  if (v) return v.word;
  const g = GRAMMAR_BY_ID[id];
  if (g) return g.title;
  const w = WORD_PARTS_BY_ID[id];
  if (w) return w.form;
  const s = SOUNDS_BY_ID[id];
  if (s) return `/${s.ipa}/`;
  return id;
}

export function meaningOf(id: string): string {
  return VOCAB_BY_ID[id]?.meaningId ?? GRAMMAR_BY_ID[id]?.titleId ?? WORD_PARTS_BY_ID[id]?.meaningId ?? SOUNDS_BY_ID[id]?.nameId ?? '';
}

export const ALL_ITEM_IDS: string[] = [
  ...SOUNDS.map((x) => x.id),
  ...VOCAB.map((x) => x.id),
  ...WORD_PARTS.map((x) => x.id),
  ...GRAMMAR.map((x) => x.id),
];

export const TOPICS: { id: string; label: string }[] = [
  { id: 'daily', label: 'Sehari-hari' },
  { id: 'school', label: 'Sekolah' },
  { id: 'work', label: 'Kerja' },
  { id: 'travel', label: 'Travel' },
  { id: 'health', label: 'Kesehatan' },
  { id: 'technology', label: 'Teknologi' },
];
