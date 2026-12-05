import { useMemo } from 'react';
import { Session } from '../components/learning/Session';
import { useGame } from '../state/GameContext';
import { useLearning } from '../state/useLearning';
import { buildSteps } from '../engine/steps';
import { nextNewItems } from '../engine/curriculum/curriculum';
import { goBack } from '../state/router';

export const DAILY_NEW_QUOTA = 6;

/** Sesi belajar materi baru (misi kurikulum harian atau satu materi dari Home/Library). */
export function LearnView({ itemId }: { itemId?: string }) {
  const { save } = useGame();
  const { answer } = useLearning();
  const steps = useMemo(() => {
    const ids = itemId ? [itemId] : nextNewItems(save, DAILY_NEW_QUOTA);
    // untuk satu materi yang sudah dikenal, tetap tampilkan kartu belajar dulu
    const s = buildSteps(ids, save);
    if (itemId && s[0]?.kind !== 'study') s.unshift({ kind: 'study', id: itemId });
    return s;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemId]);
  return (
    <Session
      title={itemId ? 'Belajar · Materi' : 'Misi Kurikulum Harian'}
      steps={steps}
      retryWrong
      onAnswer={(ex, meta, retry) => answer(ex, meta, 'learn', retry)}
      onClose={() => goBack('home')}
    />
  );
}
