import { BookOpenText } from 'lucide-react';
import { GRAMMAR_BY_ID, SOUNDS_BY_ID, VOCAB_BY_ID, WORD_PARTS_BY_ID } from '../../data/content';
import { POS_LABEL } from '../../types/content';
import { useGame } from '../../state/GameContext';
import { displayWord } from '../../engine/exercise';
import { AudioButton, CefrBadge, Ipa, MarkedText, Panel, Translation } from '../ui/common';

/** Kartu pengenalan materi baru sebelum diuji. */
export function StudyCard({ id, onNext }: { id: string; onNext: () => void }) {
  const { save } = useGame();
  const accent = save.settings.accent;
  const v = VOCAB_BY_ID[id];
  const g = GRAMMAR_BY_ID[id];
  const w = WORD_PARTS_BY_ID[id];
  const s = SOUNDS_BY_ID[id];

  return (
    <div className="flex flex-col gap-3">
      <Panel stitched>
        <div className="crumb mb-2 flex items-center gap-2"><BookOpenText size={13} /> Materi baru</div>
        {v && (
          <div className="text-center">
            <div className="flex items-center justify-center gap-2"><CefrBadge cefr={v.cefr} /><span className="chip">{POS_LABEL[v.pos]}</span></div>
            <div className="serif mt-2 text-[36px] leading-tight">{displayWord(v, accent)}</div>
            <Ipa ipa={accent === 'uk' ? v.ipa.uk : v.ipa.us} className="text-[16px]" />
            <div className="mt-2 flex justify-center"><AudioButton text={displayWord(v, accent)} size={52} /></div>
            <div className="serif mt-3 text-[18px]">{v.meaningId}</div>
            {v.definitionEn && <div className="text-ink-2 text-[13px]">{v.definitionEn}</div>}
            {v.examples[0] && (
              <div className="panel-inset mt-3 p-3 text-left">
                <div className="text-[15px]"><MarkedText text={v.examples[0].en} /></div>
                <Translation text={v.examples[0].id} />
              </div>
            )}
            {v.noteId && <div className="text-ink-2 mt-2 text-[13px]">{v.noteId}</div>}
          </div>
        )}
        {g && (
          <div>
            <div className="flex items-center gap-2"><CefrBadge cefr={g.cefr} /><span className="chip">{g.category}</span></div>
            <div className="serif mt-2 text-[24px]">{g.title}</div>
            <div className="text-ink-2 text-[13px]">{g.titleId}</div>
            <div className="panel-inset mono mt-3 p-3 text-[13px]" style={{ color: 'var(--color-grammar)' }}>{g.formula}</div>
            <div className="mt-3 text-[14px]">{g.explanationId}</div>
            {g.examples[0] && (
              <div className="mt-3">
                <div className="text-[15px]"><MarkedText text={g.examples[0].en} /></div>
                <Translation text={g.examples[0].id} />
              </div>
            )}
          </div>
        )}
        {w && (
          <div className="text-center">
            <div className="serif text-[40px]" style={{ color: 'var(--color-wordparts)' }}>{w.form}</div>
            <div className="serif text-[18px]">{w.meaningId}</div>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {w.exampleWords.map((e) => <span key={e.word} className="chip">{e.word} · {e.meaningId}</span>)}
            </div>
          </div>
        )}
        {s && (
          <div className="text-center">
            <div className="ipa text-[44px]" style={{ color: 'var(--color-sounds)' }}>/{s.ipa}/</div>
            <div className="serif text-[18px]">{s.nameId}</div>
            <div className="text-ink-2 mt-1 text-[14px]">{s.howToId}</div>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {s.spellings.flatMap((sp) => sp.examples).slice(0, 4).map((e) => (
                <span key={e} className="flex items-center gap-1"><AudioButton text={e} size={34} /><span className="text-[14px]">{e}</span></span>
              ))}
            </div>
            {s.indonesianTrapId && <div className="text-ink-2 mt-3 text-[13px]">Jebakan: {s.indonesianTrapId}</div>}
          </div>
        )}
      </Panel>
      <button type="button" className="btn w-full" onClick={onNext} autoFocus>Sudah paham, uji saya</button>
    </div>
  );
}
