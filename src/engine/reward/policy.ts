/** Kebijakan reward: semua EXP/gold lewat `awardExp` dengan sumber terdaftar. */
export type RewardFamily = 'recall' | 'drill' | 'spelling' | 'arcade' | 'tower' | 'insight' | 'quest' | 'placement' | 'quiz';

export interface RewardRule {
  family: RewardFamily;
  /** 'day' = satu kali per key per hari · 'once' = satu kali per key seumur akun · 'none' = tanpa dedupe */
  dedupe: 'day' | 'once' | 'none';
  multiplier: number;
}

export const REWARD_POLICY: Record<string, RewardRule> = {
  recall_answer: { family: 'recall', dedupe: 'none', multiplier: 1.0 },
  learn_new: { family: 'drill', dedupe: 'once', multiplier: 1.0 },
  flashcard: { family: 'drill', dedupe: 'day', multiplier: 0.3 },
  spelling_practice: { family: 'spelling', dedupe: 'day', multiplier: 1.5 },
  verb_forms_dojo: { family: 'drill', dedupe: 'day', multiplier: 1.2 },
  minimal_pair: { family: 'drill', dedupe: 'day', multiplier: 1.0 },
  question_drill: { family: 'quiz', dedupe: 'day', multiplier: 1.2 },
  word_insight: { family: 'insight', dedupe: 'day', multiplier: 0.5 },
  arcade_run: { family: 'arcade', dedupe: 'none', multiplier: 0.35 },
  tower_floor: { family: 'tower', dedupe: 'once', multiplier: 1.0 },
  quest_claim: { family: 'quest', dedupe: 'day', multiplier: 1.0 },
  weekly_claim: { family: 'quest', dedupe: 'once', multiplier: 1.0 },
  placement_test: { family: 'placement', dedupe: 'once', multiplier: 1.0 },
};

/** Batas EXP harian per keluarga */
export const DAILY_FAMILY_CAP: Record<RewardFamily, number> = {
  recall: 3000,
  drill: 2000,
  spelling: 2000,
  arcade: 1500,
  tower: 5000,
  insight: 800,
  quest: 2000,
  placement: 200,
  quiz: 2400,
};

export const RECALL_DAILY_ANSWER_LIMIT = 40;
export const RECALL_DAILY_NEW_LIMIT = 10;
export const GOLD_PER_EXP = 0.1;
