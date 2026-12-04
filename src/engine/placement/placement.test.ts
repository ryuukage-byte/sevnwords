import { describe, expect, it } from 'vitest';
import { answerPlacement, estimateCefr, nextPlacementQuestion, PLACEMENT_LENGTH, startPlacement } from './placement';
import { seeded } from '../../utils/random';

describe('placement', () => {
  it('semua benar → B1, semua salah → Pre-A1', () => {
    for (const allRight of [true, false]) {
      let st = startPlacement();
      const rng = seeded(42);
      for (let i = 0; i < PLACEMENT_LENGTH; i++) {
        const q = nextPlacementQuestion(st, rng);
        if (!q) break;
        st = answerPlacement(st, q, allRight);
      }
      expect(st.answers.length).toBe(PLACEMENT_LENGTH);
      expect(new Set(st.asked).size).toBe(st.asked.length);
      expect(estimateCefr(st)).toBe(allRight ? 'B1' : 'PRE_A1');
    }
  });
});
