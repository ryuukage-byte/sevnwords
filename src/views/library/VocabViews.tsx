import { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, Search } from 'lucide-react';
import { Page } from '../../components/layout/Shell';
import { AudioButton, CefrBadge, Chip, Empty, Ipa, MarkedText, Panel, Seg, SubHeader, Translation } from '../../components/ui/common';
import { useGame } from '../../state/GameContext';
import { goBack, navigate } from '../../state/router';
import { TOPICS, VOCAB, VOCAB_BY_ID, WORD_PARTS_BY_ID } from '../../data/content';
import { CEFR_LABEL, POS_LABEL, type Cefr, type VocabItem } from '../../types/content';
import { displayWord, vocabExercise } from '../../engine/exercise';
import { ExerciseCard } from '../../components/learning/ExerciseCard';
import { baseExpFor } from '../../engine/reward/baseExp';
import { recordAnswer, bumpQuest } from '../../engine/actions';
import { ingForm, pastParticiple, pastTense, pluralize, thirdPerson, comparative, superlative, isUncountable } from '../../engine/morphology/englishInflection';
import { AddToDeck } from '../NotebookView';

const STATUS_COLOR: Record<string, string> = { NEW: 'var(--text-muted)', LEARNING: 'var(--color-reading)', COMPLETED: 'var(--primary)', MASTERED: 'var(--color-state-success)', PERFECTED: 'var(--brass)' };

export function VocabList() {
  const { save } = useGame();
  const [cefr, setCefr] = useState<'all' | Cefr>('all');
  const [topic, setTopic] = useState('all');
  const [q, setQ] = useState('');
  const list = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return VOCAB.filter((v) => (cefr === 'all' || v.cefr === cefr) && (topic === 'all' || v.topics?.includes(topic)) && (!qq || v.word.toLowerCase().includes(qq) || v.meaningId.toLowerCase().includes(qq) || v.ipa.us.includes(qq)))
      .sort((a, b) => ['A1', 'A2', 'B1', 'B2'].indexOf(a.cefr) - ['A1', 'A2', 'B1', 'B2'].indexOf(b.cefr) || (a.freqRank ?? 9999) - (b.freqRank ?? 9999));
  }, [cefr, topic, q]);
  return (
    <Page>
      <SubHeader crumb="Grimoire · Vocabulary" onBack={() => goBack('library')} />
      <Panel stitched>
        <div className="crumb" style={{ color: 'var(--color-vocab)' }}>Kamus Vocabulary</div>
        <div className="text-ink-2 mt-1 text-[13px]">{VOCAB.length} kata A1–B1 dengan IPA US/UK, arti, contoh, dan word family. Level CEFR = estimasi.</div>
      </Panel>
      <Seg value={cefr} onChange={setCefr} options={[{ value: 'all', label: 'Semua' }, { value: 'A1', label: 'A1' }, { value: 'A2', label: 'A2' }, { value: 'B1', label: 'B1' }]} />
      <div className="flex gap-2">
        <label className="field flex-1"><Search size={16} /><input aria-label="Cari kata" placeholder="Cari kata / arti" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <label className="field" style={{ maxWidth: 150 }}>
          <span className="sr-only">Topik</span>
          <select value={topic} onChange={(e) => setTopic(e.target.value)} aria-label="Topik">
            <option value="all">Semua topik</option>
            {TOPICS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        </label>
      </div>
      <div className="crumb">{list.length} kata</div>
      <div className="flex flex-col gap-2">
        {list.length === 0 && <Empty>Tidak ada kata yang cocok.</Empty>}
        {list.map((v) => {
          const rec = save.mastery[v.id];
          return (
            <button key={v.id} type="button" className="panel flex items-center gap-3 !py-3" onClick={() => navigate(`library/vocab/${v.id}`)}>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2"><span className="serif text-[17px]">{displayWord(v, save.settings.accent)}</span><Ipa ipa={save.settings.accent === 'uk' ? v.ipa.uk : v.ipa.us} className="truncate text-[12.5px]" /></div>
                <div className="text-ink-2 truncate text-[13px]">{v.meaningId}</div>
              </div>
              <span className="mono text-ink-3 text-[10px]">{POS_LABEL[v.pos]}</span>
              <CefrBadge cefr={v.cefr} />
              <span title={rec?.status ?? 'NEW'} className="h-2 w-2 rounded-full" style={{ background: STATUS_COLOR[rec?.status ?? 'NEW'] }} />
            </button>
          );
        })}
      </div>
    </Page>
  );
}

type InsightStep = { key: string; label: string };

export function VocabDetail({ id }: { id: string }) {
  const v = VOCAB_BY_ID[id];
  const { save, update } = useGame();
  const [accent, setAccent] = useState(save.settings.accent);
  if (!v) return <Page><SubHeader crumb="Vocabulary" onBack={() => goBack('library/vocab')} /><Empty>Kata tidak ditemukan.</Empty></Page>;
  const bookmarked = save.bookmarks.includes(v.id);
  const word = displayWord(v, accent);
  const ipa = accent === 'uk' ? v.ipa.uk : v.ipa.us;
  const rec = save.mastery[v.id];

  return (
    <Page>
      <SubHeader
        crumb={`Grimoire · Vocabulary · ${CEFR_LABEL[v.cefr]}`}
        onBack={() => goBack('library/vocab')}
        right={
          <button type="button" className="ib" style={{ width: 40, height: 40, color: bookmarked ? 'var(--brass)' : 'var(--text-secondary)' }} aria-pressed={bookmarked} aria-label={bookmarked ? 'Hapus bookmark' : 'Bookmark'} onClick={() => update((s) => ({ ...s, bookmarks: bookmarked ? s.bookmarks.filter((b) => b !== v.id) : [...s.bookmarks, v.id] }))}>
            {bookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
          </button>
        }
      />
      <Panel stitched className="text-center">
        <div className="flex justify-center gap-2"><CefrBadge cefr={v.cefr} /><Chip>{POS_LABEL[v.pos]}</Chip>{v.topics?.map((t) => <Chip key={t}>{TOPICS.find((x) => x.id === t)?.label ?? t}</Chip>)}{rec && <Chip color={STATUS_COLOR[rec.status]}>{rec.status}</Chip>}</div>
        <Ipa ipa={ipa} className="mt-3 block text-[16px]" />
        <h1 className="serif mt-1 text-[40px] leading-tight">{word}</h1>
        {v.syllableSplit && (
          <div className="mono text-ink-2 text-[12px] tracking-[0.2em]">
            {v.syllableSplit.split('.').map((syl, i) => <span key={i} style={{ color: i === v.stress ? 'var(--text-primary)' : undefined, fontWeight: i === v.stress ? 700 : 500 }}>{i > 0 ? ' · ' : ''}{syl.toUpperCase()}</span>)}
          </div>
        )}
        <div className="mt-3 flex justify-center gap-2">
          <button type="button" className={`btn btn-sm ${accent === 'us' ? '' : 'btn-ghost'}`} onClick={() => setAccent('us')}>US <span className="ipa text-[12px]">{v.ipa.us}</span></button>
          <button type="button" className={`btn btn-sm ${accent === 'uk' ? '' : 'btn-ghost'}`} onClick={() => setAccent('uk')}>UK <span className="ipa text-[12px]">{v.ipa.uk}</span></button>
        </div>
        <div className="mt-3 flex justify-center gap-3">
          <AudioButton text={word} size={52} accent={accent} />
          <AudioButton text={word} size={52} accent={accent} rate={0.55} label="Putar lambat" />
        </div>
        <div className="serif mt-3 text-[19px]">{v.meaningId}</div>
        {v.definitionEn && <div className="text-ink-2 text-[13px]">{v.definitionEn}</div>}
        {v.spelling && <div className="text-ink-2 mt-1 text-[12.5px]">Ejaan: US <b>{v.spelling.us}</b> · UK <b>{v.spelling.uk}</b></div>}
      </Panel>
      <WordInsight v={v} />
      <div className="flex gap-2">
        <button type="button" className="btn flex-1" onClick={() => navigate(`learn/${v.id}`)}>Pelajari & uji</button>
        <AddToDeck itemId={v.id} />
      </div>
    </Page>
  );
}

function WordInsight({ v }: { v: VocabItem }) {
  const { save, update, award, toast } = useGame();
  const parts = (v.wordParts ?? []).map((w) => WORD_PARTS_BY_ID[w]).filter(Boolean);
  const origins = parts.filter((p) => p!.originNoteId);
  const family = (v.family ?? []).map((f) => VOCAB_BY_ID[f]).filter(Boolean);
  const forms = formsOf(v, save.settings.accent);
  const steps: InsightStep[] = [
    { key: '01', label: 'Kenali Kata' },
    ...(parts.length ? [{ key: '02', label: 'Bedah Kata' }] : []),
    ...(origins.length ? [{ key: '03', label: 'Asal Makna' }] : []),
    ...(family.length || forms.length ? [{ key: '04', label: 'Keluarga Kata' }] : []),
    { key: '05', label: 'Pemakaian' },
    { key: '06', label: 'Uji Pemahaman' },
  ];
  const [step, setStep] = useState(steps[0].key);
  const [quizKey, setQuizKey] = useState(0);
  const ex = useMemo(() => vocabExercise(v, v.examples.length && quizKey % 2 ? 'reverse' : 'meaning', save.settings.accent, Math.random), [v, quizKey, save.settings.accent]);

  return (
    <>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0,1fr))` }} role="tablist" aria-label="Word Insight">
        {steps.map((s) => (
          <button key={s.key} type="button" role="tab" aria-selected={step === s.key} title={s.label} onClick={() => setStep(s.key)} className={`mono rounded-xl border text-[12px] ${step === s.key ? '' : 'text-ink-3'}`} style={{ minHeight: 44, borderColor: step === s.key ? 'var(--color-border-primary)' : 'var(--color-border-subtle)', background: step === s.key ? 'var(--color-surface-elevated)' : 'var(--color-surface-inset)' }}>
            {s.key}
          </button>
        ))}
      </div>
      <Panel stitched>
        <div className="crumb mb-3" style={{ color: 'var(--oxblood-accent)' }}>{step} · {steps.find((s) => s.key === step)?.label}</div>
        {step === '01' && (
          <div className="flex flex-col gap-2 text-[14px]">
            <div><b>{v.word}</b> = {v.meaningId}</div>
            <div className="text-ink-2">Pengucapan US <span className="ipa">{v.ipa.us}</span> · UK <span className="ipa">{v.ipa.uk}</span> · {v.syllables} suku kata</div>
            {v.noteId && <div>{v.noteId}</div>}
            {v.falseFriend && (
              <div className="panel-inset p-3"><b style={{ color: 'var(--oxblood-accent)' }}>False friend:</b> jangan disamakan dengan “{v.falseFriend.idWord}”. {v.falseFriend.noteId}</div>
            )}
          </div>
        )}
        {step === '02' && (
          <div>
            <div className="flex flex-wrap gap-2">
              {parts.map((p) => (
                <button key={p!.id} type="button" className="panel-inset flex min-w-[84px] flex-col items-center p-3" onClick={() => navigate(`library/wordparts/${p!.id}`)}>
                  <span className="serif text-[20px]" style={{ color: 'var(--color-wordparts)' }}>{p!.form}</span>
                  <span className="text-ink-2 text-[12px]">{p!.meaningId}</span>
                </button>
              ))}
            </div>
            <div className="text-ink-2 mt-3 text-[13px]">Ketuk bagian kata untuk melihat kata lain yang memakainya.</div>
          </div>
        )}
        {step === '03' && origins.map((p) => <div key={p!.id} className="mb-2 text-[14px]"><b>{p!.form}</b>: {p!.originNoteId}</div>)}
        {step === '04' && (
          <div className="flex flex-col gap-2">
            {family.map((f) => (
              <button key={f!.id} type="button" className="flex items-center justify-between border-0 border-b border-dotted bg-transparent py-2 text-left" style={{ borderColor: 'var(--rule)' }} onClick={() => navigate(`library/vocab/${f!.id}`)}>
                <span className="serif text-[16px]">{f!.word}</span>
                <span className="mono text-ink-2 text-[11px] uppercase">{POS_LABEL[f!.pos]} · {f!.meaningId}</span>
              </button>
            ))}
            {forms.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-2">
                {forms.map(([k, val]) => <Chip key={k}>{k}: {val}</Chip>)}
              </div>
            )}
          </div>
        )}
        {step === '05' && (
          <div className="flex flex-col gap-3">
            {v.collocations && v.collocations.length > 0 && <div className="flex flex-wrap gap-2">{v.collocations.map((c) => <span key={c} className="chip" style={{ fontSize: 12 }}>{c}</span>)}</div>}
            {v.examples.map((e) => (
              <div key={e.en} className="flex items-start gap-2">
                <AudioButton text={e.en.replace(/\[\[|\]\]/g, '')} size={36} />
                <div><div className="text-[15px]"><MarkedText text={e.en} color="var(--color-vocab)" /></div><Translation text={e.id} /></div>
              </div>
            ))}
          </div>
        )}
        {step === '06' && (
          <ExerciseCard
            key={quizKey}
            ex={ex}
            autoPlay={false}
            onDone={(m) => {
              if (m.correct) {
                update((s) => bumpQuest(recordAnswer(s, v.id, true), 'insight'));
                const got = award('word_insight', v.id, baseExpFor(v.id));
                if (got > 0) toast(`Word Insight selesai: +${got} EXP`, 'reward');
              } else {
                update((s) => recordAnswer(s, v.id, false));
              }
              setQuizKey((k) => k + 1);
            }}
          />
        )}
      </Panel>
    </>
  );
}

export function formsOf(v: VocabItem, accent: 'us' | 'uk'): [string, string][] {
  const out: [string, string][] = [];
  const f = v.forms ?? {};
  if (v.pos === 'verb') {
    out.push(['V2', f.past ?? pastTense(v.word, accent)]);
    out.push(['V3', f.pastParticiple ?? pastParticiple(v.word, accent)]);
    out.push(['-ing', f.ing ?? ingForm(v.word, accent)]);
    out.push(['-s', f.thirdPerson ?? thirdPerson(v.word)]);
  } else if (v.pos === 'noun') {
    if (isUncountable(v.word)) out.push(['jamak', 'tak terhitung']);
    else out.push(['jamak', f.plural ?? pluralize(v.word)]);
  } else if (v.pos === 'adjective') {
    out.push(['lebih', f.comparative ?? comparative(v.word)]);
    out.push(['paling', f.superlative ?? superlative(v.word)]);
  } else if (v.pos === 'phrasal_verb' && f.past) {
    out.push(['V2', f.past]);
    if (f.pastParticiple) out.push(['V3', f.pastParticiple]);
  }
  return out;
}

