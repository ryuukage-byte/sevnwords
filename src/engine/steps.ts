import type { Step } from '../components/learning/Session';
import type { SaveData } from '../types/rpg';
import { exerciseFor, type ExerciseOptions } from './exercise';

/** Susun langkah sesi: materi baru diperkenalkan (study) lalu diuji; materi lama langsung diuji. */
export function buildSteps(ids: string[], save: SaveData, opts: Partial<ExerciseOptions> & { study?: boolean } = {}): Step[] {
  const steps: Step[] = [];
  for (const id of ids) {
    const rec = save.mastery[id];
    const isNew = !rec || rec.correct + rec.wrong === 0;
    const ex = exerciseFor(id, rec?.stage ?? 0, { accent: save.settings.accent, ...opts });
    if (!ex) continue;
    if (isNew && opts.study !== false) steps.push({ kind: 'study', id });
    steps.push({ kind: 'ex', ex });
  }
  return steps;
}
