import { useCallback } from 'react';
import { useGame } from './GameContext';
import { bumpQuest, recordAnswer, rollover } from '../engine/actions';
import { baseExpFor } from '../engine/reward/baseExp';
import { RECALL_DAILY_ANSWER_LIMIT } from '../engine/reward/policy';
import type { AnswerMeta } from '../components/learning/ExerciseCard';
import type { Exercise } from '../engine/exercise';

export type AnswerSource = 'recall' | 'learn' | 'tower' | 'deck' | 'drill';

/**
 * Satu jalur untuk jawaban latihan yang dinilai sistem:
 * catat mastery → beri EXP via `award` → perbarui misi.
 */
export function useLearning() {
  const { save, update, award } = useGame();

  const answer = useCallback(
    (ex: Exercise, meta: AnswerMeta, source: AnswerSource, isRetry = false): number => {
      const id = ex.itemId;
      const wasNew = !save.mastery[id] || save.mastery[id].correct + save.mastery[id].wrong === 0;
      if (isRetry) return 0;
      update((s) => {
        let n = rollover(s, Date.now());
        n = recordAnswer(n, id, meta.correct);
        if (source === 'recall') {
          n = { ...n, recallDaily: { ...n.recallDaily, answered: n.recallDaily.answered + 1, newIntroduced: n.recallDaily.newIntroduced + (wasNew ? 1 : 0) } };
          n = bumpQuest(n, 'recall_answer');
        }
        if (wasNew && meta.correct) n = bumpQuest(n, 'learn_new');
        return n;
      });
      let gained = 0;
      if (!meta.correct) return 0;
      const base = baseExpFor(id);
      if (wasNew) gained += award('learn_new', id, base);
      if (source === 'recall') {
        const overLimit = save.recallDaily.answered >= RECALL_DAILY_ANSWER_LIMIT;
        if (!overLimit) gained += award('recall_answer', `${id}:${Date.now()}`, Math.round(base * 0.5), meta.perf ?? 1);
      } else if (ex.type === 'spelling') {
        gained += award('spelling_practice', id, Math.round(base * 0.5), meta.perf ?? 1);
      } else if (source === 'drill' || source === 'deck') {
        gained += award('flashcard', `${source}:${id}`, base);
      }
      return gained;
    },
    [save, update, award],
  );

  return { answer };
}
