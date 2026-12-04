import { GRAMMAR, SOUNDS, VOCAB, WORD_PARTS } from '../../data/content';
import { lemmatize } from '../morphology/lemmatize';
import { toUs } from '../spelling/grade';

export interface SearchHit {
  id: string;
  kind: 'vocab' | 'grammar' | 'wordpart' | 'sound' | 'feature';
  title: string;
  subtitle: string;
  score: number;
  /** untuk fitur: tujuan navigasi */
  route?: string;
}

const FEATURES: { title: string; subtitle: string; route: string; words: string }[] = [
  { title: 'Recall Memori', subtitle: 'Ulangan SRS harian', route: 'recall', words: 'recall srs ulang ulangan memori review' },
  { title: 'Tes Penempatan', subtitle: 'Perkiraan level CEFR', route: 'placement', words: 'tes level placement penempatan cefr' },
  { title: 'Verb Forms Dojo', subtitle: 'V1 · V2 · V3, -ing, -s', route: 'library/dojo', words: 'verb forms irregular kata kerja dojo v2 v3 konjugasi' },
  { title: 'Bank Soal', subtitle: 'Latihan & Bedah Soal', route: 'library/questions', words: 'soal latihan bedah question quiz' },
  { title: 'Tower', subtitle: '100 lantai', route: 'world/tower', words: 'tower menara lantai' },
  { title: 'Arcade', subtitle: 'Spelling Rush, Word Guess, …', route: 'world/arcade', words: 'arcade game spelling rush guess' },
  { title: 'Pengaturan', subtitle: 'Aksen, IPA, tema', route: 'menu', words: 'pengaturan setting aksen tema ipa audio' },
  { title: 'Lembar Status', subtitle: 'Level, tier, Ascend', route: 'status', words: 'status level tier ascend cefr' },
];

export function normalizeQuery(q: string): string {
  return q.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/** Pencarian universal: Inggris & Indonesia, toleran UK/US (colour → color) dan bentuk kata (went → go). */
export function search(query: string, limit = 20): SearchHit[] {
  const q = normalizeQuery(query);
  if (!q) return [];
  const qUs = toUs(q);
  const qLemma = lemmatize(q);
  const hits: SearchHit[] = [];
  const score = (hay: string, exactBoost = 0): number => {
    const h = hay.toLowerCase();
    if (h === q || h === qUs || h === qLemma) return 100 + exactBoost;
    if (h.startsWith(q) || h.startsWith(qUs)) return 70 + exactBoost;
    if (h.includes(q)) return 40 + exactBoost;
    return 0;
  };
  for (const v of VOCAB) {
    const forms = Object.values(v.forms ?? {}).join(' ');
    const s = Math.max(score(v.word, 5), v.spelling ? score(v.spelling.uk, 5) : 0, forms.split(' ').some((f) => f === q) ? 90 : 0, score(v.meaningId) * 0.9, v.meaningId.split(/[,;]\s*/).some((m) => m === q) ? 95 : 0);
    if (s > 0) hits.push({ id: v.id, kind: 'vocab', title: v.word, subtitle: `${v.meaningId} · ${v.cefr}`, score: s });
  }
  for (const g of GRAMMAR) {
    const s = Math.max(score(g.title), score(g.titleId) * 0.9, g.signalWords?.some((w) => w === q) ? 50 : 0);
    if (s > 0) hits.push({ id: g.id, kind: 'grammar', title: g.title, subtitle: `${g.titleId} · ${g.cefr}`, score: s });
  }
  for (const w of WORD_PARTS) {
    const bare = w.form.replace(/-/g, '');
    const s = Math.max(score(bare, 3), score(w.form, 3), score(w.meaningId) * 0.8);
    if (s > 0) hits.push({ id: w.id, kind: 'wordpart', title: w.form, subtitle: `${w.meaningId} · ${w.kind}`, score: s });
  }
  for (const so of SOUNDS) {
    const s = Math.max(score(so.ipa, 3), score(`/${so.ipa}/`, 3), score(so.nameId) * 0.8);
    if (s > 0) hits.push({ id: so.id, kind: 'sound', title: `/${so.ipa}/`, subtitle: so.nameId, score: s });
  }
  for (const f of FEATURES) {
    const s = Math.max(score(f.title), f.words.split(' ').some((w) => w.startsWith(q)) ? 45 : 0);
    if (s > 0) hits.push({ id: 'feat_' + f.route, kind: 'feature', title: f.title, subtitle: f.subtitle, score: s, route: f.route });
  }
  return hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title)).slice(0, limit);
}
