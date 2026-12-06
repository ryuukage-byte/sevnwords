import type { Accent, Cefr } from './content';

export type MasteryCategory = 'sounds' | 'wordparts' | 'vocab' | 'grammar' | 'reading' | 'listening';

export type MasteryStatus = 'NEW' | 'LEARNING' | 'COMPLETED' | 'MASTERED' | 'PERFECTED';

export interface MasteryRecord {
  id: string;
  category: MasteryCategory;
  /** jumlah jawaban benar beruntun */
  streak: number;
  correct: number;
  wrong: number;
  /** tahap SRS 0..6 (indeks interval) */
  stage: number;
  /** jatuh tempo berikutnya (ms epoch) */
  dueAt: number;
  lastSeenAt: number;
  /** 0–100 */
  masteryPercentage: number;
  status: MasteryStatus;
  /** ditandai "sudah dikenal" dari placement test; tidak dihitung MASTERED */
  knownFromPlacement?: boolean;
}

export interface Settings {
  accent: Accent;
  showIpa: boolean;
  showTranslation: boolean;
  theme: 'dark' | 'light';
  ttsRate: number;
  sfx: boolean;
  /** Getar halus saat menjawab / naik level (Android). */
  haptics: boolean;
}

export interface LedgerEntry {
  at: number;
  source: string;
  key: string;
  exp: number;
  gold: number;
}

export interface Deck {
  id: string;
  name: string;
  itemIds: string[];
  createdAt: number;
  topic?: string;
}

export interface PlayerStats {
  name: string;
  exp: number;
  expFraction: number;
  gold: number;
  /** tier efektif yang sudah di-Ascend */
  ascendedTier: number;
  targetCefr: Cefr;
  estimatedCefr?: Cefr;
  placementDone: boolean;
  onboarded: boolean;
  streakDays: number;
  lastActiveDay?: string;
  studySeconds: number;
  studySecondsToday: number;
  studyDay?: string;
  studyStats: { spelling: number; grammar: number; vocab: number; wordParts: number; sounds: number; quiz: number; arcade: number; tower: number };
  bedahSoalCount: number;
}

export interface RecallDaily {
  day: string;
  answered: number;
  newIntroduced: number;
}

export interface QuestState {
  day: string;
  claimed: string[];
  progress: Record<string, number>;
  week: string;
  weeklyClaimed: string[];
  weeklyProgress: Record<string, number>;
}

export interface ArcadeRecord {
  mode: string;
  best: number;
  lastAt: number;
  plays: number;
}

export interface WeeklyExp {
  week: string;
  exp: number;
}

export interface SaveData {
  version: 1;
  stats: PlayerStats;
  settings: Settings;
  mastery: Record<string, MasteryRecord>;
  ledger: LedgerEntry[];
  decks: Deck[];
  bookmarks: string[];
  recallDaily: RecallDaily;
  quests: QuestState;
  arcade: Record<string, ArcadeRecord>;
  towerCleared: number[];
  weekly: WeeklyExp[];
  dailyExpByFamily: { day: string; byFamily: Record<string, number> };
  /** riwayat bank soal: jawaban terakhir per soal */
  questionLog: Record<string, { correct: boolean; at: number; picked?: string }>;
}
