import { useMemo, useState } from 'react';
import { AudioLines, BookA, BookOpenText, Braces, CircleHelp, Hammer, Headphones, Puzzle, Search } from 'lucide-react';
import { Page } from '../../components/layout/Shell';
import { Panel } from '../../components/ui/common';
import { navigate } from '../../state/router';
import { GRAMMAR, QUESTIONS, SOUNDS, VOCAB, WORD_PARTS } from '../../data/content';
import { search } from '../../engine/search/search';
import { routeForItem } from '../HomeView';
import { LISTENING_ENABLED, READING_ENABLED } from '../../data/featureFlags';

export function LibraryHome() {
  const [q, setQ] = useState('');
  const hits = useMemo(() => search(q, 12), [q]);
  const vols = [
    { id: 'vocab', label: 'Vocabulary', sub: 'Jilid I', icon: <BookA size={18} />, color: 'var(--color-vocab)', count: VOCAB.length },
    { id: 'wordparts', label: 'Word Parts', sub: 'Jilid II', icon: <Puzzle size={18} />, color: 'var(--color-wordparts)', count: WORD_PARTS.length },
    { id: 'grammar', label: 'Grammar', sub: 'Jilid III', icon: <Braces size={18} />, color: 'var(--color-grammar)', count: GRAMMAR.length },
    { id: 'reading', label: 'Reading', sub: 'Jilid IV · segera', icon: <BookOpenText size={18} />, color: 'var(--color-reading)', disabled: !READING_ENABLED },
    { id: 'listening', label: 'Listening', sub: 'Jilid V · segera', icon: <Headphones size={18} />, color: 'var(--color-listening)', disabled: !LISTENING_ENABLED },
    { id: 'questions', label: 'Bank Soal', sub: 'Jilid VI', icon: <CircleHelp size={18} />, color: 'var(--color-reading)', count: QUESTIONS.length },
    { id: 'sounds', label: 'Sounds', sub: 'Jilid VII', icon: <AudioLines size={18} />, color: 'var(--color-sounds)', count: SOUNDS.length },
    { id: 'dojo', label: 'Verb Forms Dojo', sub: 'V1 · V2 · V3', icon: <Hammer size={18} />, color: 'var(--color-grammar)' },
  ];
  return (
    <Page>
      <Panel stitched className="text-center">
        <div className="crumb">Pustaka referensi CEFR · A1–B1</div>
        <h1 className="serif deboss mt-2 text-[26px] leading-tight">Perpustakaan &amp; Grimoire Bahasa Inggris</h1>
        <div className="text-ink-2 mt-2 text-[13px]">Kosakata, Word Parts, Grammar, Sounds, dan Bank Soal dalam satu rak.</div>
        <div className="panel-inset mt-4 grid grid-cols-2 gap-2 p-3">
          {vols.map((v) => (
            <button key={v.id} type="button" disabled={v.disabled} onClick={() => navigate(`library/${v.id}`)} className="flex min-h-[52px] items-center gap-2 rounded-xl border px-2 text-left" style={{ borderColor: 'var(--color-border-subtle)', background: 'var(--color-surface-card)', opacity: v.disabled ? 0.55 : 1 }}>
              <span className="ib" style={{ width: 34, height: 34, color: v.color }}>{v.icon}</span>
              <span className="min-w-0">
                <span className="serif block truncate text-[14px]">{v.label}</span>
                <span className="mono text-ink-3 block text-[10px]">{v.sub}{v.count ? ` · ${v.count}` : ''}</span>
              </span>
            </button>
          ))}
        </div>
      </Panel>
      <label className="field">
        <Search size={17} />
        <input aria-label="Cari di Library" placeholder="Cari kata, arti, atau IPA..." value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      {q && (
        <Panel className="!p-2">
          {hits.length === 0 && <div className="text-ink-3 p-2 text-[13px]">Tidak ditemukan.</div>}
          {hits.map((h) => (
            <button key={h.id} type="button" className="flex min-h-[44px] w-full items-center gap-3 rounded-xl border-0 bg-transparent px-2 text-left" onClick={() => navigate(h.route ?? routeForItem(h.id))}>
              <span className="serif text-[15px]">{h.title}</span>
              <span className="text-ink-2 flex-1 truncate text-[12.5px]">{h.subtitle}</span>
            </button>
          ))}
        </Panel>
      )}
    </Page>
  );
}
