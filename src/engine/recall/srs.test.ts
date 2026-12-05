import { describe, expect, it } from 'vitest';
import { applyAnswer, isDue, isMastered, newRecord, RELEARN_MS } from './srs';
import { DAY_MS } from '../../utils/date';

describe('SRS', () => {
  it('naik tahap hanya saat jatuh tempo', () => {
    const t0 = 1_000_000;
    let r = applyAnswer(newRecord('v_book_noun', 'vocab', t0), true, t0);
    expect(r.stage).toBe(1);
    expect(r.dueAt).toBe(t0 + DAY_MS);
    // menjawab lagi di hari yang sama tidak mempercepat
    r = applyAnswer(r, true, t0 + 1000);
    expect(r.stage).toBe(1);
    r = applyAnswer(r, true, t0 + DAY_MS);
    expect(r.stage).toBe(2);
    expect(r.status).toBe('COMPLETED');
  });
  it('salah menurunkan tahap dan menjadwalkan ulang cepat', () => {
    const t0 = 0;
    let r = newRecord('x', 'vocab', t0);
    r = { ...r, stage: 4, correct: 4, dueAt: t0, masteryPercentage: 75, status: 'MASTERED' };
    expect(isMastered(r)).toBe(true);
    r = applyAnswer(r, false, t0);
    expect(r.stage).toBe(2);
    expect(r.dueAt).toBe(t0 + RELEARN_MS);
    expect(isMastered(r)).toBe(false);
    expect(isDue(r, t0 + RELEARN_MS)).toBe(true);
  });
  it('item dari placement tidak dihitung MASTERED', () => {
    const r = { ...newRecord('x', 'vocab', 0), stage: 5, masteryPercentage: 90, status: 'MASTERED' as const, knownFromPlacement: true, correct: 1 };
    expect(isMastered(r)).toBe(false);
  });
});
