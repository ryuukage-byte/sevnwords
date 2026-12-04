import { SOUNDS, VOCAB, WORD_PARTS, categoryOf, cefrOf } from '../../data/content';
import { ALLOW_UNREVIEWED_IN_CORE } from '../../data/featureFlags';
import type { Cefr, ReviewStatus } from '../../types/content';
import { CEFR_ORDER } from '../../types/content';
import type { MasteryCategory, SaveData } from '../../types/rpg';
import { grammarOrder } from './grammarOrder';
import { isMastered } from '../recall/srs';

const inCore = (status: ReviewStatus) => status === 'reviewed' || (ALLOW_UNREVIEWED_IN_CORE && status === 'machine');

/**
 * Urutan kurikulum global: Sounds → per level: word parts (sebelum kata yang memakainya) →
 * kosakata (frekuensi) → grammar (prasyarat).
 */
export function curriculumOrder(): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const push = (id: string) => { if (!seen.has(id)) { seen.add(id); out.push(id); } };
  SOUNDS.filter((s) => inCore(s.reviewStatus)).forEach((s) => push(s.id));
  const gOrder = grammarOrder();
  for (const level of CEFR_ORDER) {
    const vocab = VOCAB.filter((v) => v.cefr === level && inCore(v.reviewStatus))
      .sort((a, b) => (a.freqRank ?? 9999) - (b.freqRank ?? 9999));
    const grammar = gOrder.filter((g) => g.cefr === level && inCore(g.reviewStatus));
    // selang-seling: 4 kata lalu 1 grammar, word part disisipkan tepat sebelum kata pertama yang memakainya
    let gi = 0;
    vocab.forEach((v, i) => {
      for (const wp of v.wordParts ?? []) {
        const part = WORD_PARTS.find((w) => w.id === wp);
        if (part && inCore(part.reviewStatus)) push(part.id);
      }
      push(v.id);
      if ((i + 1) % 4 === 0 && gi < grammar.length) push(grammar[gi++].id);
    });
    while (gi < grammar.length) push(grammar[gi++].id);
    WORD_PARTS.filter((w) => w.cefr === level && inCore(w.reviewStatus)).forEach((w) => push(w.id));
  }
  return out;
}

export function cefrRank(c: Cefr): number {
  return CEFR_ORDER.indexOf(c);
}

/** Materi baru berikutnya (belum pernah dipelajari) sampai target CEFR. */
export function nextNewItems(save: SaveData, count: number, maxCefr: Cefr = save.stats.targetCefr): string[] {
  const limit = cefrRank(maxCefr);
  const out: string[] = [];
  for (const id of curriculumOrder()) {
    const c = cefrOf(id);
    if (c && cefrRank(c) > limit) continue;
    const rec = save.mastery[id];
    if (rec && rec.correct + rec.wrong > 0) continue;
    out.push(id);
    if (out.length >= count) break;
  }
  return out;
}

export interface LevelProgress {
  cefr: Cefr;
  byCat: Partial<Record<MasteryCategory, { total: number; mastered: number; pct: number }>>;
  total: number;
  mastered: number;
  pct: number;
}

export function itemsAt(cefr: Cefr): { id: string; cat: MasteryCategory }[] {
  const out: { id: string; cat: MasteryCategory }[] = [];
  for (const id of curriculumOrder()) {
    if (cefrOf(id) === cefr) out.push({ id, cat: categoryOf(id)! });
  }
  return out;
}

export function levelProgress(save: SaveData, cefr: Cefr): LevelProgress {
  const items = itemsAt(cefr);
  const byCat: LevelProgress['byCat'] = {};
  let mastered = 0;
  for (const { id, cat } of items) {
    const e = (byCat[cat] ??= { total: 0, mastered: 0, pct: 0 });
    e.total += 1;
    if (isMastered(save.mastery[id])) { e.mastered += 1; mastered += 1; }
  }
  for (const e of Object.values(byCat)) e!.pct = e!.total ? Math.round((e!.mastered / e!.total) * 100) : 0;
  return { cefr, byCat, total: items.length, mastered, pct: items.length ? Math.round((mastered / items.length) * 100) : 0 };
}

/** Gerbang Ascend: kategori wajib masing-masing ≥ 75% dan rata-rata ≥ 75%. A1 memasukkan Sounds (Pre-A1). */
export function gateStatus(save: SaveData, cefr: Cefr): { pass: boolean; parts: { label: string; pct: number }[]; avg: number } {
  const lp = levelProgress(save, cefr);
  const parts: { label: string; pct: number }[] = [];
  if (lp.byCat.vocab) parts.push({ label: `Vocabulary ${cefr}`, pct: lp.byCat.vocab.pct });
  if (lp.byCat.grammar) parts.push({ label: `Grammar ${cefr}`, pct: lp.byCat.grammar.pct });
  if (cefr === 'A1') {
    const s = levelProgress(save, 'PRE_A1').byCat.sounds;
    if (s) parts.push({ label: 'Sounds', pct: s.pct });
  } else if (lp.byCat.wordparts) {
    parts.push({ label: `Word Parts ${cefr}`, pct: lp.byCat.wordparts.pct });
  }
  const avg = parts.length ? Math.round(parts.reduce((a, b) => a + b.pct, 0) / parts.length) : 0;
  return { pass: parts.length > 0 && parts.every((p) => p.pct >= 75) && avg >= 75, parts, avg };
}

/** Beban menit belajar baru (ECONOMY.md §5) */
export function minutesForNew(id: string): number {
  const cat = categoryOf(id);
  const c = cefrOf(id) ?? 'A1';
  if (cat === 'vocab') return cefrRank(c) <= 2 ? 1 : cefrRank(c) <= 4 ? 1.5 : 2;
  if (cat === 'grammar') return 6 * ({ PRE_A1: 1, A1: 1, A2: 1.2, B1: 1.4, B2: 1.6, C1: 1.8, C2: 2 } as const)[c];
  if (cat === 'wordparts') return 2;
  return 4;
}
