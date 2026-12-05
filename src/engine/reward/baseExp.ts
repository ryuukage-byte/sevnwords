import type { Cefr } from '../../types/content';
import { GRAMMAR_BY_ID, SOUNDS_BY_ID, VOCAB_BY_ID, WORD_PARTS_BY_ID } from '../../data/content';

const VOCAB_BASE: Record<Cefr, number> = { PRE_A1: 12, A1: 15, A2: 22, B1: 32, B2: 48, C1: 65, C2: 80 };
const GRAMMAR_BASE: Record<Cefr, number> = { PRE_A1: 25, A1: 25, A2: 35, B1: 50, B2: 70, C1: 95, C2: 110 };
const WP_BASE: Record<Cefr, number> = { PRE_A1: 20, A1: 20, A2: 30, B1: 45, B2: 65, C1: 90, C2: 100 };
const SOUND_BASE = 15;
export const QUIZ_BASE: Record<Cefr, number> = { PRE_A1: 15, A1: 18, A2: 25, B1: 35, B2: 50, C1: 70, C2: 80 };

/** Base EXP per materi (ECONOMY.md §3.2). */
export function baseExpFor(id: string): number {
  const v = VOCAB_BY_ID[id];
  if (v) {
    const phrasal = v.pos === 'phrasal_verb' || v.pos === 'idiom' ? 1 : 0;
    const irregular = v.irregularSpelling || (v.forms && (v.forms.past || v.forms.plural)) ? 1 : 0;
    return VOCAB_BASE[v.cefr] + 2 * v.syllables + 4 * irregular + 3 * phrasal;
  }
  const g = GRAMMAR_BY_ID[id];
  if (g) return GRAMMAR_BASE[g.cefr] + 5 * (g.subFormulas?.length ?? 0);
  const w = WORD_PARTS_BY_ID[id];
  if (w) return WP_BASE[w.cefr] + 2 * Math.min(w.exampleWords.length, 10);
  const s = SOUNDS_BY_ID[id];
  if (s) return SOUND_BASE + 3 * s.spellings.length;
  return 10;
}
