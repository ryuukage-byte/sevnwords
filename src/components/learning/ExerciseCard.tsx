import { useEffect, useRef, useState } from 'react';
import { Check, Lightbulb, Microscope, RotateCcw, X } from 'lucide-react';
import type { Exercise, McqExercise, SpellingExercise } from '../../engine/exercise';
import { gradeSpelling, type SpellingResult } from '../../engine/spelling/grade';
import { AudioButton, Ipa, MarkedText, Panel } from '../ui/common';
import { useGame } from '../../state/GameContext';
import { speak } from '../../utils/audio';
import { QuestionInsight } from './QuestionInsight';
import { QUESTIONS_BY_ID } from '../../data/content';
import { bumpQuest } from '../../engine/actions';

export interface AnswerMeta {
  correct: boolean;
  /** pengali performa spelling (0,8–1,25) */
  perf?: number;
}

const LETTERS = 'ABCDEFGH';

export function ExerciseCard({ ex, onDone, autoPlay = true }: { ex: Exercise; onDone: (m: AnswerMeta) => void; autoPlay?: boolean }) {
  return ex.type === 'mcq' ? <McqCard key={ex.itemId + ex.prompt + ex.mode} ex={ex} onDone={onDone} autoPlay={autoPlay} /> : <SpellingCard key={ex.itemId + ex.target} ex={ex} onDone={onDone} autoPlay={autoPlay} />;
}

function McqCard({ ex, onDone, autoPlay }: { ex: McqExercise; onDone: (m: AnswerMeta) => void; autoPlay: boolean }) {
  const { save, update, fx } = useGame();
  const [picked, setPicked] = useState<number | null>(null);
  const [insight, setInsight] = useState(false);
  const answered = picked !== null;
  const correct = picked === ex.answer;

  useEffect(() => {
    if (autoPlay && ex.audio && ex.hidePrompt) speak(ex.audio, save.settings.accent, save.settings.ttsRate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ex]);

  const choose = (i: number) => {
    if (answered) return;
    setPicked(i);
    fx(i === ex.answer ? 'correct' : 'wrong', i === ex.answer ? 'success' : 'error');
  };

  // keyboard 1-4
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      const n = Number(e.key);
      if (!answered && n >= 1 && n <= ex.options.length) choose(n - 1);
      else if (answered && e.key === 'Enter') onDone({ correct });
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  });

  const q = ex.questionId ? QUESTIONS_BY_ID[ex.questionId] : undefined;

  return (
    <div className="flex flex-col gap-3">
      <Panel stitched>
        <div className="crumb mb-2">{ex.mode} · {ex.instruction}</div>
        <div className="flex items-center gap-3">
          {ex.audio && <AudioButton text={ex.audio} size={ex.hidePrompt ? 64 : 44} />}
          {!ex.hidePrompt || answered ? (
            <div className={`${ex.promptIsEnglish ? 'serif' : 'font-bold'} min-w-0 flex-1 text-[22px] leading-snug`}>
              <MarkedText text={ex.prompt.replace(/___/g, '_____')} />
            </div>
          ) : (
            <div className="text-ink-2 flex-1 text-[14px]">Ketuk speaker untuk mendengar ulang.</div>
          )}
        </div>
      </Panel>
      <div className="flex flex-col gap-2">
        {ex.options.map((o, i) => {
          const cls = !answered ? '' : i === ex.answer ? 'right' : i === picked ? 'wrong' : '';
          return (
            <button key={i} type="button" className={`option ${cls}`} onClick={() => choose(i)} disabled={answered}>
              <span className="mono text-ink-3 text-[12px]">{LETTERS[i]}</span>
              <span className={`flex-1 ${ex.promptIsEnglish && !/[a-z]/i.test(o) ? '' : ''} text-[16px]`}>{o}</span>
              {answered && i === ex.answer && <Check size={18} className="text-success" />}
              {answered && i === picked && i !== ex.answer && <X size={18} className="text-danger" />}
            </button>
          );
        })}
      </div>
      {answered && (
        <Panel className="rise">
          <div className={`serif text-[16px] ${correct ? 'text-success' : 'text-danger'}`}>{correct ? 'Benar' : 'Belum tepat'}</div>
          {ex.explanation && <div className="text-ink-2 mt-1 text-[14px]">{ex.explanation}</div>}
          <div className="mt-3 flex flex-wrap gap-2">
            {q && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setInsight(true); update((s) => bumpQuest({ ...s, stats: { ...s.stats, bedahSoalCount: s.stats.bedahSoalCount + 1 } }, 'bedah_soal')); }}>
                <Microscope size={16} /> Bedah Soal
              </button>
            )}
            <button type="button" className="btn btn-sm ml-auto" onClick={() => onDone({ correct })} autoFocus>
              Lanjut
            </button>
          </div>
        </Panel>
      )}
      {insight && q && <QuestionInsight q={q} picked={ex.options[picked!]} onClose={() => setInsight(false)} />}
    </div>
  );
}

function SpellingCard({ ex, onDone, autoPlay }: { ex: SpellingExercise; onDone: (m: AnswerMeta) => void; autoPlay: boolean }) {
  const { save, update, fx } = useGame();
  const [value, setValue] = useState('');
  const [hints, setHints] = useState(0);
  const [result, setResult] = useState<SpellingResult | null>(null);
  const started = useRef(Date.now());
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoPlay) speak(ex.audio, save.settings.accent, save.settings.ttsRate);
    inputRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ex]);

  const submit = () => {
    if (result || !value.trim()) return;
    const r = gradeSpelling(value, ex.target, ex.accepted);
    setResult(r);
    update((s) => bumpQuest(s, 'spelling'));
    fx(r.correct ? 'correct' : 'wrong', r.correct ? 'success' : 'error');
  };

  const perf = () => {
    const secs = (Date.now() - started.current) / 1000;
    const mult = 1.2 + 0.35 * (hints === 0 ? 1 : 0) + 0.25 + 0.1 * (secs <= Math.max(8, 1.5 * ex.target.length) ? 1 : 0);
    return Math.max(0.8, Math.min(1.25, mult / 1.2));
  };

  const hintText = ex.target.slice(0, hints);

  return (
    <div className="flex flex-col gap-3">
      <Panel stitched className="text-center">
        <div className="crumb mb-3">{ex.mode} · {ex.instruction}</div>
        <div className="flex justify-center"><AudioButton text={ex.audio} size={64} /></div>
        <div className="mt-3"><Ipa ipa={ex.ipa} className="text-[16px]" /></div>
        <div className="text-ink-2 mt-1 text-[13px]">{ex.hint}</div>
        <div className="mt-2 flex justify-center gap-2">
          <AudioButton text={ex.audio} size={36} rate={0.6} label="Putar lambat" />
        </div>
      </Panel>
      <form onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <label className="field" style={{ minHeight: 58 }}>
          <span className="sr-only">Ketik ejaan</span>
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            disabled={!!result}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            placeholder={hintText ? `${hintText}…` : 'ketik kata yang kamu dengar'}
            className="mono text-center text-[22px] tracking-[0.12em]"
            aria-label="Ketik ejaan"
          />
        </label>
      </form>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="chip">{ex.target.length} huruf</span>
        {!result && hints < ex.target.length - 1 && (
          <button type="button" className="chip" onClick={() => setHints((h) => h + 1)}>
            <Lightbulb size={12} /> Petunjuk huruf
          </button>
        )}
      </div>
      {result && (
        <Panel className={result.correct ? 'rise' : 'shake'}>
          <div className={`serif text-[16px] ${result.correct ? 'text-success' : 'text-danger'}`}>
            {result.correct ? (result.variantAccepted ? 'Benar (varian ejaan UK/US diterima)' : 'Benar') : result.nearMiss ? 'Hampir! Satu huruf meleset' : 'Belum tepat'}
          </div>
          <div className="mono mt-2 text-[22px] tracking-[0.12em]" aria-label={`Ejaan benar: ${ex.target}`}>
            {result.diff.map((d, i) => (
              <span key={i} className={`letter-${d.mark}`}>{d.mark === 'missing' ? d.ch : d.ch}</span>
            ))}
          </div>
          {!result.correct && <div className="text-ink-2 mt-1 text-[13px]">Ejaan benar: <b className="mono text-ink">{ex.target}</b></div>}
          <div className="mt-3 flex gap-2">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => speak(ex.audio, save.settings.accent, save.settings.ttsRate)}><RotateCcw size={15} /> Ulang</button>
            <button type="button" className="btn btn-sm ml-auto" onClick={() => onDone({ correct: result.correct, perf: result.correct ? perf() : undefined })} autoFocus>Lanjut</button>
          </div>
        </Panel>
      )}
      {!result && (
        <div className="flex gap-2">
          <button type="button" className="btn btn-ghost flex-1" onClick={() => speak(ex.audio, save.settings.accent, save.settings.ttsRate)}><RotateCcw size={16} /> Ulang</button>
          <button type="button" className="btn flex-[2]" onClick={submit} disabled={!value.trim()}>Periksa</button>
        </div>
      )}
    </div>
  );
}
