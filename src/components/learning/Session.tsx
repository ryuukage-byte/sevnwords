import { useEffect, useState, type ReactNode, type CSSProperties } from 'react';
import { Award, BookOpenCheck } from 'lucide-react';
import type { Exercise } from '../../engine/exercise';
import { ExerciseCard, type AnswerMeta } from './ExerciseCard';
import { CloseButton, Panel } from '../ui/common';
import { ViewportPortal } from '../ui/ViewportPortal';
import { labelOf } from '../../data/content';
import { StudyCard } from './StudyCard';
import { useGame } from '../../state/GameContext';
import { CountUp } from '../fx/CountUp';
import { celebrateConfetti } from '../fx/confetti';

export type Step = { kind: 'ex'; ex: Exercise } | { kind: 'study'; id: string };

export interface SessionResult {
  itemId: string;
  correct: boolean;
}

/**
 * Bingkai sesi latihan layar penuh (Recall, Tower, misi, deck).
 * `onAnswer` mencatat ke mastery + memberi EXP lewat pintu tunggal, mengembalikan EXP yang didapat.
 * `retryWrong`: item yang salah diulang di akhir sesi (tanpa EXP tambahan).
 */
export function Session({
  title, steps, onAnswer, onClose, onFinish, retryWrong = false, intro, finishNote,
}: {
  title: string;
  steps: Step[];
  onAnswer: (ex: Exercise, meta: AnswerMeta, isRetry: boolean) => number;
  onClose: () => void;
  onFinish?: (results: SessionResult[]) => ReactNode | void;
  retryWrong?: boolean;
  intro?: ReactNode;
  finishNote?: (results: SessionResult[]) => ReactNode;
}) {
  const { fx, holdCelebrations } = useGame();
  // Upacara naik level ditunda sampai sesi ditutup agar konsentrasi tidak terputus.
  useEffect(() => holdCelebrations(), [holdCelebrations]);
  const [queue, setQueue] = useState<{ step: Step; retry: boolean }[]>(() => steps.map((step) => ({ step, retry: false })));
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<SessionResult[]>([]);
  const [exp, setExp] = useState(0);
  const [combo, setCombo] = useState(0);
  const [finished, setFinished] = useState(steps.length === 0);
  const [finishNode, setFinishNode] = useState<ReactNode>(null);

  const cur = queue[idx];
  const total = queue.length;
  // indeks hasil per langkah (langkah belajar tidak menghasilkan nilai)
  const resultIndex: (number | null)[] = [];
  {
    let r = 0;
    for (const q of queue) resultIndex.push(q.step.kind === 'ex' && !q.retry ? r++ : null);
  }

  const advance = (nextQueue: typeof queue, nextResults: SessionResult[]) => {
    if (idx + 1 >= nextQueue.length) {
      setFinished(true);
      const node = onFinish?.(nextResults);
      if (node) setFinishNode(node);
    } else {
      setIdx(idx + 1);
    }
  };

  const done = (meta: AnswerMeta) => {
    if (cur.step.kind !== 'ex') return;
    const ex = cur.step.ex;
    const gained = onAnswer(ex, meta, cur.retry);
    setExp((e) => e + gained);
    setCombo((c) => (meta.correct ? c + 1 : 0));
    const nextResults = cur.retry ? results : [...results, { itemId: ex.itemId, correct: meta.correct }];
    setResults(nextResults);
    let nextQueue = queue;
    if (!meta.correct && retryWrong && !cur.retry) {
      nextQueue = [...queue, { step: cur.step, retry: true }];
      setQueue(nextQueue);
    }
    advance(nextQueue, nextResults);
  };

  const correctCount = results.filter((r) => r.correct).length;
  const perfect = results.length >= 5 && correctCount === results.length;

  // Bunyi & perayaan kecil saat sesi selesai.
  useEffect(() => {
    if (!finished || results.length === 0) return;
    if (perfect) {
      fx('levelup', 'celebrate');
      const t = setTimeout(() => celebrateConfetti('level'), 350);
      return () => clearTimeout(t);
    }
    fx('coin', 'success');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  return (
    <ViewportPortal onClose={onClose} label={title}>
      <div className="mx-auto flex min-h-full max-w-[560px] flex-col gap-4 p-4 pb-10">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="crumb" style={{ color: 'var(--oxblood-accent)' }}>{title}</div>
            <div className="serif text-[18px]">
              {finished ? (total === 0 ? "Tidak ada antrean" : "Sesi selesai") : `${Math.min(idx + 1, total)} / ${total}`}
              {!finished && combo >= 2 && <span key={combo} className="combo-pop text-gold ml-2 text-[14px]">Kombo ×{combo}</span>}
            </div>
          </div>
          {exp > 0 && <span className="chip chip-gold">+<CountUp value={exp} duration={0.5} /> EXP</span>}
          <CloseButton onClick={onClose} />
        </div>
        <div className="flex gap-1" aria-hidden>
          {queue.map((_q, i) => {
            const ri = resultIndex[i];
            const r = ri !== null && ri < results.length ? results[ri] : null;
            const bg = i === idx && !finished ? 'var(--brass)' : r ? (r.correct ? 'var(--color-state-success)' : 'var(--color-state-danger)') : i < idx ? 'var(--primary)' : 'var(--color-surface-inset)';
            return <span key={i} className="progress-dot h-[6px] rounded-full" style={{ background: bg, border: '1px solid var(--color-border-subtle)', flexGrow: i === idx && !finished ? 2.2 : 1, flexBasis: 0 }} />;
          })}
        </div>
        {intro && idx === 0 && !finished && results.length === 0 && intro}
        {!finished && cur && (
          <>
            <div key={idx} className="rise">
              {cur.step.kind === 'ex' ? (
                <ExerciseCard ex={cur.step.ex} onDone={done} />
              ) : (
                <StudyCard id={cur.step.id} onNext={() => advance(queue, results)} />
              )}
            </div>
          </>
        )}
        {finished && results.length === 0 && (
          <Panel stitched className="rise text-center">
            <div className="flex justify-center"><span className="ib" style={{ width: 64, height: 64, color: 'var(--primary)' }}><BookOpenCheck size={28} /></span></div>
            <div className="serif mt-3 text-[21px]">Rak ini sudah rapi</div>
            <div className="text-ink-2 mt-1 text-[14px]">Belum ada materi yang perlu diulang sekarang. Kembali lagi nanti saat jadwal Recall berikutnya tiba.</div>
            {finishNote?.(results)}
            {finishNode}
            <button type="button" className="btn mt-4 w-full" onClick={onClose} autoFocus>Kembali</button>
          </Panel>
        )}
        {finished && results.length > 0 && (
          <Panel stitched className="text-center">
            <div className="relative mx-auto flex h-[88px] w-[88px] items-center justify-center">
              <span className="ink-ring" />
              <span className="wax-seal seal-stamp" style={{ width: 80, height: 80 }}><Award size={34} /></span>
            </div>
            {perfect && <div className="rise crumb mt-3" style={{ '--i': 1, color: 'var(--brass)' } as CSSProperties}>Sempurna · tanpa salah</div>}
            <div className="rise serif mt-2 text-[24px]" style={{ '--i': 2 } as CSSProperties}>{correctCount} / {results.length} benar</div>
            <div className="rise text-ink-2 text-[13px]" style={{ '--i': 3 } as CSSProperties}>Akurasi {Math.round((correctCount / results.length) * 100)}%</div>
            <div className="rise mono text-gold mt-2 text-[17px]" style={{ '--i': 4 } as CSSProperties}>+<CountUp value={exp} from={0} duration={1.1} /> EXP</div>
            <div className="rise" style={{ '--i': 5 } as CSSProperties}>
              {finishNote?.(results)}
              {finishNode}
              {results.some((r) => !r.correct) && (
                <div className="text-ink-2 mt-3 text-[13px]">
                  Perlu diulang: {results.filter((r) => !r.correct).map((r) => labelOf(r.itemId)).filter((v, i, a) => a.indexOf(v) === i).join(', ')}
                </div>
              )}
              <button type="button" className="btn mt-4 w-full" onClick={onClose} autoFocus>Selesai</button>
            </div>
          </Panel>
        )}
      </div>
    </ViewportPortal>
  );
}
