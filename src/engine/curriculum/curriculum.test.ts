import { describe, expect, it } from 'vitest';
import { curriculumOrder, gateStatus, levelProgress, nextNewItems } from './curriculum';
import { defaultSave } from '../../state/defaults';
import { ALL_ITEM_IDS, GRAMMAR_BY_ID, VOCAB_BY_ID } from '../../data/content';
import { buildRecallQueue } from '../recall/queue';
import type { SaveData } from '../../types/rpg';

describe('kurikulum', () => {
  it('mencakup semua materi, Sounds dulu', () => {
    const order = curriculumOrder();
    expect(new Set(order)).toEqual(new Set(ALL_ITEM_IDS));
    expect(order[0].startsWith('s_')).toBe(true);
  });
  it('word part muncul sebelum kata yang memakainya', () => {
    const order = curriculumOrder();
    for (const v of Object.values(VOCAB_BY_ID)) for (const wp of v.wordParts ?? []) expect(order.indexOf(wp)).toBeLessThan(order.indexOf(v.id));
  });
  it('grammar mengikuti prasyarat', () => {
    const order = curriculumOrder();
    for (const g of Object.values(GRAMMAR_BY_ID)) for (const p of g.prerequisites) expect(order.indexOf(p)).toBeLessThan(order.indexOf(g.id));
  });
  it('materi baru dibatasi target CEFR', () => {
    const s = defaultSave();
    const items = nextNewItems(s, 999, 'A1');
    expect(items.every((id) => !id.startsWith('v_') || ['A1'].includes(VOCAB_BY_ID[id].cefr))).toBe(true);
  });
  it('gerbang A1 lulus bila semua materi A1 + Sounds dikuasai', () => {
    let s: SaveData = defaultSave();
    expect(gateStatus(s, 'A1').pass).toBe(false);
    const mastery = { ...s.mastery };
    for (const id of curriculumOrder()) mastery[id] = { id, category: 'vocab', streak: 4, correct: 4, wrong: 0, stage: 4, dueAt: 0, lastSeenAt: 0, masteryPercentage: 75, status: 'MASTERED' };
    s = { ...s, mastery };
    expect(gateStatus(s, 'A1').pass).toBe(true);
    expect(levelProgress(s, 'A2').pct).toBe(100);
  });
  it('antrean Recall: materi baru dibatasi jatah harian', () => {
    const q = buildRecallQueue(defaultSave(), Date.now(), 20);
    expect(q.due).toHaveLength(0);
    expect(q.fresh.length).toBe(10);
  });
});
