import { useMemo, useState } from 'react';
import { Bookmark, Layers, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { Page } from '../components/layout/Shell';
import { AudioButton, Empty, Ipa, MarkedText, Panel, PanelTitle, Seg, Translation } from '../components/ui/common';
import { ViewportDialog, ViewportPortal } from '../components/ui/ViewportPortal';
import { CloseButton } from '../components/ui/common';
import { useGame } from '../state/GameContext';
import { useLearning } from '../state/useLearning';
import { GRAMMAR_BY_ID, TOPICS, VOCAB, VOCAB_BY_ID, categoryOf, labelOf, meaningOf } from '../data/content';
import { displayWord, exerciseFor, vocabExercise } from '../engine/exercise';
import { Session, type Step } from '../components/learning/Session';
import type { Deck } from '../types/rpg';
import { navigate } from '../state/router';
import { routeForItem } from './HomeView';
import { shuffle } from '../utils/random';

const BOOKMARK_DECK = '__bookmarks';

function deckItems(deck: Deck | 'bookmarks', bookmarks: string[]): string[] {
  return deck === 'bookmarks' ? bookmarks : deck.itemIds;
}

export function NotebookView() {
  const { save, update, toast } = useGame();
  const [tab, setTab] = useState<'mine' | 'themed'>('mine');
  const [run, setRun] = useState<{ ids: string[]; mode: 'flash' | 'spelling'; name: string } | null>(null);
  const [newDeck, setNewDeck] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const vocabCount = [...new Set([...save.bookmarks, ...save.decks.flatMap((d) => d.itemIds)])].filter((id) => categoryOf(id) === 'vocab').length;
  const otherCount = [...new Set([...save.bookmarks, ...save.decks.flatMap((d) => d.itemIds)])].filter((id) => categoryOf(id) !== 'vocab').length;

  const createFromTopic = (topic: string) => {
    const t = TOPICS.find((x) => x.id === topic)!;
    const ids = VOCAB.filter((v) => v.topics?.includes(topic)).map((v) => v.id);
    const deck: Deck = { id: `deck_${Date.now()}`, name: t.label, itemIds: ids, createdAt: Date.now(), topic };
    update((s) => ({ ...s, decks: [...s.decks, deck] }));
    toast(`Deck "${t.label}" dibuat (${ids.length} kata)`);
    setTab('mine');
  };

  const openDeck = open === BOOKMARK_DECK ? 'bookmarks' : save.decks.find((d) => d.id === open);

  return (
    <Page>
      <Seg value={tab} onChange={setTab} options={[{ value: 'mine', label: `Notebook Saya (${save.decks.length + 1})` }, { value: 'themed', label: `Daftar Tematik (${TOPICS.length})` }]} />
      {tab === 'mine' && (
        <>
          <Panel stitched>
            <div className="crumb">Buku catatan mandiri & koleksi</div>
            <h1 className="serif mt-2 text-[24px] leading-tight"><span style={{ color: 'var(--brass)' }}>Ex Libris</span> · Notebook Petualang</h1>
            <div className="text-ink-2 mt-2 text-[13px]">Simpan kata dengan bookmark, buat deck kustom atau dari topik, lalu latih dengan flashcard dan spelling yang dinilai sistem.</div>
            <div className="mt-3 flex gap-2">
              <button type="button" className="btn btn-ghost btn-sm flex-1" onClick={() => setTab('themed')}>Deck dari Topik</button>
              <button type="button" className="btn btn-ghost btn-sm flex-1" onClick={() => setNewDeck(true)}><Plus size={15} /> Deck Baru</button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Stat label="Total deck" value={save.decks.length + 1} />
              <Stat label="Materi tersimpan" value={save.bookmarks.length} gold />
              <Stat label="Vocabulary" value={vocabCount} />
              <Stat label="Grammar & lainnya" value={otherCount} />
            </div>
          </Panel>
          <DeckCard name="Notebook Bookmark" badge="BOOKMARK UTAMA" count={save.bookmarks.length} onOpen={() => setOpen(BOOKMARK_DECK)}
            onFlash={() => setRun({ ids: save.bookmarks, mode: 'flash', name: 'Bookmark' })} onSpell={() => setRun({ ids: save.bookmarks, mode: 'spelling', name: 'Bookmark' })} />
          {save.decks.map((d) => (
            <DeckCard key={d.id} name={d.name} count={d.itemIds.length} onOpen={() => setOpen(d.id)}
              onFlash={() => setRun({ ids: d.itemIds, mode: 'flash', name: d.name })} onSpell={() => setRun({ ids: d.itemIds, mode: 'spelling', name: d.name })} />
          ))}
        </>
      )}
      {tab === 'themed' && (
        <>
          <Panel stitched><PanelTitle icon={<Layers size={20} />} title="Daftar Tematik" subtitle="Daftar kata per topik buatan sendiri. Ketuk untuk menyalin jadi deck." /></Panel>
          {TOPICS.map((t) => {
            const words = VOCAB.filter((v) => v.topics?.includes(t.id));
            return (
              <Panel key={t.id} className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <div className="serif text-[17px]">{t.label}</div>
                  <div className="text-ink-2 truncate text-[12.5px]">{words.slice(0, 6).map((w) => w.word).join(', ')}{words.length > 6 ? ', …' : ''}</div>
                </div>
                <span className="mono text-ink-2 text-[11px]">{words.length}</span>
                <button type="button" className="btn btn-sm" onClick={() => createFromTopic(t.id)} disabled={words.length === 0}>Buat deck</button>
              </Panel>
            );
          })}
        </>
      )}
      {newDeck && <NewDeckDialog onClose={() => setNewDeck(false)} />}
      {openDeck && <DeckDetail deck={openDeck} onClose={() => setOpen(null)} onRun={(mode) => { setRun({ ids: deckItems(openDeck, save.bookmarks), mode, name: openDeck === 'bookmarks' ? 'Bookmark' : openDeck.name }); setOpen(null); }} />}
      {run && <DeckRun ids={run.ids} mode={run.mode} name={run.name} onClose={() => setRun(null)} />}
    </Page>
  );
}

function Stat({ label, value, gold }: { label: string; value: number; gold?: boolean }) {
  return (
    <div className="panel-inset p-3">
      <div className="crumb">{label}</div>
      <div className="serif text-[22px]" style={{ color: gold ? 'var(--brass)' : undefined }}>{value}</div>
    </div>
  );
}

function DeckCard({ name, badge, count, onOpen, onFlash, onSpell }: { name: string; badge?: string; count: number; onOpen: () => void; onFlash: () => void; onSpell: () => void }) {
  return (
    <Panel stitched>
      <button type="button" className="flex w-full items-center gap-3 border-0 bg-transparent p-0 text-left" onClick={onOpen}>
        <span className="ib" style={{ width: 40, height: 40, color: 'var(--brass)' }}><Bookmark size={18} /></span>
        <div className="flex-1">
          {badge && <span className="chip chip-gold mb-1">{badge}</span>}
          <div className="serif text-[19px]">{name}</div>
        </div>
      </button>
      <div className="mt-3 flex items-center gap-2">
        <span className="text-ink-2 flex-1 text-[13px]">{count} materi</span>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onFlash} disabled={count === 0}>Flashcard</button>
        <button type="button" className="btn btn-sm" onClick={onSpell} disabled={count === 0}>Spelling</button>
      </div>
    </Panel>
  );
}

function NewDeckDialog({ onClose }: { onClose: () => void }) {
  const { update, toast } = useGame();
  const [name, setName] = useState('');
  return (
    <ViewportDialog onClose={onClose} label="Deck baru">
      <div className="serif text-[20px]">Deck baru</div>
      <form className="mt-3 flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; update((s) => ({ ...s, decks: [...s.decks, { id: `deck_${Date.now()}`, name: name.trim(), itemIds: [], createdAt: Date.now() }] })); toast('Deck dibuat. Tambahkan materi dari Library.'); onClose(); }}>
        <label className="field"><input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama deck, mis. Job Interview" maxLength={40} aria-label="Nama deck" /></label>
        <div className="flex gap-2"><button type="button" className="btn btn-ghost flex-1" onClick={onClose}>Batal</button><button type="submit" className="btn flex-1" disabled={!name.trim()}>Buat</button></div>
      </form>
    </ViewportDialog>
  );
}

function DeckDetail({ deck, onClose, onRun }: { deck: Deck | 'bookmarks'; onClose: () => void; onRun: (m: 'flash' | 'spelling') => void }) {
  const { save, update } = useGame();
  const ids = deckItems(deck, save.bookmarks);
  const name = deck === 'bookmarks' ? 'Notebook Bookmark' : deck.name;
  const [confirmDel, setConfirmDel] = useState(false);
  const remove = (id: string) => update((s) => deck === 'bookmarks' ? { ...s, bookmarks: s.bookmarks.filter((b) => b !== id) } : { ...s, decks: s.decks.map((d) => (d.id === deck.id ? { ...d, itemIds: d.itemIds.filter((x) => x !== id) } : d)) });
  return (
    <ViewportPortal onClose={onClose} label={name}>
      <div className="mx-auto flex min-h-full max-w-[560px] flex-col gap-3 p-4 pb-10">
        <div className="flex items-center gap-3"><div className="flex-1"><div className="crumb">Deck</div><div className="serif text-[20px]">{name}</div></div><CloseButton onClick={onClose} /></div>
        <div className="flex gap-2">
          <button type="button" className="btn btn-ghost flex-1" disabled={!ids.length} onClick={() => onRun('flash')}>Flashcard</button>
          <button type="button" className="btn flex-1" disabled={!ids.length} onClick={() => onRun('spelling')}>Spelling</button>
        </div>
        {ids.length === 0 && <Empty>Deck kosong. Buka kata di Library lalu ketuk bookmark / "Tambah ke deck".</Empty>}
        {ids.map((id) => (
          <Panel key={id} className="flex items-center gap-3 !py-3">
            <button type="button" className="min-w-0 flex-1 border-0 bg-transparent p-0 text-left" onClick={() => { onClose(); navigate(routeForItem(id)); }}>
              <div className="serif text-[16px]">{labelOf(id)}</div>
              <div className="text-ink-2 truncate text-[12.5px]">{meaningOf(id)}</div>
            </button>
            <button type="button" className="ib" style={{ width: 40, height: 40, color: 'var(--oxblood-accent)' }} aria-label={`Hapus ${labelOf(id)} dari deck`} onClick={() => remove(id)}><Trash2 size={16} /></button>
          </Panel>
        ))}
        {deck !== 'bookmarks' && <button type="button" className="btn btn-ghost mt-2" onClick={() => setConfirmDel(true)}><Trash2 size={15} /> Hapus deck</button>}
        {confirmDel && deck !== 'bookmarks' && (
          <ViewportDialog onClose={() => setConfirmDel(false)} label="Hapus deck">
            <div className="serif text-[18px]">Hapus deck "{deck.name}"?</div>
            <div className="text-ink-2 mt-1 text-[13px]">Materi dan progres belajarnya tidak hilang.</div>
            <div className="mt-4 flex gap-2"><button type="button" className="btn btn-ghost flex-1" onClick={() => setConfirmDel(false)}>Batal</button><button type="button" className="btn flex-1" style={{ background: 'var(--oxblood)' }} onClick={() => { update((s) => ({ ...s, decks: s.decks.filter((d) => d.id !== deck.id) })); onClose(); }}>Hapus</button></div>
          </ViewportDialog>
        )}
      </div>
    </ViewportPortal>
  );
}

/** Runner deck: flashcard (balik kartu, lalu cek arti dengan pilihan ganda) atau spelling (dengar → ketik). */
function DeckRun({ ids, mode, name, onClose }: { ids: string[]; mode: 'flash' | 'spelling'; name: string; onClose: () => void }) {
  const { save } = useGame();
  const { answer } = useLearning();
  const order = useMemo(() => shuffle(ids).slice(0, 20), [ids]);
  const spellIds = order.filter((id) => VOCAB_BY_ID[id] && !VOCAB_BY_ID[id].word.includes(' '));
  const [flashDone, setFlashDone] = useState(false);

  if (mode === 'spelling') {
    const steps: Step[] = spellIds.map((id) => ({ kind: 'ex', ex: vocabExercise(VOCAB_BY_ID[id], 'spelling', save.settings.accent, Math.random) }));
    return <Session title={`Notebook · Spelling · ${name}`} steps={steps} onAnswer={(ex, m) => answer(ex, m, 'deck')} onClose={onClose} finishNote={() => (spellIds.length < order.length ? <div className="text-ink-3 mt-2 text-[12px]">Spelling hanya untuk kata tunggal; frasa & grammar dilewati.</div> : null)} />;
  }
  if (!flashDone) return <Flashcards ids={order} name={name} onClose={onClose} onDone={() => setFlashDone(true)} />;
  // setelah membalik kartu, cek pemahaman yang dinilai sistem
  const steps: Step[] = order.map((id) => exerciseFor(id, Math.max(1, save.mastery[id]?.stage ?? 1), { accent: save.settings.accent, noSpelling: true })).filter(Boolean).map((ex) => ({ kind: 'ex' as const, ex: ex! }));
  return <Session title={`Notebook · Cek Flashcard · ${name}`} steps={steps} onAnswer={(ex, m) => answer(ex, m, 'deck')} onClose={onClose} />;
}

function Flashcards({ ids, name, onClose, onDone }: { ids: string[]; name: string; onClose: () => void; onDone: () => void }) {
  const { save, fx } = useGame();
  const [i, setI] = useState(0);
  const [back, setBack] = useState(false);
  const [reverse, setReverse] = useState(false);
  const id = ids[i];
  const v = VOCAB_BY_ID[id];
  const g = GRAMMAR_BY_ID[id];
  const front = reverse ? meaningOf(id) : v ? displayWord(v, save.settings.accent) : labelOf(id);
  const flip = () => { setBack((b) => !b); fx('page', 'tap'); };
  const go = (n: number) => { setI(n); setBack(false); fx('page'); };
  return (
    <ViewportPortal onClose={onClose} label="Flashcard">
      <div className="mx-auto flex min-h-full max-w-[560px] flex-col gap-4 p-4 pb-10">
        <div className="flex items-center gap-3"><div className="flex-1"><div className="crumb">Flashcard · {name}</div><div className="serif text-[18px]">{i + 1} / {ids.length}</div></div><CloseButton onClick={onClose} /></div>
        <Seg value={reverse ? 'id' : 'en'} onChange={(v) => { setReverse(v === 'id'); setBack(false); }} options={[{ value: 'en', label: 'Inggris → Indonesia' }, { value: 'id', label: 'Indonesia → Inggris' }]} />
        <div className="flip-stage rise" key={`${i}-${reverse}`}>
          <div
            role="button"
            tabIndex={0}
            aria-label={back ? 'Kartu sisi belakang, ketuk untuk membalik' : 'Kartu sisi depan, ketuk untuk membalik'}
            className={`flip-card cursor-pointer ${back ? 'flipped' : ''}`}
            onClick={flip}
            onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } }}
          >
            <div className="flip-face panel panel-stitched flex min-h-[300px] flex-col items-center justify-center gap-3 text-center" aria-hidden={back}>
              <div className="skeuo-grain" />
              <div className={`${reverse ? 'font-bold' : 'serif'} text-[34px]`}>{front}</div>
              {!reverse && v && <span onClick={(e) => e.stopPropagation()}><AudioButton text={front} size={48} /></span>}
              <div className="text-ink-3 text-[12px]">Ketuk untuk membalik</div>
            </div>
            <div className="flip-face back panel panel-stitched flex min-h-[300px] flex-col items-center justify-center gap-3 text-center" aria-hidden={!back}>
              <div className="skeuo-grain" />
              <div className="serif text-[28px]">{v ? displayWord(v, save.settings.accent) : labelOf(id)}</div>
              {v && <Ipa ipa={save.settings.accent === 'uk' ? v.ipa.uk : v.ipa.us} />}
              <div className="text-[18px] font-bold">{meaningOf(id)}</div>
              {v?.examples[0] && <div className="px-4 text-[14px]"><MarkedText text={v.examples[0].en} /><Translation text={v.examples[0].id} /></div>}
              {g && <div className="mono text-[13px]">{g.formula}</div>}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn btn-ghost flex-1" disabled={i === 0} onClick={() => go(i - 1)}>Sebelumnya</button>
          {i + 1 < ids.length ? (
            <button type="button" className="btn flex-1" onClick={() => go(i + 1)}>Berikutnya</button>
          ) : (
            <button type="button" className="btn btn-gold flex-1" onClick={onDone}><RotateCcw size={15} /> Cek pemahaman</button>
          )}
        </div>
        <div className="text-ink-3 text-center text-[12px]">Membalik kartu tidak dinilai. Progres & EXP dihitung dari cek pemahaman di akhir.</div>
      </div>
    </ViewportPortal>
  );
}

/** Tombol "Tambah ke deck" (dipakai di detail Library). */
export function AddToDeck({ itemId }: { itemId: string }) {
  const { save, update, toast } = useGame();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn btn-ghost" onClick={() => setOpen(true)}><Plus size={16} /> Deck</button>
      {open && (
        <ViewportDialog onClose={() => setOpen(false)} label="Tambah ke deck">
          <div className="serif text-[18px]">Tambah “{labelOf(itemId)}” ke…</div>
          <div className="mt-3 flex flex-col gap-2">
            <button type="button" className="option" onClick={() => { update((s) => ({ ...s, bookmarks: s.bookmarks.includes(itemId) ? s.bookmarks : [...s.bookmarks, itemId] })); toast('Disimpan ke Bookmark'); setOpen(false); }}>Notebook Bookmark</button>
            {save.decks.map((d) => (
              <button key={d.id} type="button" className="option" disabled={d.itemIds.includes(itemId)} onClick={() => { update((s) => ({ ...s, decks: s.decks.map((x) => (x.id === d.id ? { ...x, itemIds: [...x.itemIds, itemId] } : x)) })); toast(`Ditambahkan ke ${d.name}`); setOpen(false); }}>
                <span className="flex-1">{d.name}</span>{d.itemIds.includes(itemId) && <span className="mono text-ink-3 text-[10px]">SUDAH ADA</span>}
              </button>
            ))}
            <button type="button" className="btn btn-ghost" onClick={() => {
              const name = `Deck ${save.decks.length + 1}`;
              update((s) => ({ ...s, decks: [...s.decks, { id: `deck_${Date.now()}`, name, itemIds: [itemId], createdAt: Date.now() }] }));
              toast(`Deck baru "${name}" dibuat`); setOpen(false);
            }}><Plus size={15} /> Deck baru</button>
          </div>
        </ViewportDialog>
      )}
    </>
  );
}
