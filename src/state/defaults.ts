import type { SaveData } from '../types/rpg';
import { dayKey, weekId } from '../utils/date';

export function defaultSave(now: number = Date.now()): SaveData {
  const day = dayKey(now);
  return {
    version: 1,
    stats: {
      name: 'Petualang',
      exp: 0,
      expFraction: 0,
      gold: 0,
      ascendedTier: 1,
      targetCefr: 'A1',
      placementDone: false,
      onboarded: false,
      streakDays: 0,
      studySeconds: 0,
      studySecondsToday: 0,
      studyDay: day,
      studyStats: { spelling: 0, grammar: 0, vocab: 0, wordParts: 0, sounds: 0, quiz: 0, arcade: 0, tower: 0 },
      bedahSoalCount: 0,
    },
    settings: { accent: 'us', showIpa: true, showTranslation: true, theme: 'dark', ttsRate: 0.9, sfx: true, haptics: true },
    mastery: {},
    ledger: [],
    decks: [],
    bookmarks: [],
    recallDaily: { day, answered: 0, newIntroduced: 0 },
    quests: { day, claimed: [], progress: {}, week: weekId(now), weeklyClaimed: [], weeklyProgress: {} },
    arcade: {},
    towerCleared: [],
    weekly: [],
    dailyExpByFamily: { day, byFamily: {} },
    questionLog: {},
  };
}

/** Lengkapi save lama dengan field baru (migrasi ringan). */
export function hydrateSave(raw: unknown, now: number = Date.now()): SaveData {
  const base = defaultSave(now);
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<SaveData>;
  return {
    ...base,
    ...r,
    stats: { ...base.stats, ...(r.stats ?? {}), studyStats: { ...base.stats.studyStats, ...(r.stats?.studyStats ?? {}) } },
    settings: { ...base.settings, ...(r.settings ?? {}) },
    quests: { ...base.quests, ...(r.quests ?? {}) },
    recallDaily: { ...base.recallDaily, ...(r.recallDaily ?? {}) },
    dailyExpByFamily: { ...base.dailyExpByFamily, ...(r.dailyExpByFamily ?? {}) },
    version: 1,
  };
}
