import { useMemo, useState } from 'react';
import { Gauge } from 'lucide-react';
import { ViewportPortal } from '../components/ui/ViewportPortal';
import { CloseButton, MarkedText, Panel, Seg } from '../components/ui/common';
import { useGame } from '../state/GameContext';
import { answerPlacement, estimateCefr, nextPlacementQuestion, PLACEMENT_LENGTH, PLACEMENT_LEVELS, recommendTarget, startPlacement } from '../engine/placement/placement';
import { CEFR_LABEL, CEFR_NAME, type Accent, type Cefr } from '../types/content';
import { QUESTIONS_BY_ID } from '../data/content';
import { recordAnswer } from '../engine/actions';
import { goBack, navigate } from '../state/router';
import { shuffle } from '../utils/random';
import type { SaveData } from '../types/rpg';

const LETTERS = 'ABCD';

/** Tes penempatan (juga alur onboarding pertama kali: pilih aksen → tes → hasil). */
export function PlacementView({ onboarding = false }: { onboarding?: boolean }) {
  const { save, update, award } = useGame();
  const [phase, setPhase] = useState<'intro' | 'test' | 'result'>('intro');
  const [name, setName] = useState(save.stats.name === 'Petualang' ? '' : save.stats.name);
  const [accent, setAccent] = useState<Accent>(save.settings.accent);
  const [st, setSt] = useState(startPlacement);
  const [qid, setQid] = useState<string | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const q = qid ? QUESTIONS_BY_ID[qid] : null;
  const order = useMemo(() => (q ? shuffle(q.options.map((_, i) => i)) : []), [q]);

  const close = () => {
    if (onboarding) update((s) => ({ ...s, stats: { ...s.stats, onboarded: true } }));
    if (onboarding) navigate('home', true);
    else goBack('home');
  };

  const begin = () => {
    update((s) => ({ ...s, settings: { ...s.settings, accent }, stats: { ...s.stats, name: name.trim() || s.stats.name } }));
    const first = nextPlacementQuestion(st);
    setQid(first?.id ?? null);
    setPhase('test');
  };

  const skip = () => {
    update((s) => ({ ...s, settings: { ...s.settings, accent }, stats: { ...s.stats, name: name.trim() || s.stats.name, onboarded: true } }));
    if (phase === 'intro') close();
    else next(false, true);
  };

  const next = (correct: boolean, skipped = false) => {
    if (!q) return;
    const ns = answerPlacement(st, q, skipped ? false : correct);
    setSt(ns);
    setPicked(null);
    const nq = nextPlacementQuestion(ns);
    if (!nq) finish(ns);
    else setQid(nq.id);
  };

  const [result, setResult] = useState<{ est: Cefr; target: Cefr } | null>(null);
  const finish = (ns: typeof st) => {
    const est = estimateCefr(ns);
    const target = recommendTarget(est);
    setResult({ est, target });
    setPhase('result');
    const now = Date.now();
    update((s) => {
      let n: SaveData = { ...s, stats: { ...s.stats, estimatedCefr: est, targetCefr: target, placementDone: true, onboarded: true } };
      // materi yang dijawab benar ditandai "sudah dikenal" (tidak dihitung MASTERED)
      for (const a of ns.answers.filter((x) => x.correct)) {
        for (const t of QUESTIONS_BY_ID[a.id]?.targets ?? []) {
          if (n.mastery[t]) continue;
          n = recordAnswer(n, t, true, now);
          n = { ...n, mastery: { ...n.mastery, [t]: { ...n.mastery[t], knownFromPlacement: true } } };
        }
      }
      return n;
    });
    award('placement_test', 'first', 200);
  };

  return (
    <ViewportPortal onClose={close} label="Tes penempatan">
      <div className="mx-auto flex min-h-full max-w-[560px] flex-col gap-4 p-4 pb-10">
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <div className="crumb">Tes Penempatan · CEFR</div>
            <div className="serif text-[18px]">{phase === 'test' ? `Soal ${st.answers.length + 1} dari ${PLACEMENT_LENGTH}` : phase === 'result' ? 'Hasil' : onboarding ? 'Selamat datang di sevnwords' : 'Tes Level'}</div>
          </div>
          <CloseButton onClick={close} />
        </div>

        {phase === 'intro' && (
          <>
            <Panel stitched>
              <div className="flex items-center gap-3">
                <span className="ib" style={{ width: 46, height: 46, color: 'var(--color-reading)' }}><Gauge size={22} /></span>
                <div className="text-[14px]">Belajar bahasa Inggris dari bunyi dasar sampai B1 dengan sistem RPG & Recall (SRS). Penjelasan dalam bahasa Indonesia.</div>
              </div>
            </Panel>
            <Panel>
              <label className="crumb mb-2 block" htmlFor="pname">Nama petualang</label>
              <div className="field"><input id="pname" value={name} onChange={(e) => setName(e.target.value)} placeholder="mis. Rina" maxLength={24} /></div>
              <div className="crumb mb-2 mt-4">Aksen audio & ejaan</div>
              <Seg value={accent} onChange={setAccent} options={[{ value: 'us', label: 'US (color)' }, { value: 'uk', label: 'UK (colour)' }]} />
              <div className="text-ink-3 mt-2 text-[12.5px]">Bisa diganti kapan saja di Menu. Jawaban ejaan UK maupun US tetap diterima.</div>
            </Panel>
            <Panel>
              <div className="text-[14px]">Tes singkat {PLACEMENT_LENGTH} soal (±5 menit) memperkirakan levelmu ({PLACEMENT_LEVELS.map((l) => CEFR_LABEL[l]).join(' · ')}) dan mengatur target belajar. Soal menyesuaikan tingkat kesulitan. Tidak apa-apa melewati soal yang belum kamu ketahui.</div>
            </Panel>
            <div className="flex gap-2">
              <button type="button" className="btn btn-ghost flex-1" onClick={skip}>Lewati tes</button>
              <button type="button" className="btn flex-[2]" onClick={begin}>Mulai tes</button>
            </div>
          </>
        )}

        {phase === 'test' && q && (
          <>
            <div className="bar"><span style={{ width: `${(st.answers.length / PLACEMENT_LENGTH) * 100}%`, background: 'var(--primary)' }} /></div>
            <div className="flex gap-2"><span className="chip">{q.kind === 'grammar_gap' ? 'GRAMMAR' : 'VOCABULARY'}</span><span className="chip">LEVEL SOAL: {CEFR_LABEL[q.cefr]}</span></div>
            <Panel stitched>
              <div className="crumb mb-2">{q.instructionId}</div>
              <div className="serif text-[24px] leading-snug"><MarkedText text={q.prompt.replace(/___/g, '_____')} /></div>
            </Panel>
            <div className="flex flex-col gap-2">
              {order.map((oi, i) => (
                <button key={oi} type="button" className={`option ${picked === oi ? 'picked' : ''}`} onClick={() => setPicked(oi)}>
                  <span className="mono text-ink-3 text-[12px]">{LETTERS[i]}</span>
                  <span className="serif flex-1 text-[17px]">{q.options[oi]}</span>
                </button>
              ))}
            </div>
            <Panel><div className="text-ink-2 text-[13px]">Jawaban tidak dibahas selama tes agar hasilnya objektif. Pembahasan ada di Library → Bank Soal.</div></Panel>
            <div className="flex gap-2">
              <button type="button" className="btn btn-ghost flex-1" onClick={() => next(false, true)}>Lewati</button>
              <button type="button" className="btn flex-[2]" disabled={picked === null} onClick={() => next(picked === q.answer)}>Jawab</button>
            </div>
          </>
        )}

        {phase === 'result' && result && (
          <>
            <Panel stitched className="text-center">
              <div className="crumb">Perkiraan level</div>
              <div className="serif mt-2 text-[44px]" style={{ color: 'var(--color-reading)' }}>{CEFR_LABEL[result.est]}</div>
              <div className="serif text-[16px]">{CEFR_NAME[result.est]}</div>
              <div className="text-ink-2 mt-2 text-[13px]">{st.answers.filter((a) => a.correct).length} dari {st.answers.length} benar · Level ini perkiraan, bukan sertifikat.</div>
              <div className="mono text-gold mt-2 text-[13px]">+200 EXP (sekali seumur akun)</div>
            </Panel>
            <Panel>
              <div className="crumb mb-2">Per level</div>
              {PLACEMENT_LEVELS.map((l) => {
                const at = st.answers.filter((a) => a.cefr === l);
                return <div key={l} className="flex justify-between py-1 text-[14px]"><span>{CEFR_LABEL[l]} · {CEFR_NAME[l]}</span><span className="mono">{at.filter((a) => a.correct).length}/{at.length}</span></div>;
              })}
            </Panel>
            <Panel accent>
              <div className="text-[14px]">Target belajar diatur ke <b>{CEFR_LABEL[result.target]}</b>. Misi harian akan memberi materi sampai level itu, mulai dari yang belum kamu kuasai. Materi yang kamu jawab benar ditandai "sudah dikenal" dan akan dicek lagi di Recall.</div>
            </Panel>
            <button type="button" className="btn w-full" onClick={close}>Mulai belajar</button>
          </>
        )}
      </div>
    </ViewportPortal>
  );
}
