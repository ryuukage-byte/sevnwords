import type { SaveData } from '../../types/rpg';
import { RECALL_DAILY_NEW_LIMIT } from '../reward/policy';
import { nextNewItems } from '../curriculum/curriculum';
import { isDue } from './srs';

export interface RecallQueue {
  due: string[];
  fresh: string[];
}

/** Antrean Recall: item jatuh tempo (paling lama dulu, terlemah dulu) + materi baru sesuai jatah harian. */
export function buildRecallQueue(save: SaveData, now: number, size = 20): RecallQueue {
  const due = Object.values(save.mastery)
    .filter((r) => isDue(r, now))
    .sort((a, b) => a.stage - b.stage || a.dueAt - b.dueAt)
    .map((r) => r.id);
  const newAllowance = Math.max(0, RECALL_DAILY_NEW_LIMIT - (save.recallDaily.day ? save.recallDaily.newIntroduced : 0));
  const room = Math.max(0, size - due.length);
  const fresh = nextNewItems(save, Math.min(newAllowance, room));
  return { due: due.slice(0, size), fresh };
}

export function countDue(save: SaveData, now: number): number {
  return Object.values(save.mastery).filter((r) => isDue(r, now)).length;
}
