import { describe, expect, it } from 'vitest';
import { effectiveTier, expForLevel, levelForExp, nextGate, tierForExp } from './level';

describe('level & tier', () => {
  it('rumus level konsisten dengan EXP awal level', () => {
    for (let L = 1; L < 120; L++) {
      expect(levelForExp(expForLevel(L))).toBe(L);
      if (L > 1) expect(levelForExp(expForLevel(L) - 1)).toBe(L - 1);
    }
  });
  it('tier per ambang EXP', () => {
    expect(tierForExp(0)).toBe(1);
    expect(tierForExp(1200)).toBe(2);
    expect(tierForExp(22000)).toBe(5);
    expect(tierForExp(320000)).toBe(10);
  });
  it('tier efektif tertahan gerbang Ascend', () => {
    expect(effectiveTier(5000, 1)).toBe(1); // EXP T3 tapi gerbang T2 belum dilewati
    expect(effectiveTier(5000, 2)).toBe(3);
    expect(effectiveTier(50000, 4)).toBe(5); // gerbang T6 belum
    expect(nextGate(5000, 1)?.tier).toBe(2);
    expect(nextGate(500, 1)).toBeNull();
  });
});
