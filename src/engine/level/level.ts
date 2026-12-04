import type { Cefr } from '../../types/content';

/** L = max(1, ⌊(−1 + √(9 + 0,16·EXP)) / 2⌋) */
export function levelForExp(exp: number): number {
  return Math.max(1, Math.floor((-1 + Math.sqrt(9 + 0.16 * Math.max(0, exp))) / 2));
}

/** EXP awal level L = 25L² + 25L − 50 */
export function expForLevel(level: number): number {
  return 25 * level * level + 25 * level - 50;
}

export function levelProgress(exp: number): { level: number; from: number; to: number; pct: number } {
  const level = levelForExp(exp);
  const from = expForLevel(level);
  const to = expForLevel(level + 1);
  return { level, from, to, pct: Math.max(0, Math.min(100, ((exp - from) / (to - from)) * 100)) };
}

export interface TierDef {
  tier: number;
  exp: number;
  name: string;
  cefr: string;
  /** level CEFR yang harus dikuasai ≥75% untuk naik ke tier ini (gerbang Ascend) */
  gate?: Cefr;
}

export const TIERS: TierDef[] = [
  { tier: 1, exp: 0, name: 'Villager', cefr: 'Pre-A1' },
  { tier: 2, exp: 1200, name: 'Novice', cefr: 'A1', gate: 'A1' },
  { tier: 3, exp: 4000, name: 'Apprentice', cefr: 'A2' },
  { tier: 4, exp: 10000, name: 'Squire', cefr: 'A2+', gate: 'A2' },
  { tier: 5, exp: 22000, name: 'Knight', cefr: 'B1' },
  { tier: 6, exp: 45000, name: 'Elite Knight', cefr: 'B1+', gate: 'B1' },
  { tier: 7, exp: 80000, name: 'Paladin', cefr: 'B2' },
  { tier: 8, exp: 135000, name: 'Hero', cefr: 'B2+', gate: 'B2' },
  { tier: 9, exp: 210000, name: 'Champion', cefr: 'C1' },
  { tier: 10, exp: 320000, name: 'Mythic Deity', cefr: 'C2' },
];

export function tierForExp(exp: number): number {
  let t = 1;
  for (const def of TIERS) if (exp >= def.exp) t = def.tier;
  return t;
}

/**
 * Tier efektif: tier dari EXP, tetapi tertahan di bawah gerbang yang belum dilewati.
 * `ascendedTier` = tier bergerbang tertinggi yang sudah di-Ascend (1 bila belum ada).
 */
export function effectiveTier(exp: number, ascendedTier: number): number {
  const raw = tierForExp(exp);
  let eff = 1;
  for (const def of TIERS) {
    if (def.tier > raw) break;
    if (def.gate && def.tier > ascendedTier) break;
    eff = def.tier;
  }
  return eff;
}

/** Gerbang berikutnya yang menahan pemain (bila ada). */
export function nextGate(exp: number, ascendedTier: number): TierDef | null {
  const raw = tierForExp(exp);
  for (const def of TIERS) {
    if (def.gate && def.tier > ascendedTier) return def.tier <= raw ? def : null;
  }
  return null;
}

export function tierDef(tier: number): TierDef {
  return TIERS[Math.max(0, Math.min(TIERS.length - 1, tier - 1))];
}
