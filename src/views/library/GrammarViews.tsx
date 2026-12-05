import { useMemo, useState } from 'react';
import { Page } from '../../components/layout/Shell';
import { AudioButton, CefrBadge, Chip, Empty, MarkedText, Panel, Seg, SubHeader, Translation } from '../../components/ui/common';
import { useGame } from '../../state/GameContext';
import { goBack, navigate } from '../../state/router';
import { GRAMMAR_BY_ID, QUESTIONS } from '../../data/content';
import { grammarOrder } from '../../engine/curriculum/grammarOrder';
import { CEFR_LABEL } from '../../types/content';
import { exerciseFromQuestion } from '../../engine/exercise';
import { ExerciseCard } from '../../components/learning/ExerciseCard';
import { recordAnswer, bumpQuest } from '../../engine/actions';
import { QUIZ_BASE } from '../../engine/reward/baseExp';
import { stripMarks } from '../../engine/exercise';
import { AddToDeck } from '../NotebookView';

export function GrammarList() {
  const { save } = useGame();
  const list = grammarOrder();
  return (
    <Page>
      <SubHeader crumb="Grimoire · Grammar" onBack={() => goBack('library')} />
      <Panel stitched>
        <div className="crumb" style={{ color: 'var(--color-grammar)' }}>Urutan belajar</div>
        <div className="text-ink-2 mt-1 text-[13px]">Diurutkan menurut prasyarat: to be → present simple → past simple → present perfect → … Setiap pola punya rumus, contoh, kesalahan umum penutur Indonesia, dan latihan.</div>
      </Panel>
      {list.map((g, i) => {
        const pct = save.mastery[g.id]?.masteryPercentage ?? 0;
        return (
          <button key={g.id} type="button" className="panel flex items-center gap-3 !py-3" onClick={() => navigate(`library/grammar/${g.id}`)}>
            <span className="mono text-ink-3 w-6 text-[12px]">{String(i + 1).padStart(2, '0')}</span>
            <div className="min-w-0 flex-1">
              <div className="serif truncate text-[16px]">{g.title}</div>
              <div className="text-ink-2 truncate text-[12.5px]">{g.titleId}</div>
            </div>
            {pct > 0 && <span className="mono text-[11px]" style={{ color: 'var(--color-state-success)' }}>{pct}%</span>}
            <CefrBadge cefr={g.cefr} />
          </button>
        );
      })}
    </Page>
  );
}

export function GrammarDetail({ id }: { id: string }) {
  const g = GRAMMAR_BY_ID[id];
  const { save, update, award } = useGame();
  const [tab, setTab] = useState<'pola' | 'contoh' | 'latihan'>('pola');
  const qs = useMemo(() => QUESTIONS.filter((q) => q.targets.includes(id)), [id]);
  const [qi, setQi] = useState(0);
  const ex = useMemo(() => (qs.length ? exerciseFromQuestion(qs[qi % qs.length]) : null), [qs, qi]);
  if (!g) return <Page><SubHeader crumb="Grammar" onBack={() => goBack('library/grammar')} /><Empty>Materi tidak ditemukan.</Empty></Page>;
  const pct = save.mastery[g.id]?.masteryPercentage ?? 0;

  return (
    <Page>
      <SubHeader crumb={`Grimoire · Grammar · ${CEFR_LABEL[g.cefr]}`} onBack={() => goBack('library/grammar')} />
      <Panel stitched>
        <div className="flex flex-wrap gap-2"><CefrBadge cefr={g.cefr} /><Chip>{g.category.toUpperCase()}</Chip>{pct > 0 && <Chip color="var(--color-state-success)">{pct}% DIKUASAI</Chip>}</div>
        <h1 className="serif mt-3 text-[26px] leading-tight">{g.title}</h1>
        <div className="text-ink-2 mt-1 text-[14px]">{g.titleId}</div>
        <div className="mt-3 text-[14px]">{g.explanationId}</div>
      </Panel>
      <Seg value={tab} onChange={setTab} options={[{ value: 'pola', label: 'Pola' }, { value: 'contoh', label: 'Contoh' }, { value: 'latihan', label: `Latihan (${qs.length})` }]} />
      {tab === 'pola' && (
        <>
          <Panel>
            <div className="crumb mb-2" style={{ color: 'var(--color-grammar)' }}>Rumus</div>
            <div className="panel-inset mono p-3 text-[14px]">{g.formula}</div>
            {g.subFormulas && (
              <div className="mt-3 grid gap-2">
                {g.subFormulas.map((sf) => (
                  <div key={sf.label} className="panel-inset p-3">
                    <div className="crumb">{sf.label}</div>
                    <div className="mono mt-1 text-[13px]">{sf.formula}</div>
                    <div className="mt-1 text-[14px]"><MarkedText text={sf.example.en} color="var(--color-grammar)" /></div>
                    <Translation text={sf.example.id} />
                  </div>
                ))}
              </div>
            )}
          </Panel>
          <Panel>
            <div className="crumb mb-2">Kapan dipakai</div>
            <ul className="m-0 flex list-none flex-col gap-1 p-0 text-[14px]">{g.whenToUse.map((w) => <li key={w}>• {w}</li>)}</ul>
            {g.signalWords && <div className="mt-3 flex flex-wrap gap-2">{g.signalWords.map((w) => <Chip key={w}>{w}</Chip>)}</div>}
          </Panel>
          {g.commonMistakesId && (
            <Panel>
              <div className="crumb mb-2" style={{ color: 'var(--oxblood-accent)' }}>Kesalahan umum penutur Indonesia</div>
              {g.commonMistakesId.map((m) => (
                <div key={m.wrong} className="mb-3 text-[14px]">
                  <div><span className="text-danger line-through">{m.wrong}</span> → <b className="text-success">{m.right}</b></div>
                  <div className="text-ink-2 text-[13px]">{m.whyId}</div>
                </div>
              ))}
            </Panel>
          )}
          {g.compareWith && (
            <Panel>
              <div className="crumb mb-2">Bandingkan</div>
              {g.compareWith.map((c) => GRAMMAR_BY_ID[c.id] && (
                <button key={c.id} type="button" className="flex w-full items-center justify-between border-0 bg-transparent py-2 text-left" onClick={() => navigate(`library/grammar/${c.id}`)}>
                  <span className="serif">{GRAMMAR_BY_ID[c.id].title}</span><span className="text-ink-2 text-[12.5px]">{c.noteId}</span>
                </button>
              ))}
            </Panel>
          )}
        </>
      )}
      {tab === 'contoh' && (
        <Panel>
          <div className="crumb mb-3">Contoh</div>
          {[...g.examples, ...(g.subFormulas?.map((s) => s.example) ?? [])].map((e) => (
            <div key={e.en} className="mb-3 flex items-start gap-2">
              <AudioButton text={stripMarks(e.en)} size={36} />
              <div><div className="serif text-[17px]"><MarkedText text={e.en} color="var(--color-grammar)" /></div><Translation text={e.id} /></div>
            </div>
          ))}
        </Panel>
      )}
      {tab === 'latihan' && (ex ? (
        <ExerciseCard
          key={qi}
          ex={ex}
          autoPlay={false}
          onDone={(m) => {
            const q = qs[qi % qs.length];
            update((s) => bumpQuest({ ...recordAnswer(s, g.id, m.correct), questionLog: { ...s.questionLog, [q.id]: { correct: m.correct, at: Date.now() } } }, 'question_answer'));
            if (m.correct) award('question_drill', q.id, QUIZ_BASE[q.cefr]);
            setQi((i) => i + 1);
          }}
        />
      ) : <Empty>Belum ada soal untuk pola ini.</Empty>)}
      <div className="flex gap-2">
        <button type="button" className="btn flex-1" onClick={() => navigate(`learn/${g.id}`)}>Pelajari & uji</button>
        <AddToDeck itemId={g.id} />
      </div>
    </Page>
  );
}
