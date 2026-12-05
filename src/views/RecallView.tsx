import { useMemo } from 'react';
import { Session } from '../components/learning/Session';
import { useGame } from '../state/GameContext';
import { useLearning } from '../state/useLearning';
import { buildRecallQueue } from '../engine/recall/queue';
import { buildSteps } from '../engine/steps';
import { RECALL_DAILY_ANSWER_LIMIT } from '../engine/reward/policy';
import { Panel } from '../components/ui/common';
import { goBack } from '../state/router';

export function RecallView() {
  const { save } = useGame();
  const { answer } = useLearning();
  // antrean dibekukan saat sesi dibuka
  const steps = useMemo(() => {
    const q = buildRecallQueue(save, Date.now(), 20);
    return buildSteps([...q.due, ...q.fresh], save);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const extra = save.recallDaily.answered >= RECALL_DAILY_ANSWER_LIMIT;

  if (steps.length === 0) {
    return (
      <Session
        title="Recall · Memori"
        steps={[]}
        onAnswer={() => 0}
        onClose={() => goBack('home')}
        intro={null}
        finishNote={() => (
          <Panel className="mt-3"><div className="text-[14px]">Tidak ada item yang jatuh tempo dan jatah materi baru hari ini sudah habis. Kembali besok, atau belajar dari Library.</div></Panel>
        )}
      />
    );
  }
  return (
    <Session
      title={extra ? 'Recall · Latihan Ekstra (tanpa EXP)' : 'Recall · Memori'}
      steps={steps}
      retryWrong
      onAnswer={(ex, meta, retry) => answer(ex, meta, 'recall', retry)}
      onClose={() => goBack('home')}
    />
  );
}
