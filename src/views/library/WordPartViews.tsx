import { useState } from 'react';
import { Page } from '../../components/layout/Shell';
import { CefrBadge, Chip, Empty, Panel, Seg, SubHeader } from '../../components/ui/common';
import { goBack, navigate } from '../../state/router';
import { VOCAB, WORD_PARTS, WORD_PARTS_BY_ID } from '../../data/content';
import type { WordPartItem } from '../../types/content';

const KIND_LABEL: Record<WordPartItem['kind'], string> = { prefix: 'Prefiks', root: 'Akar', suffix: 'Sufiks' };
const ORIGIN_LABEL: Record<string, string> = { latin: 'Latin', greek: 'Yunani', old_english: 'Inggris Kuno', french: 'Prancis', other: 'Lainnya' };

export function WordPartList() {
  const [kind, setKind] = useState<WordPartItem['kind']>('prefix');
  const list = WORD_PARTS.filter((w) => w.kind === kind);
  return (
    <Page>
      <SubHeader crumb="Grimoire · Word Parts" onBack={() => goBack('library')} />
      <Panel stitched>
        <div className="crumb" style={{ color: 'var(--color-wordparts)' }}>Komponen pembawa makna</div>
        <div className="text-ink-2 mt-1 text-[13px]">Prefiks, akar, dan sufiks membantu menebak arti kata baru: un- + happy = tidak bahagia.</div>
      </Panel>
      <Seg value={kind} onChange={setKind} options={[{ value: 'prefix', label: 'Prefiks' }, { value: 'root', label: 'Akar' }, { value: 'suffix', label: 'Sufiks' }]} />
      <div className="grid grid-cols-2 gap-2">
        {list.map((w) => (
          <button key={w.id} type="button" className="panel flex flex-col items-start gap-1 !p-4" onClick={() => navigate(`library/wordparts/${w.id}`)}>
            <span className="serif text-[24px]" style={{ color: 'var(--color-wordparts)' }}>{w.form}</span>
            <span className="text-ink-2 text-[13px]">{w.meaningId}</span>
            <CefrBadge cefr={w.cefr} />
          </button>
        ))}
      </div>
    </Page>
  );
}

export function WordPartDetail({ id }: { id: string }) {
  const w = WORD_PARTS_BY_ID[id];
  const [tab, setTab] = useState<'bedah' | 'kata'>('bedah');
  if (!w) return <Page><SubHeader crumb="Word Parts" onBack={() => goBack('library/wordparts')} /><Empty>Tidak ditemukan.</Empty></Page>;
  const inLibrary = VOCAB.filter((v) => v.wordParts?.includes(w.id));
  const ex = w.exampleWords[0];
  return (
    <Page>
      <SubHeader crumb={`Grimoire · Word Parts · ${KIND_LABEL[w.kind]}`} onBack={() => goBack('library/wordparts')} />
      <Panel stitched className="flex items-center gap-4">
        <div className="panel-inset flex h-[96px] w-[96px] shrink-0 items-center justify-center">
          <span className="serif text-[34px]" style={{ color: 'var(--color-wordparts)' }}>{w.form}</span>
        </div>
        <div className="min-w-0">
          <div className="flex gap-2"><Chip color="var(--color-wordparts)">{KIND_LABEL[w.kind].toUpperCase()}</Chip><CefrBadge cefr={w.cefr} /></div>
          <div className="serif mt-2 text-[22px]">{w.meaningId}</div>
          {w.origin && <div className="text-ink-2 text-[13px]">{ORIGIN_LABEL[w.origin]}{w.originNoteId ? ` · ${w.originNoteId}` : ''}</div>}
          {w.variants && <div className="text-ink-2 mt-1 text-[12.5px]">Varian: {w.variants.join(', ')}</div>}
          {w.changesPos && <div className="text-ink-2 mt-1 text-[12.5px]">Mengubah {w.changesPos.from ?? '…'} → {w.changesPos.to}</div>}
        </div>
      </Panel>
      <Seg value={tab} onChange={setTab} options={[{ value: 'bedah', label: 'Bedah' }, { value: 'kata', label: `Kata (${w.exampleWords.length})` }]} />
      {tab === 'bedah' && ex && (
        <Panel>
          <div className="crumb mb-3" style={{ color: 'var(--oxblood-accent)' }}>Bedah kata</div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {ex.split.map((part, i) => {
              const isThis = part === w.form.replace(/-/g, '') || (w.variants ?? []).some((v) => v.replace(/-/g, '') === part);
              return (
                <span key={i} className="panel-inset flex min-w-[70px] flex-col items-center p-3" style={{ borderColor: isThis ? 'var(--color-wordparts)' : undefined }}>
                  <span className="serif text-[22px]" style={{ color: isThis ? 'var(--color-wordparts)' : undefined }}>{part}</span>
                  {isThis && <span className="text-ink-2 text-[11px]">{w.meaningId}</span>}
                </span>
              );
            })}
          </div>
          <div className="serif mt-3 text-center text-[18px]">{ex.word} <span className="text-ink-2 text-[14px] font-normal">= {ex.meaningId}</span></div>
        </Panel>
      )}
      {tab === 'kata' && (
        <Panel>
          <div className="crumb mb-2">Keluarga kata</div>
          {w.exampleWords.map((e) => {
            const v = inLibrary.find((x) => x.word === e.word);
            return (
              <button key={e.word} type="button" disabled={!v} onClick={() => v && navigate(`library/vocab/${v.id}`)} className="flex w-full items-center justify-between border-0 border-b border-dotted bg-transparent py-2 text-left" style={{ borderColor: 'var(--rule)' }}>
                <span className="serif text-[16px]">{e.split.map((p, i) => <span key={i} style={{ color: p === w.form.replace(/-/g, '') ? 'var(--color-wordparts)' : undefined }}>{p}</span>)}<span className="text-ink-2 text-[13px] font-normal"> · {e.meaningId}</span></span>
                {v ? <CefrBadge cefr={v.cefr} /> : <span className="mono text-ink-3 text-[10px]">belum di Library</span>}
              </button>
            );
          })}
        </Panel>
      )}
      <button type="button" className="btn w-full" onClick={() => navigate(`learn/${w.id}`)}>Pelajari & uji</button>
    </Page>
  );
}
