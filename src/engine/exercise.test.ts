import { describe, expect, it } from 'vitest';
import { exerciseFor } from './exercise';
import { ALL_ITEM_IDS } from '../data/content';
import { seeded } from '../utils/random';

describe('generator latihan', () => {
  it('setiap materi menghasilkan latihan yang valid', () => {
    const rng = seeded(7);
    for (const id of ALL_ITEM_IDS) {
      for (const stage of [0, 2, 5]) {
        const ex = exerciseFor(id, stage, { accent: 'us', rng });
        expect(ex, id).toBeTruthy();
        if (ex!.type === 'mcq') {
          expect(ex!.answer).toBeGreaterThanOrEqual(0);
          expect(ex!.answer).toBeLessThan(ex!.options.length);
          expect(new Set(ex!.options).size, `${id} opsi ganda: ${ex!.options.join('|')}`).toBe(ex!.options.length);
        } else {
          expect(ex!.target.length).toBeGreaterThan(0);
        }
      }
    }
  });
});
