import { useMemo, useState } from 'react';
import { Page } from '../../components/layout/Shell';
import { AudioButton, Chip, Empty, Panel, Seg, SubHeader } from '../../components/ui/common';
import { useGame } from '../../state/GameContext';
import { goBack, navigate } from '../../state/router';
import { SOUNDS, SOUNDS_BY_ID, SOUND_KIND_LABEL } from '../../data/content/sounds';
import { soundExercise } from '../../engine/exercise';
import { ExerciseCard } from '../../components/learning/ExerciseCard';
import { recordAnswer } from '../../engine/actions';
import { baseExpFor } from '../../engine/reward/baseExp';

export function SoundList() {
  const { save } = useGame();
  const groups = (['short_vowel', 'long_vowel', 'diphthong', 'consonant'] as const).map((k) => ({ k, items: SOUNDS.filter((s) => s.kind === k) })).filter((g) => g.items.length);
  return (
    <Page>
      <SubHeader crumb="Grimoire · Sounds" onBack={() => goBack('library')} />
      <Panel stitched>
        <div className="crumb" style={{ color: 'var(--color-sounds)' }}>Bunyi dasar</div>
        <div className="text-ink-2 mt-1 text-[13px]">Fonem yang paling sering tertukar oleh penutur Indonesia, dengan minimal pair (ship/sheep) dan pola ejaan.</div>
      </Panel>
      {groups.map((g) => (
        <div key={g.k}>
          <div className="crumb mb-2">{SOUND_KIND_LABEL[g.k]}</div>
          <div className="grid grid-cols-3 gap-2">
            {g.items.map((s) => {
              const pct = save.mastery[s.id]?.masteryPercentage ?? 0;
              return (
                <button key={s.id} type="button" className="panel flex flex-col items-center gap-1 !p-3" onClick={() => navigate(`library/sounds/${s.id}`)}>
                  <span className="ipa text-[26px]" style={{ color: 'var(--color-sounds)' }}>/{s.ipa}/</span>
                  <span className="text-ink-2 text-center text-[11.5px] leading-tight">{s.nameId}</span>
                  {pct > 0 && <span className="mono text-[10px]" style={{ color: 'var(--color-state-success)' }}>{pct}%</span>}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </Page>
  );
}

export function SoundDetail({ id }: { id: string }) {
  const s = SOUNDS_BY_ID[id];
  const { save, update, award } = useGame();
  const [tab, setTab] = useState<'pasangan' | 'ejaan' | 'latih'>(s?.minimalPairs?.length ? 'pasangan' : 'ejaan');
  const [k, setK] = useState(0);
  const ex = useMemo(() => (s ? soundExercise(s.id, Math.random) : null), [s, k]);
  if (!s) return <Page><SubHeader crumb="Sounds" onBack={() => goBack('library/sounds')} /><Empty>Tidak ditemukan.</Empty></Page>;
  return (
    <Page>
      <SubHeader crumb={`Grimoire · Sounds · ${SOUND_KIND_LABEL[s.kind]}`} onBack={() => goBack('library/sounds')} />
      <Panel stitched className="flex items-center gap-4">
        <div className="panel-inset flex h-[96px] w-[96px] shrink-0 items-center justify-center"><span className="ipa text-[38px]" style={{ color: 'var(--color-sounds)' }}>/{s.ipa}/</span></div>
        <div>
          <Chip color="var(--color-sounds)">{SOUND_KIND_LABEL[s.kind].toUpperCase()}</Chip>
          <div className="serif mt-2 text-[20px]">{s.nameId}</div>
          <div className="text-ink-2 text-[13px]">{s.howToId}</div>
        </div>
      </Panel>
      <div className="flex gap-2">
        {s.spellings[0] && <AudioButton text={s.spellings[0].examples[0]} accent="us" size={44} label="Contoh US" />}
        {s.spellings[0] && <AudioButton text={s.spellings[0].examples[0]} accent="uk" size={44} label="Contoh UK" />}
        {s.spellings[0] && <AudioButton text={s.spellings[0].examples[0]} rate={0.5} size={44} label="Contoh lambat" />}
      </div>
      {s.indonesianTrapId && <Panel><div className="crumb mb-1" style={{ color: 'var(--oxblood-accent)' }}>Jebakan penutur Indonesia</div><div className="text-[14px]">{s.indonesianTrapId}</div></Panel>}
      <Seg value={tab} onChange={setTab} options={[...(s.minimalPairs?.length ? [{ value: 'pasangan' as const, label: 'Pasangan' }] : []), { value: 'ejaan' as const, label: 'Ejaan' }, { value: 'latih' as const, label: 'Latih' }]} />
      {tab === 'pasangan' && (
        <Panel>
          <div className="crumb mb-2" style={{ color: 'var(--color-sounds)' }}>Minimal pair</div>
          {s.minimalPairs!.map((p) => (
            <div key={p.a + p.b} className="flex items-center gap-2 border-b border-dotted py-2" style={{ borderColor: 'var(--rule)' }}>
              <AudioButton text={p.a} size={38} />
              <span className="serif flex-1 text-[16px]">{p.a} <span className="ipa text-[12px]">/{p.ipaA}/</span></span>
              <span className="serif text-[16px]">{p.b} <span className="ipa text-[12px]">/{p.ipaB}/</span></span>
              <AudioButton text={p.b} size={38} />
            </div>
          ))}
        </Panel>
      )}
      {tab === 'ejaan' && (
        <Panel>
          <div className="crumb mb-2">Ejaan umum untuk /{s.ipa}/</div>
          <div className="flex flex-col gap-2">
            {s.spellings.map((sp) => (
              <div key={sp.pattern} className="flex flex-wrap items-center gap-2">
                <Chip>{sp.pattern}</Chip>
                {sp.examples.map((e) => <span key={e} className="flex items-center gap-1"><AudioButton text={e} size={32} /><span>{e}</span></span>)}
              </div>
            ))}
          </div>
        </Panel>
      )}
      {tab === 'latih' && ex && (
        <ExerciseCard
          key={k}
          ex={ex}
          onDone={(m) => {
            update((sv) => recordAnswer(sv, s.id, m.correct));
            if (m.correct) award('minimal_pair', `${s.id}:${ex.type === 'mcq' ? ex.prompt : ''}`, baseExpFor(s.id) * 0.5);
            setK((x) => x + 1);
          }}
        />
      )}
      {save.mastery[s.id] && <div className="text-ink-3 text-center text-[12px]">Penguasaan: {save.mastery[s.id].masteryPercentage}%</div>}
    </Page>
  );
}
