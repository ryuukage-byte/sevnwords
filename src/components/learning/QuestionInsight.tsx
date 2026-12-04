import { useMemo, useState } from 'react';
import { Microscope } from 'lucide-react';
import type { QuestionItem, TrapKind } from '../../types/content';
import { GRAMMAR_BY_ID, QUESTIONS, labelOf } from '../../data/content';
import { CloseButton, MarkedText, Panel } from '../ui/common';
import { ViewportPortal } from '../ui/ViewportPortal';
import { exerciseFromQuestion } from '../../engine/exercise';
import { ExerciseCard } from './ExerciseCard';

export const TRAP_TEXT: Record<TrapKind, { title: string; body: string }> = {
  false_friend: { title: 'False friend', body: 'Kata Inggris yang mirip kata Indonesia tetapi artinya berbeda, atau satu kata Indonesia yang punya dua padanan Inggris (pinjam → borrow/lend). Cek arti, jangan menebak dari bunyinya.' },
  tense: { title: 'Tense', body: 'Bahasa Indonesia menandai waktu dengan keterangan (kemarin, sudah, sedang); bahasa Inggris mengubah bentuk kata kerja. Cari kata penanda waktu di kalimat lebih dulu.' },
  article: { title: 'Artikel a / an / the', body: 'Bahasa Indonesia tidak punya artikel, sehingga sering terlewat. Kata benda tunggal terhitung hampir selalu butuh a/an/the; a/an mengikuti bunyi, bukan huruf.' },
  preposition: { title: 'Preposisi', body: 'Padanan preposisi tidak selalu satu-satu (di = in/on/at; sejak/selama = since/for). Hafalkan bersama pasangannya.' },
  agreement: { title: 'Kesesuaian subjek–kata kerja', body: 'Subjek he/she/it butuh is / does / kata kerja + -s. Bahasa Indonesia tidak mengubah kata kerja sesuai subjek, jadi bagian ini sering terlupa.' },
  word_order: { title: 'Urutan kata', body: 'Bahasa Inggris memakai urutan S + V + O dan kata sifat sebelum kata benda (a red car), kebalikan dari bahasa Indonesia (mobil merah).' },
  spelling: { title: 'Ejaan vs bunyi', body: 'Ejaan bahasa Inggris tidak selalu sesuai bunyinya (busy dibaca /ˈbɪzi/). Jangan menebak arti dari kemiripan tulisan.' },
};

export function QuestionInsight({ q, picked, onClose }: { q: QuestionItem; picked?: string; onClose: () => void }) {
  const [tryId, setTryId] = useState<string | null>(null);
  const similar = useMemo(() => QUESTIONS.filter((x) => x.id !== q.id && x.targets.some((t) => q.targets.includes(t))).slice(0, 3), [q]);
  const grammar = q.targets.map((t) => GRAMMAR_BY_ID[t]).filter(Boolean);
  const signals = grammar.flatMap((g) => g!.signalWords ?? []).filter((w) => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(q.prompt));
  const tryQ = tryId ? QUESTIONS.find((x) => x.id === tryId) : null;
  const tryEx = useMemo(() => (tryQ ? exerciseFromQuestion(tryQ) : null), [tryQ]);

  let step = 0;
  const S = (title: string) => `${String(++step).padStart(2, '0')} · ${title}`;

  return (
    <ViewportPortal onClose={onClose} z={70} label="Bedah Soal">
      <div className="mx-auto flex min-h-full max-w-[560px] flex-col gap-3 p-4 pb-10">
        <div className="flex items-center gap-3">
          <span className="ib" style={{ width: 44, height: 44, color: 'var(--brass)' }}><Microscope size={20} /></span>
          <div className="flex-1">
            <div className="crumb">Bedah Soal · {q.cefr}</div>
            <div className="serif text-[18px]">Kenapa jawabannya begitu?</div>
          </div>
          <CloseButton onClick={onClose} />
        </div>

        <Panel stitched>
          <div className="crumb mb-2">{S('Pahami Perintah')}</div>
          <div className="text-[14px]">{q.instructionId ?? 'Pilih jawaban yang tepat.'}</div>
          <div className="serif mt-2 text-[20px]"><MarkedText text={q.prompt.replace(/___/g, '_____')} /></div>
          {q.translationId && <div className="text-ink-2 mt-1 text-[13px]">Artinya kira-kira: “{q.translationId}”</div>}
        </Panel>

        {(signals.length > 0 || grammar.length > 0) && (
          <Panel>
            <div className="crumb mb-2">{S('Bedah Kalimat')}</div>
            {signals.length > 0 && <div className="text-[14px]">Kata penanda di kalimat: {signals.map((s) => <b key={s} className="text-primary mr-2">{s}</b>)}</div>}
            {grammar.map((g) => (
              <div key={g!.id} className="mt-2 text-[14px]">
                Pola yang diuji: <b>{g!.title}</b> — <span className="mono text-[12.5px]">{g!.formula}</span>
              </div>
            ))}
          </Panel>
        )}

        <Panel>
          <div className="crumb mb-2">{S('Analisis Pilihan')}</div>
          <div className="flex flex-col gap-2">
            {q.options.map((o, i) => {
              const note = q.distractorNotesId?.[i];
              const right = i === q.answer;
              return (
                <div key={i} className={`option ${right ? 'right' : o === picked ? 'wrong' : ''}`} style={{ minHeight: 0, boxShadow: 'none' }}>
                  <div className="flex-1">
                    <div className="font-bold">{o} {right && <span className="mono text-success ml-1 text-[11px]">BENAR</span>}{o === picked && !right && <span className="mono text-danger ml-1 text-[11px]">JAWABANMU</span>}</div>
                    {!right && note && <div className="text-ink-2 text-[13px]">{note}</div>}
                    {!right && !note && <div className="text-ink-3 text-[12.5px]">Belum ada catatan untuk pilihan ini.</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>

        <Panel accent>
          <div className="crumb mb-2">{S('Kunci & Alasan')}</div>
          <div className="text-[15px]"><b>{q.options[q.answer]}</b> — {q.explanationId}</div>
        </Panel>

        {q.trap && (
          <Panel>
            <div className="crumb mb-2">{S('Jebakan Umum Penutur Indonesia')}</div>
            <div className="serif text-[16px]">{TRAP_TEXT[q.trap].title}</div>
            <div className="text-ink-2 mt-1 text-[14px]">{TRAP_TEXT[q.trap].body}</div>
          </Panel>
        )}

        {similar.length > 0 && (
          <Panel>
            <div className="crumb mb-2">{S('Soal Serupa')}</div>
            {!tryEx && (
              <div className="flex flex-col gap-2">
                {similar.map((s) => (
                  <button key={s.id} type="button" className="option" onClick={() => setTryId(s.id)}>
                    <span className="flex-1">{s.prompt}</span>
                    <span className="chip">{s.targets.map(labelOf)[0]}</span>
                  </button>
                ))}
              </div>
            )}
            {tryEx && <ExerciseCard ex={tryEx} onDone={() => setTryId(null)} />}
          </Panel>
        )}
      </div>
    </ViewportPortal>
  );
}
