import { useMemo, useState } from 'react';
import { Microscope, Play } from 'lucide-react';
import { Page } from '../../components/layout/Shell';
import { CefrBadge, Empty, Panel, PanelTitle, Seg, SubHeader } from '../../components/ui/common';
import { useGame } from '../../state/GameContext';
import { goBack } from '../../state/router';
import { QUESTIONS } from '../../data/content';
import type { Cefr, QuestionItem } from '../../types/content';
import { exerciseFromQuestion } from '../../engine/exercise';
import { Session } from '../../components/learning/Session';
import { QuestionInsight } from '../../components/learning/QuestionInsight';
import { bumpQuest, recordAnswer } from '../../engine/actions';
import { QUIZ_BASE } from '../../engine/reward/baseExp';
import { shuffle } from '../../utils/random';

export function QuestionBank() {
  const { save, update, award } = useGame();
  const [lvl, setLvl] = useState<'all' | Cefr>('all');
  const [filter, setFilter] = useState<'all' | 'wrong' | 'new'>('all');
  const [drill, setDrill] = useState<QuestionItem[] | null>(null);
  const [insight, setInsight] = useState<QuestionItem | null>(null);
  const list = useMemo(() => QUESTIONS.filter((q) => (lvl === 'all' || q.cefr === lvl) && (filter === 'all' || (filter === 'wrong' ? save.questionLog[q.id]?.correct === false : !save.questionLog[q.id]))), [lvl, filter, save.questionLog]);
  const wrongCount = QUESTIONS.filter((q) => save.questionLog[q.id]?.correct === false).length;

  const startDrill = (pool: QuestionItem[]) => setDrill(shuffle(pool).slice(0, 10));

  return (
    <Page>
      <SubHeader crumb="Bank Soal · Simulasi & Bedah Soal" onBack={() => goBack('library')} />
      <Panel stitched>
        <PanelTitle icon={<Microscope size={20} />} title="Bedah Soal" subtitle="Pelajari kenapa jawaban benar, dan kenapa pilihan lain salah. Semua soal orisinal." />
      </Panel>
      <Seg value={lvl} onChange={setLvl} options={[{ value: 'all', label: 'Semua' }, { value: 'A1', label: 'A1' }, { value: 'A2', label: 'A2' }, { value: 'B1', label: 'B1' }]} />
      <Seg value={filter} onChange={setFilter} options={[{ value: 'all', label: `Semua (${QUESTIONS.length})` }, { value: 'wrong', label: `Salah (${wrongCount})` }, { value: 'new', label: 'Belum' }]} />
      <button type="button" className="btn w-full" disabled={list.length === 0} onClick={() => startDrill(list)}><Play size={16} /> Drill 10 soal dari daftar ini</button>
      {list.length === 0 && <Empty>Tidak ada soal untuk filter ini.</Empty>}
      {list.map((q, i) => {
        const log = save.questionLog[q.id];
        return (
          <Panel key={q.id} className="!py-3">
            <div className="flex items-center justify-between gap-2">
              <div className="crumb truncate">Soal {i + 1} · {q.instructionId}</div>
              <div className="flex items-center gap-2">
                {log && <span className="mono rounded-md px-2 py-[2px] text-[10px]" style={{ color: log.correct ? 'var(--color-state-success)' : 'var(--oxblood-accent)', border: '1px solid currentColor' }}>{log.correct ? 'BENAR' : 'SALAH'}</span>}
                <CefrBadge cefr={q.cefr} />
              </div>
            </div>
            <div className="serif mt-1 text-[17px]">{q.prompt}</div>
            <div className="mt-2 flex gap-2">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => startDrill([q])}>Kerjakan</button>
              {log && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setInsight(q); update((s) => bumpQuest({ ...s, stats: { ...s.stats, bedahSoalCount: s.stats.bedahSoalCount + 1 } }, 'bedah_soal')); }}><Microscope size={14} /> Bedah</button>}
            </div>
          </Panel>
        );
      })}
      {drill && (
        <Session
          title="Bank Soal · Drill"
          steps={drill.map((q) => ({ kind: 'ex' as const, ex: exerciseFromQuestion(q) }))}
          onAnswer={(ex, meta) => {
            const q = QUESTIONS.find((x) => ex.type === 'mcq' && x.id === ex.questionId)!;
            update((s) => {
              let n = { ...s, questionLog: { ...s.questionLog, [q.id]: { correct: meta.correct, at: Date.now() } } };
              for (const t of q.targets) n = recordAnswer(n, t, meta.correct);
              return bumpQuest(n, 'question_answer');
            });
            return meta.correct ? award('question_drill', q.id, QUIZ_BASE[q.cefr]) : 0;
          }}
          onClose={() => setDrill(null)}
        />
      )}
      {insight && <QuestionInsight q={insight} picked={undefined} onClose={() => setInsight(null)} />}
    </Page>
  );
}
