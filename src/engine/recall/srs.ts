import type { MasteryCategory, MasteryRecord, MasteryStatus } from '../../types/rpg';
import { DAY_MS } from '../../utils/date';

/** Interval SRS (hari) per tahap 1..6 */
export const SRS_INTERVALS_DAYS = [1, 2, 4, 7, 14, 30];
export const MAX_STAGE = SRS_INTERVALS_DAYS.length;
const PCT_BY_STAGE = [0, 20, 40, 60, 75, 90, 100];
/** Jeda sebelum item yang salah muncul lagi */
export const RELEARN_MS = 10 * 60 * 1000;

export function statusForStage(stage: number, attempts: number): MasteryStatus {
  if (attempts === 0) return 'NEW';
  if (stage >= 6) return 'PERFECTED';
  if (stage >= 4) return 'MASTERED';
  if (stage >= 2) return 'COMPLETED';
  return 'LEARNING';
}

export function newRecord(id: string, category: MasteryCategory, now: number): MasteryRecord {
  return { id, category, streak: 0, correct: 0, wrong: 0, stage: 0, dueAt: now, lastSeenAt: 0, masteryPercentage: 0, status: 'NEW' };
}

/** Terapkan satu jawaban yang DINILAI SISTEM ke catatan mastery. */
export function applyAnswer(rec: MasteryRecord, correct: boolean, now: number): MasteryRecord {
  const r = { ...rec };
  r.lastSeenAt = now;
  if (correct) {
    r.correct += 1;
    r.streak += 1;
    // hanya naik tahap bila sudah jatuh tempo (latihan berulang di hari yang sama tidak mempercepat)
    if (rec.stage === 0 || now >= rec.dueAt) {
      r.stage = Math.min(MAX_STAGE, rec.stage + 1);
      r.dueAt = now + SRS_INTERVALS_DAYS[r.stage - 1] * DAY_MS;
    }
  } else {
    r.wrong += 1;
    r.streak = 0;
    r.stage = Math.max(rec.stage > 0 ? 1 : 0, rec.stage - 2);
    r.dueAt = now + RELEARN_MS;
  }
  r.knownFromPlacement = rec.knownFromPlacement && correct ? rec.knownFromPlacement : undefined;
  r.masteryPercentage = PCT_BY_STAGE[r.stage];
  r.status = statusForStage(r.stage, r.correct + r.wrong);
  return r;
}

export function isMastered(rec: MasteryRecord | undefined): boolean {
  if (!rec || rec.knownFromPlacement) return false;
  return rec.masteryPercentage >= 70 || rec.status === 'MASTERED' || rec.status === 'PERFECTED';
}

export function isDue(rec: MasteryRecord | undefined, now: number): boolean {
  return !!rec && rec.correct + rec.wrong > 0 && rec.dueAt <= now;
}
