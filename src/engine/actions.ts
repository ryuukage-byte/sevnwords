/**
 * Aksi murni atas SaveData. Semua perubahan EXP/gold lewat `awardExp` (pintu tunggal).
 */
import type { MasteryCategory, SaveData } from '../types/rpg';
import { DAILY_FAMILY_CAP, GOLD_PER_EXP, REWARD_POLICY } from './reward/policy';
import { applyAnswer, newRecord } from './recall/srs';
import { categoryOf } from '../data/content';
import { dayKey, daysBetween, weekId } from '../utils/date';

export interface AwardResult {
  save: SaveData;
  exp: number;
  gold: number;
  /** alasan bila EXP 0 */
  blocked?: 'duplicate' | 'cap' | 'unknown_source';
}

/** Reset penghitung harian/mingguan bila hari/minggu berganti. */
export function rollover(save: SaveData, now: number): SaveData {
  const day = dayKey(now);
  const week = weekId(now);
  let s = save;
  if (s.dailyExpByFamily.day !== day) s = { ...s, dailyExpByFamily: { day, byFamily: {} } };
  if (s.recallDaily.day !== day) s = { ...s, recallDaily: { day, answered: 0, newIntroduced: 0 } };
  if (s.quests.day !== day) s = { ...s, quests: { ...s.quests, day, claimed: [], progress: {} } };
  if (s.quests.week !== week) s = { ...s, quests: { ...s.quests, week, weeklyClaimed: [], weeklyProgress: {} } };
  if (s.stats.studyDay !== day) s = { ...s, stats: { ...s.stats, studyDay: day, studySecondsToday: 0 } };
  return s;
}

export function awardExp(save: SaveData, source: string, key: string, baseExp: number, now: number = Date.now(), extraMult = 1): AwardResult {
  const rule = REWARD_POLICY[source];
  if (!rule) return { save, exp: 0, gold: 0, blocked: 'unknown_source' };
  let s = rollover(save, now);
  const day = dayKey(now);
  const fullKey = `${source}:${key}`;
  if (rule.dedupe !== 'none') {
    const dup = s.ledger.some((e) => e.key === fullKey && (rule.dedupe === 'once' || dayKey(e.at) === day));
    if (dup) return { save: s, exp: 0, gold: 0, blocked: 'duplicate' };
  }
  const raw = baseExp * rule.multiplier * extraMult + s.stats.expFraction;
  let whole = Math.floor(raw);
  const fraction = raw - whole;
  const used = s.dailyExpByFamily.byFamily[rule.family] ?? 0;
  const cap = DAILY_FAMILY_CAP[rule.family];
  if (used >= cap) return { save: { ...s, stats: { ...s.stats, expFraction: 0 } }, exp: 0, gold: 0, blocked: 'cap' };
  whole = Math.min(whole, cap - used);
  const gold = Math.floor(whole * GOLD_PER_EXP);
  const week = weekId(now);
  const weekly = [...s.weekly];
  const wi = weekly.findIndex((w) => w.week === week);
  if (wi >= 0) weekly[wi] = { week, exp: weekly[wi].exp + whole };
  else weekly.push({ week, exp: whole });
  s = {
    ...s,
    stats: { ...s.stats, exp: s.stats.exp + whole, expFraction: fraction, gold: s.stats.gold + gold },
    dailyExpByFamily: { day, byFamily: { ...s.dailyExpByFamily.byFamily, [rule.family]: used + whole } },
    ledger: [...s.ledger, { at: now, source, key: fullKey, exp: whole, gold }].slice(-1500),
    weekly: weekly.slice(-12),
  };
  return { save: touchStreak(s, now), exp: whole, gold };
}

/** Catat jawaban yang dinilai sistem ke mastery (+ statistik belajar). */
export function recordAnswer(save: SaveData, id: string, correct: boolean, now: number = Date.now()): SaveData {
  const cat = categoryOf(id);
  if (!cat) return save;
  const prev = save.mastery[id] ?? newRecord(id, cat, now);
  const next = applyAnswer(prev, correct, now);
  const statKey: Record<MasteryCategory, keyof SaveData['stats']['studyStats'] | null> = {
    vocab: 'vocab', grammar: 'grammar', wordparts: 'wordParts', sounds: 'sounds', reading: null, listening: null,
  };
  const k = statKey[cat];
  const studyStats = k ? { ...save.stats.studyStats, [k]: save.stats.studyStats[k] + 1 } : save.stats.studyStats;
  return touchStreak({ ...save, mastery: { ...save.mastery, [id]: next }, stats: { ...save.stats, studyStats } }, now);
}

export function touchStreak(save: SaveData, now: number): SaveData {
  const day = dayKey(now);
  const last = save.stats.lastActiveDay;
  if (last === day) return save;
  let streak = 1;
  if (last) {
    const gap = daysBetween(last, day);
    streak = gap === 1 ? save.stats.streakDays + 1 : gap <= 0 ? save.stats.streakDays : 1;
  }
  const weeklyProgress = { ...save.quests.weeklyProgress, active_days: (save.quests.weeklyProgress.active_days ?? 0) + 1 };
  return { ...save, stats: { ...save.stats, lastActiveDay: day, streakDays: streak }, quests: { ...save.quests, weeklyProgress } };
}

export function bumpQuest(save: SaveData, key: string, by = 1, now: number = Date.now()): SaveData {
  const s = rollover(save, now);
  return {
    ...s,
    quests: {
      ...s.quests,
      progress: { ...s.quests.progress, [key]: (s.quests.progress[key] ?? 0) + by },
      weeklyProgress: { ...s.quests.weeklyProgress, [key]: (s.quests.weeklyProgress[key] ?? 0) + by },
    },
  };
}

export function addStudySeconds(save: SaveData, secs: number, now: number = Date.now()): SaveData {
  const s = rollover(save, now);
  return { ...s, stats: { ...s.stats, studySeconds: s.stats.studySeconds + secs, studySecondsToday: s.stats.studySecondsToday + secs } };
}
