import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Building2, ChevronRight, Keyboard, Lock, Shuffle, Swords, Timer, Zap, Castle, Repeat, Check } from 'lucide-react';
import { Page } from '../components/layout/Shell';
import { AudioButton, Panel, PanelTitle, Seg, CloseButton } from '../components/ui/common';
import { ViewportPortal } from '../components/ui/ViewportPortal';
import { useGame } from '../state/GameContext';
import { navigate } from '../state/router';
import { GRAMMAR, VOCAB, labelOf } from '../data/content';
import { displayWord, acceptedSpellings, stripMarks } from '../engine/exercise';
import { gradeSpelling } from '../engine/spelling/grade';
import { irregularVerbList } from '../engine/morphology/englishInflection';
import { bumpQuest, recordAnswer } from '../engine/actions';
import { pick, sample, shuffle } from '../utils/random';
import { speak } from '../utils/audio';
import { buildFloor, isFloorUnlocked, nextOpenFloor, TOWER_FLOORS } from '../engine/tower/tower';
import { Session } from '../components/learning/Session';
import { buildSteps } from '../engine/steps';
import { useLearning } from '../state/useLearning';
import { DUNGEON_ENABLED } from '../data/featureFlags';

export const ARCADE_MODES = [
  { id: 'spelling_rush', title: 'Spelling Speed Rush', desc: 'Dengar kata, ketik ejaannya secepat mungkin.', secs: 60, icon: Keyboard },
  { id: 'word_guess', title: 'Word Guess', desc: 'Arti → kata, kata → arti. Tebak sebanyak mungkin.', secs: 60, icon: Zap },
  { id: 'sudden_death', title: 'Sudden Death Streak', desc: 'Satu salah, permainan selesai. Seberapa panjang streak-mu?', secs: 0, icon: Swords },
  { id: 'verb_rush', title: 'Verb Forms Rush', desc: 'V1 → V2/V3 dalam 60 detik.', secs: 60, icon: Repeat },
  { id: 'sentence_order', title: 'Sentence Order Rush', desc: 'Susun kata menjadi kalimat yang benar.', secs: 90, icon: Shuffle },
] as const;
type ModeId = (typeof ARCADE_MODES)[number]['id'];

export function WorldView({ sub }: { sub?: string }) {
  const tab = sub === 'tower' ? 'tower' : sub === 'dungeon' ? 'dungeon' : 'arcade';
  return (
    <Page>
      <Panel stitched><PanelTitle icon={<Zap size={20} />} title="World · Arena Game" subtitle="Uji ejaan, pendengaran, dan refleks grammar-mu dengan tantangan rekor." /></Panel>
      <Seg value={tab} onChange={(v) => navigate(`world/${v}`, true)} options={[{ value: 'arcade', label: <><Zap size={14} /> Arcade</> }, { value: 'dungeon', label: <><Castle size={14} /> Dungeon</> }, { value: 'tower', label: <><Building2 size={14} /> Tower</> }]} />
      {tab === 'arcade' && <ArcadeList />}
      {tab === 'tower' && <TowerView />}
      {tab === 'dungeon' && (
        <Panel stitched>
          <div className="crumb">Dungeon · {DUNGEON_ENABLED ? 'aktif' : 'segera'}</div>
          <div className="serif mt-2 text-[20px]">Spelling Hall, Grammar Temple, Sentence Fusion…</div>
          <div className="text-ink-2 mt-1 text-[13px]">Dungeon dibuka di fase berikutnya. Sementara itu, naiki Tower dan pecahkan rekor Arcade.</div>
        </Panel>
      )}
    </Page>
  );
}

function ArcadeList() {
  const { save } = useGame();
  const [play, setPlay] = useState<ModeId | null>(null);
  const floor = nextOpenFloor(save.towerCleared);
  return (
    <>
      <Panel stitched>
        <div className="crumb" style={{ color: 'var(--brass)' }}>Tantangan kilat · kecepatan & akurasi</div>
        <div className="serif mt-1 text-[22px]">Arena Arcade</div>
        <div className="text-ink-2 text-[13px]">Selesaikan tantangan dalam batas waktu dan raih rekor terbaikmu. EXP arcade lebih kecil (0,35×) dan dibatasi per hari.</div>
      </Panel>
      <Panel stitched>
        <div className="flex items-center gap-2"><span className="chip" style={{ color: 'var(--oxblood-accent)' }}>MODE UNGGULAN</span><span className="chip">{save.towerCleared.length} / {TOWER_FLOORS}</span></div>
        <div className="mt-2 flex items-center gap-3">
          <span className="ib" style={{ width: 52, height: 52, color: 'var(--oxblood-accent)' }}><Building2 size={22} /></span>
          <div><div className="mono text-ink-2 text-[11px]">Menara {floor <= 16 ? 1 : 2} · Lantai {String(floor).padStart(3, '0')}</div><div className="serif text-[20px]">Menara Bahasa</div><div className="text-gold text-[12.5px]">{buildFloor(floor).title}</div></div>
        </div>
        <button type="button" className="btn btn-ghost mt-3 w-full" onClick={() => navigate('world/tower')}>Daki Menara Sekarang <ChevronRight size={16} /></button>
      </Panel>
      {ARCADE_MODES.map((m) => {
        const rec = save.arcade[m.id];
        const Icon = m.icon;
        return (
          <Panel key={m.id}>
            <div className="flex items-center gap-3">
              <span className="ib" style={{ width: 44, height: 44, color: 'var(--oxblood-accent)' }}><Icon size={20} /></span>
              <div className="min-w-0 flex-1"><div className="serif text-[18px]">{m.title}</div><div className="text-ink-2 text-[12.5px]">{m.desc}</div></div>
              <span className="mono text-ink-2 text-[11px]">{m.secs ? `${m.secs} dtk` : '∞'}</span>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span className="mono text-ink-2 flex-1 text-[11px]">REKOR {rec?.best ?? 0} · {rec?.plays ?? 0}× MAIN</span>
              <button type="button" className="btn btn-sm" onClick={() => setPlay(m.id)}>Main</button>
            </div>
          </Panel>
        );
      })}
      {play && <ArcadeGame mode={play} onClose={() => setPlay(null)} />}
    </>
  );
}

// ───────────────────────── Arcade engine ─────────────────────────

interface Round { key: string; render: (answer: (ok: boolean, itemId?: string) => void) => ReactNode }

function ArcadeGame({ mode, onClose }: { mode: ModeId; onClose: () => void }) {
  const def = ARCADE_MODES.find((m) => m.id === mode)!;
  const { save, update, award, toast, fx } = useGame();
  const accent = save.settings.accent;
  const [state, setState] = useState<'ready' | 'play' | 'over'>('ready');
  const [score, setScore] = useState(0);
  const [miss, setMiss] = useState(0);
  const [left, setLeft] = useState<number>(def.secs);
  const [round, setRound] = useState<Round | null>(null);
  const [flash, setFlash] = useState<'ok' | 'bad' | null>(null);
  const [gained, setGained] = useState(0);
  const prevBest = save.arcade[mode]?.best ?? 0;
  const scoreRef = useRef(0);

  const makeRound = useMemo(() => roundFactory(mode, accent), [mode, accent]);

  useEffect(() => {
    if (state !== 'play' || !def.secs) return;
    const iv = setInterval(() => setLeft((l) => {
      if (l <= 1) { clearInterval(iv); end(); return 0; }
      return l - 1;
    }), 1000);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const start = () => { setScore(0); scoreRef.current = 0; setMiss(0); setLeft(def.secs); setRound(makeRound()); setState('play'); };

  const end = () => {
    setState('over');
    const final = scoreRef.current;
    update((s) => bumpQuest({ ...s, arcade: { ...s.arcade, [mode]: { mode, best: Math.max(s.arcade[mode]?.best ?? 0, final), lastAt: Date.now(), plays: (s.arcade[mode]?.plays ?? 0) + 1 } }, stats: { ...s.stats, studyStats: { ...s.stats.studyStats, arcade: s.stats.studyStats.arcade + 1 } } }, 'arcade_run'));
    const g = final > 0 ? award('arcade_run', `${mode}:${Date.now()}`, final * 12) : 0;
    setGained(g);
    if (final > prevBest && final > 0) toast(`Rekor baru ${def.title}: ${final}!`, 'reward');
  };

  const answer = (ok: boolean, itemId?: string) => {
    fx(ok ? 'correct' : 'wrong', ok ? 'success' : 'error');
    setFlash(ok ? 'ok' : 'bad');
    setTimeout(() => setFlash(null), 250);
    if (itemId) update((s) => recordAnswer(s, itemId, ok));
    if (ok) { scoreRef.current += 1; setScore(scoreRef.current); }
    else setMiss((m) => m + 1);
    if (!ok && mode === 'sudden_death') { end(); return; }
    setRound(makeRound());
  };

  return (
    <ViewportPortal onClose={onClose} label={def.title}>
      <div className="mx-auto flex min-h-full max-w-[560px] flex-col gap-4 p-4 pb-10">
        <div className="flex items-center gap-3">
          <div className="flex-1"><div className="crumb" style={{ color: 'var(--oxblood-accent)' }}>Arcade</div><div className="serif text-[18px]">{def.title}</div></div>
          {state === 'play' && (def.secs ? <span className="chip" style={{ fontSize: 13, color: left <= 10 ? 'var(--oxblood-accent)' : undefined }}><Timer size={13} /> {left}s</span> : null)}
          {state === 'play' && <span className="chip chip-gold" style={{ fontSize: 13 }}>{score}</span>}
          <CloseButton onClick={onClose} />
        </div>
        {state === 'ready' && (
          <Panel stitched className="text-center">
            <div className="serif text-[22px]">{def.title}</div>
            <div className="text-ink-2 mt-2 text-[14px]">{def.desc}</div>
            <div className="mono text-ink-2 mt-2 text-[12px]">Rekor: {prevBest}</div>
            <button type="button" className="btn mt-4 w-full" onClick={start} autoFocus>Mulai</button>
          </Panel>
        )}
        {state === 'play' && round && (
          <div key={round.key} style={{ outline: flash ? `2px solid ${flash === 'ok' ? 'var(--color-state-success)' : 'var(--color-state-danger)'}` : 'none', borderRadius: 20 }}>
            {round.render(answer)}
          </div>
        )}
        {state === 'play' && !def.secs && <div className="text-ink-3 text-center text-[12px]">Salah satu kali = selesai.</div>}
        {state === 'play' && def.secs > 0 && <button type="button" className="btn btn-ghost" onClick={end}>Akhiri</button>}
        {state === 'over' && (
          <Panel stitched className="text-center">
            <div className="crumb">Selesai</div>
            <div className="serif mt-2 text-[44px]">{score}</div>
            <div className="text-ink-2 text-[13px]">{miss} salah · rekor sebelumnya {prevBest}</div>
            {score > prevBest && score > 0 && <div className="serif text-gold mt-1">Rekor baru!</div>}
            <div className="mono text-gold mt-2">+{gained} EXP</div>
            <div className="mt-4 flex gap-2"><button type="button" className="btn btn-ghost flex-1" onClick={onClose}>Keluar</button><button type="button" className="btn flex-1" onClick={start}>Main lagi</button></div>
          </Panel>
        )}
      </div>
    </ViewportPortal>
  );
}

let roundSeq = 0;
function roundFactory(mode: ModeId, accent: 'us' | 'uk'): () => Round {
  const singles = VOCAB.filter((v) => !v.word.includes(' ') && v.pos !== 'phrasal_verb');
  const verbs = irregularVerbList().filter((v) => !v.v2.includes('/') && v.v1 !== 'be');
  const sentences = [...GRAMMAR.flatMap((g) => g.examples), ...VOCAB.flatMap((v) => v.examples)].map((e) => stripMarks(e.en)).filter((s) => { const n = s.split(' ').length; return n >= 4 && n <= 8; });
  return () => {
    const key = `r${++roundSeq}`;
    if (mode === 'spelling_rush') {
      const v = pick(singles);
      return { key, render: (ans) => <SpellRound word={displayWord(v, accent)} accepted={acceptedSpellings(v)} hint={v.meaningId} onAnswer={(ok) => ans(ok, v.id)} /> };
    }
    if (mode === 'word_guess' || mode === 'sudden_death') {
      const v = pick(VOCAB);
      const reverse = Math.random() < 0.5;
      const others = sample(VOCAB.filter((x) => x.id !== v.id && x.meaningId !== v.meaningId), 3);
      const correct = reverse ? displayWord(v, accent) : v.meaningId;
      const opts = shuffle([correct, ...others.map((o) => (reverse ? displayWord(o, accent) : o.meaningId))]);
      return { key, render: (ans) => <ChoiceRound prompt={reverse ? v.meaningId : displayWord(v, accent)} english={!reverse} audio={reverse ? undefined : displayWord(v, accent)} options={opts} correct={correct} onAnswer={(ok) => ans(ok, v.id)} /> };
    }
    if (mode === 'verb_rush') {
      const v = pick(verbs);
      const askV3 = Math.random() < 0.5;
      const correct = askV3 ? v.v3 : v.v2;
      const pool = verbs.filter((x) => x.v1 !== v.v1).map((x) => (askV3 ? x.v3 : x.v2));
      const decoys = [askV3 ? v.v2 : v.v3, `${v.v1}ed`, ...sample(pool, 3)].filter((d) => d !== correct);
      const opts = shuffle([correct, ...[...new Set(decoys)].slice(0, 3)]);
      return { key, render: (ans) => <ChoiceRound prompt={`${v.v1} → ${askV3 ? 'V3' : 'V2'}`} english options={opts} correct={correct} onAnswer={(ok) => ans(ok)} /> };
    }
    const s = pick(sentences);
    return { key, render: (ans) => <OrderRound sentence={s} onAnswer={(ok) => ans(ok)} /> };
  };
}

function ChoiceRound({ prompt, english, audio, options, correct, onAnswer }: { prompt: string; english?: boolean; audio?: string; options: string[]; correct: string; onAnswer: (ok: boolean) => void }) {
  return (
    <div className="flex flex-col gap-3">
      <Panel stitched className="flex items-center gap-3">
        {audio && <AudioButton text={audio} />}
        <div className={`${english ? 'serif' : 'font-bold'} text-[26px]`}>{prompt}</div>
      </Panel>
      <div className="grid grid-cols-2 gap-2">
        {options.map((o) => <button key={o} type="button" className="option justify-center text-center" onClick={() => onAnswer(o === correct)}>{o}</button>)}
      </div>
    </div>
  );
}

function SpellRound({ word, accepted, hint, onAnswer }: { word: string; accepted: string[]; hint: string; onAnswer: (ok: boolean) => void }) {
  const { save } = useGame();
  const [val, setVal] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { speak(word, save.settings.accent, save.settings.ttsRate); ref.current?.focus(); }, [word, save.settings.accent, save.settings.ttsRate]);
  return (
    <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); if (val.trim()) onAnswer(gradeSpelling(val, word, accepted).correct); }}>
      <Panel stitched className="flex items-center gap-3"><AudioButton text={word} size={56} /><div className="text-ink-2 text-[14px]">{hint}</div></Panel>
      <label className="field"><input ref={ref} value={val} onChange={(e) => setVal(e.target.value)} autoCapitalize="off" autoCorrect="off" spellCheck={false} className="mono text-center text-[20px]" aria-label="Ejaan" /></label>
      <button type="submit" className="btn">Kirim</button>
    </form>
  );
}

function OrderRound({ sentence, onAnswer }: { sentence: string; onAnswer: (ok: boolean) => void }) {
  const words = useMemo(() => sentence.split(' '), [sentence]);
  const [bank, setBank] = useState(() => { let s = shuffle(words.map((w, i) => ({ w, i }))); if (s.every((x, k) => x.i === k)) s = [...s.slice(1), s[0]]; return s; });
  const [built, setBuilt] = useState<{ w: string; i: number }[]>([]);
  const check = () => onAnswer(built.map((b) => b.w).join(' ') === sentence);
  return (
    <div className="flex flex-col gap-3">
      <Panel stitched className="min-h-[90px]">
        <div className="crumb mb-2">Susun kalimat</div>
        <div className="flex flex-wrap gap-2">
          {built.map((b, k) => <button key={b.i} type="button" className="chip" style={{ fontSize: 15, minHeight: 36, color: 'var(--text-primary)' }} onClick={() => { setBuilt(built.filter((_, j) => j !== k)); setBank([...bank, b]); }}>{b.w}</button>)}
        </div>
      </Panel>
      <div className="flex flex-wrap gap-2">
        {bank.map((b, k) => <button key={b.i} type="button" className="option !w-auto !min-h-[44px] !px-4" onClick={() => { setBank(bank.filter((_, j) => j !== k)); setBuilt([...built, b]); }}>{b.w}</button>)}
      </div>
      <button type="button" className="btn" disabled={bank.length > 0} onClick={check}><Check size={16} /> Periksa</button>
    </div>
  );
}

// ───────────────────────── Tower ─────────────────────────

function TowerView() {
  const { save, award, update, toast } = useGame();
  const { answer } = useLearning();
  const [floor, setFloor] = useState<number | null>(null);
  const next = nextOpenFloor(save.towerCleared);
  const [page, setPage] = useState(Math.floor((next - 1) / 20));
  const floors = Array.from({ length: 20 }, (_, i) => page * 20 + i + 1);
  const f = floor ? buildFloor(floor) : null;
  const steps = useMemo(() => (f ? buildSteps(f.items, save, { noSpelling: true }) : []), [floor]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <Panel stitched>
        <div className="crumb" style={{ color: 'var(--oxblood-accent)' }}>Menara Bahasa · {save.towerCleared.length}/{TOWER_FLOORS}</div>
        <div className="serif mt-1 text-[22px]">Lantai {String(next).padStart(3, '0')}</div>
        <div className="text-ink-2 text-[13px]">Menara 1 (001–016): bunyi & kata pertama. Menara 2 (017–100): kata, word parts, grammar. Setiap lantai ke-10 dijaga Penjaga. Clear lantai memperbarui penguasaan materi di Recall.</div>
        <button type="button" className="btn mt-3 w-full" onClick={() => setFloor(next)}>Masuk Lantai {next}</button>
      </Panel>
      <div className="flex items-center justify-between">
        <button type="button" className="btn btn-ghost btn-sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Turun</button>
        <span className="mono text-ink-2 text-[12px]">{floors[0]}–{floors[floors.length - 1]}</span>
        <button type="button" className="btn btn-ghost btn-sm" disabled={page >= 4} onClick={() => setPage(page + 1)}>Naik</button>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {[...floors].reverse().map((n) => {
          const cleared = save.towerCleared.includes(n);
          const unlocked = isFloorUnlocked(n, save.towerCleared);
          const guardian = n % 10 === 0;
          return (
            <button key={n} type="button" disabled={!unlocked} onClick={() => setFloor(n)} className="panel-inset flex aspect-square flex-col items-center justify-center !rounded-xl" style={{ borderColor: n === next ? 'var(--brass)' : guardian ? 'var(--oxblood-accent)' : undefined, opacity: unlocked ? 1 : 0.45 }} aria-label={`Lantai ${n}${cleared ? ', selesai' : ''}${!unlocked ? ', terkunci' : ''}`}>
              {!unlocked ? <Lock size={14} className="text-ink-3" /> : cleared ? <Check size={16} className="text-success" /> : null}
              <span className="mono text-[11px]">{n}</span>
            </button>
          );
        })}
      </div>
      {f && (
        <Session
          title={`Tower · Lantai ${f.floor}${f.guardian ? ' · Penjaga' : ''}`}
          steps={steps}
          onAnswer={(ex, m) => answer(ex, m, 'tower')}
          onClose={() => setFloor(null)}
          onFinish={(res) => {
            const right = res.filter((r) => r.correct).length;
            const need = Math.ceil(res.length * (f.guardian ? 0.75 : 0.6));
            if (right >= need) {
              const first = !save.towerCleared.includes(f.floor);
              if (first) {
                update((s) => bumpQuest({ ...s, towerCleared: [...s.towerCleared, f.floor], stats: { ...s.stats, studyStats: { ...s.stats.studyStats, tower: s.stats.studyStats.tower + 1 } } }, 'tower_clear'));
                const g = award('tower_floor', String(f.floor), f.baseExp);
                toast(`Lantai ${f.floor} clear! +${g} EXP`, 'reward');
              }
              return <div className="serif text-success mt-2">Lantai {f.floor} {first ? 'clear!' : 'sudah pernah clear.'}</div>;
            }
            return <div className="text-danger mt-2 text-[14px]">Butuh {need} benar untuk clear. Coba lagi: {f.items.map(labelOf).join(', ')}</div>;
          }}
        />
      )}
    </>
  );
}
