export interface QuestDef {
  id: string;
  title: string;
  desc: string;
  goal: number;
  exp: number;
  /** kunci progres yang dibaca (lihat bumpQuest) */
  key: string;
}

export const DAILY_QUESTS: QuestDef[] = [
  { id: 'd_recall', title: 'Recall 20 item', desc: 'Jawab 20 soal Recall yang dinilai sistem', goal: 20, exp: 90, key: 'recall_answer' },
  { id: 'd_learn', title: 'Pelajari 5 materi baru', desc: 'Dari misi kurikulum atau Library', goal: 5, exp: 60, key: 'learn_new' },
  { id: 'd_quiz', title: 'Kerjakan 5 soal bank', desc: 'Library → Bank Soal', goal: 5, exp: 50, key: 'question_answer' },
  { id: 'd_arcade', title: 'Main 1 Arcade', desc: 'Mode apa saja di World → Arcade', goal: 1, exp: 40, key: 'arcade_run' },
];

export const WEEKLY_QUESTS: QuestDef[] = [
  { id: 'w_streak', title: 'Aktif 5 hari', desc: 'Belajar di 5 hari berbeda minggu ini', goal: 5, exp: 300, key: 'active_days' },
  { id: 'w_tower', title: 'Clear 5 lantai Tower', desc: 'World → Tower', goal: 5, exp: 250, key: 'tower_clear' },
  { id: 'w_bedah', title: '20 Bedah Soal', desc: 'Buka pembahasan soal yang salah atau ragu', goal: 20, exp: 200, key: 'bedah_soal' },
  { id: 'w_spelling', title: 'Eja 50 kata', desc: 'Spelling di Recall, Notebook, atau Arcade', goal: 50, exp: 200, key: 'spelling' },
];
