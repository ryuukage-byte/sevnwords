import { QUESTIONS } from '../../data/content';
import type { Cefr, QuestionItem } from '../../types/content';
import { type Rng, shuffle } from '../../utils/random';

export const PLACEMENT_LEVELS: Cefr[] = ['A1', 'A2', 'B1'];
export const PLACEMENT_LENGTH = 15;

export interface PlacementState {
  levelIndex: number;
  asked: string[];
  answers: { id: string; cefr: Cefr; correct: boolean }[];
}

export function startPlacement(): PlacementState {
  return { levelIndex: 0, asked: [], answers: [] };
}

/** Soal berikutnya pada level aktif (adaptif naik/turun). */
export function nextPlacementQuestion(st: PlacementState, rng: Rng = Math.random): QuestionItem | null {
  if (st.answers.length >= PLACEMENT_LENGTH) return null;
  for (let d = 0; d < PLACEMENT_LEVELS.length; d++) {
    for (const off of [d, -d]) {
      const idx = st.levelIndex + off;
      if (idx < 0 || idx >= PLACEMENT_LEVELS.length) continue;
      const pool = QUESTIONS.filter((q) => q.cefr === PLACEMENT_LEVELS[idx] && !st.asked.includes(q.id));
      if (pool.length) return shuffle(pool, rng)[0];
    }
  }
  return null;
}

export function answerPlacement(st: PlacementState, q: QuestionItem, correct: boolean): PlacementState {
  const answers = [...st.answers, { id: q.id, cefr: q.cefr, correct }];
  // naik setelah 2 benar beruntun di level ini, turun setelah salah
  const recent = answers.filter((a) => a.cefr === PLACEMENT_LEVELS[st.levelIndex]).slice(-2);
  let levelIndex = st.levelIndex;
  if (!correct) levelIndex = Math.max(0, levelIndex - (recent.filter((a) => !a.correct).length >= 2 ? 1 : 0));
  else if (recent.length === 2 && recent.every((a) => a.correct)) levelIndex = Math.min(PLACEMENT_LEVELS.length - 1, levelIndex + 1);
  return { levelIndex, asked: [...st.asked, q.id], answers };
}

/** Perkiraan CEFR: level tertinggi dengan ≥ 60% benar (min. 2 soal). Pre-A1 bila A1 pun belum. */
export function estimateCefr(st: PlacementState): Cefr {
  let est: Cefr = 'PRE_A1';
  for (const lvl of PLACEMENT_LEVELS) {
    const at = st.answers.filter((a) => a.cefr === lvl);
    if (at.length >= 2 && at.filter((a) => a.correct).length / at.length >= 0.6) est = lvl;
    else break;
  }
  return est;
}

export function recommendTarget(est: Cefr): Cefr {
  const order: Cefr[] = ['PRE_A1', 'A1', 'A2', 'B1', 'B2'];
  return order[Math.min(order.length - 1, order.indexOf(est) + 1)];
}
