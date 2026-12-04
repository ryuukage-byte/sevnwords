import { describe, expect, it } from 'vitest';
import { awardExp, recordAnswer, touchStreak } from './actions';
import { defaultSave } from '../state/defaults';
import { DAILY_FAMILY_CAP } from './reward/policy';
import { DAY_MS } from '../utils/date';

const NOW = new Date(2026, 11, 4, 10, 0, 0).getTime();

describe('reward ledger', () => {
  it('memberi EXP + gold dan mencatat ledger', () => {
    const r = awardExp(defaultSave(NOW), 'learn_new', 'v_book_noun', 17, NOW);
    expect(r.exp).toBe(17);
    expect(r.save.stats.exp).toBe(17);
    expect(r.save.ledger).toHaveLength(1);
    expect(r.save.weekly[0].exp).toBe(17);
  });
  it('dedupe sekali seumur akun', () => {
    const a = awardExp(defaultSave(NOW), 'placement_test', 'first', 200, NOW);
    const b = awardExp(a.save, 'placement_test', 'first', 200, NOW + 5 * DAY_MS);
    expect(b.exp).toBe(0);
    expect(b.blocked).toBe('duplicate');
  });
  it('dedupe harian mengizinkan hari berikutnya', () => {
    const a = awardExp(defaultSave(NOW), 'word_insight', 'v_book_noun', 20, NOW);
    expect(awardExp(a.save, 'word_insight', 'v_book_noun', 20, NOW + 1000).exp).toBe(0);
    expect(awardExp(a.save, 'word_insight', 'v_book_noun', 20, NOW + DAY_MS).exp).toBe(10);
  });
  it('batas harian per keluarga', () => {
    let s = defaultSave(NOW);
    let total = 0;
    for (let i = 0; i < 200; i++) {
      const r = awardExp(s, 'arcade_run', `x${i}`, 100, NOW + i);
      s = r.save;
      total += r.exp;
    }
    expect(total).toBe(DAILY_FAMILY_CAP.arcade);
  });
  it('sumber tak terdaftar ditolak', () => {
    expect(awardExp(defaultSave(NOW), 'cheat', 'x', 1000, NOW).blocked).toBe('unknown_source');
  });
  it('pecahan EXP dibawa (expFraction)', () => {
    let s = defaultSave(NOW);
    let sum = 0;
    for (let i = 0; i < 10; i++) { const r = awardExp(s, 'arcade_run', `k${i}`, 1, NOW + i); s = r.save; sum += r.exp; }
    expect(sum).toBe(3); // 10 × 0,35 = 3,5 → 3 + sisa 0,5
    expect(s.stats.expFraction).toBeCloseTo(0.5);
  });
});

describe('recordAnswer & streak', () => {
  it('mencatat mastery', () => {
    const s = recordAnswer(defaultSave(NOW), 'v_book_noun', true, NOW);
    expect(s.mastery.v_book_noun.stage).toBe(1);
    expect(s.stats.studyStats.vocab).toBe(1);
  });
  it('streak naik di hari berturut, reset bila bolong', () => {
    let s = touchStreak(defaultSave(NOW), NOW);
    expect(s.stats.streakDays).toBe(1);
    s = touchStreak(s, NOW + DAY_MS);
    expect(s.stats.streakDays).toBe(2);
    s = touchStreak(s, NOW + 4 * DAY_MS);
    expect(s.stats.streakDays).toBe(1);
  });
});
