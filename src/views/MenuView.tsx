import { useRef, useState, type ReactNode } from 'react';
import { Download, Info, Settings, Upload, UserRound, Volume2, Trash2 } from 'lucide-react';
import { Page } from '../components/layout/Shell';
import { Panel, PanelTitle, Seg, Toggle } from '../components/ui/common';
import { ViewportDialog } from '../components/ui/ViewportPortal';
import { useGame } from '../state/GameContext';
import { navigate } from '../state/router';
import { hasEnglishVoice, speak } from '../utils/audio';
import { CLOUD_SYNC_ENABLED } from '../data/featureFlags';
import type { Settings as S } from '../types/rpg';

export function MenuView() {
  const { save, update, toast, resetAll, replaceSave } = useGame();
  const set = <K extends keyof S>(k: K, v: S[K]) => update((s) => ({ ...s, settings: { ...s.settings, [k]: v } }));
  const [name, setName] = useState(save.stats.name);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const voiceOk = hasEnglishVoice();

  const exportSave = () => {
    const blob = new Blob([JSON.stringify(save, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `sevnwords-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const importSave = async (f: File) => {
    try {
      const data = JSON.parse(await f.text());
      if (!data || data.version !== 1 || !data.stats) throw new Error('format');
      replaceSave(data);
      toast('Data berhasil dipulihkan');
    } catch {
      toast('Berkas bukan cadangan sevnwords yang valid', 'warn');
    }
  };

  return (
    <Page>
      <Panel stitched><PanelTitle icon={<Settings size={20} />} title="Pengaturan & Akun" subtitle="Kelola profil, audio, dan preferensi belajar." /></Panel>

      <Panel stitched>
        <div className="crumb mb-3 flex items-center gap-2" style={{ color: 'var(--primary)' }}><UserRound size={13} /> Profil petualang</div>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (name.trim()) { update((s) => ({ ...s, stats: { ...s.stats, name: name.trim() } })); toast('Nama disimpan'); } }}>
          <label className="field flex-1"><input value={name} onChange={(e) => setName(e.target.value)} maxLength={24} aria-label="Nama" /></label>
          <button type="submit" className="btn btn-sm" disabled={!name.trim() || name.trim() === save.stats.name}>Simpan</button>
        </form>
        <div className="text-ink-3 mt-2 text-[12.5px]">{CLOUD_SYNC_ENABLED ? 'Tersinkron ke cloud.' : 'Progres tersimpan di perangkat ini. Login & sinkron cloud menyusul — gunakan Cadangkan untuk memindahkan data.'}</div>
      </Panel>

      <Panel stitched>
        <div className="crumb mb-3" style={{ color: 'var(--primary)' }}>Pengaturan belajar</div>
        <Row title="Aksen audio & ejaan" sub="IPA, suara, dan ejaan mengikuti pilihan">
          <Seg value={save.settings.accent} onChange={(v) => set('accent', v)} options={[{ value: 'us', label: 'US' }, { value: 'uk', label: 'UK' }]} className="w-[120px]" />
        </Row>
        <Row title="Bantuan IPA" sub="Tampilkan /fəˈnetɪks/ di atas kata"><Toggle on={save.settings.showIpa} onChange={(v) => set('showIpa', v)} label="Tampilkan IPA" /></Row>
        <Row title="Terjemahan contoh" sub="Tampilkan arti Indonesia di bawah kalimat"><Toggle on={save.settings.showTranslation} onChange={(v) => set('showTranslation', v)} label="Tampilkan terjemahan" /></Row>
        <Row title="Tema visual" sub="Walnut (gelap) atau Perkamen (terang)">
          <Seg value={save.settings.theme} onChange={(v) => set('theme', v)} options={[{ value: 'dark', label: 'Walnut' }, { value: 'light', label: 'Perkamen' }]} className="w-[170px]" />
        </Row>
        <Row title="Panduan awal" sub="Ulangi pilih aksen & tes penempatan"><button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('placement')}>Ulangi</button></Row>
      </Panel>

      <Panel stitched>
        <div className="crumb mb-3 flex items-center gap-2" style={{ color: 'var(--primary)' }}><Volume2 size={13} /> Audio & suara</div>
        {!voiceOk && <div className="panel-inset mb-3 p-3 text-[13px]" style={{ color: 'var(--oxblood-accent)' }}>Browser ini tidak menyediakan suara bahasa Inggris (TTS). Latihan listening & spelling butuh suara; coba Chrome atau Safari terbaru, atau pasang paket suara Inggris di pengaturan HP.</div>}
        <Row title="Kecepatan suara" sub={`${save.settings.ttsRate.toFixed(2)}×`}>
          <input type="range" min={0.5} max={1.2} step={0.05} value={save.settings.ttsRate} onChange={(e) => set('ttsRate', Number(e.target.value))} aria-label="Kecepatan suara" className="w-[130px]" />
        </Row>
        <Row title="Efek suara" sub="Bunyi benar / salah / hadiah"><Toggle on={save.settings.sfx} onChange={(v) => set('sfx', v)} label="Efek suara" /></Row>
        <Row title="Getar" sub="Getar halus saat menjawab & naik level"><Toggle on={save.settings.haptics} onChange={(v) => set('haptics', v)} label="Getar" /></Row>
        <button type="button" className="btn btn-ghost btn-sm mt-1" onClick={() => speak('Welcome to sevnwords. Let us learn English together.', save.settings.accent, save.settings.ttsRate)}>Tes suara</button>
      </Panel>

      <Panel stitched>
        <div className="crumb mb-3">Data</div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-ghost btn-sm" onClick={exportSave}><Download size={15} /> Cadangkan</button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => fileRef.current?.click()}><Upload size={15} /> Pulihkan</button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) importSave(f); e.target.value = ''; }} />
          <button type="button" className="btn btn-sm" style={{ background: 'var(--oxblood)' }} onClick={() => setConfirmReset(true)}><Trash2 size={15} /> Reset progres</button>
        </div>
      </Panel>

      <Panel>
        <div className="crumb mb-2 flex items-center gap-2"><Info size={13} /> Tentang</div>
        <div className="text-[13px]">
          <b>sevnwords</b> — belajar bahasa Inggris gaya RPG untuk penutur Indonesia (A1–B1, versi awal).
          <ul className="text-ink-2 mt-2 flex list-none flex-col gap-1 p-0">
            <li>• Materi (arti, contoh, pembahasan, soal) ditulis untuk proyek ini dan masih berstatus <i>belum dikurasi</i>; laporkan bila ada yang keliru.</li>
            <li>• Level CEFR materi adalah estimasi sendiri, tidak memakai daftar berhak cipta.</li>
            <li>• Soal orisinal; tidak berafiliasi dengan penyelenggara tes kemampuan bahasa mana pun.</li>
            <li>• Audio memakai suara bawaan browser (Web Speech API), tidak disimpan.</li>
            <li>• Font: Fraunces, Atkinson Hyperlegible, Noto Sans, JetBrains Mono (SIL OFL). Ikon: Lucide (ISC).</li>
          </ul>
        </div>
      </Panel>

      {confirmReset && (
        <ViewportDialog onClose={() => setConfirmReset(false)} label="Reset progres">
          <div className="serif text-[18px]">Hapus semua progres?</div>
          <div className="text-ink-2 mt-1 text-[13px]">EXP, penguasaan, deck, dan rekor di perangkat ini akan dihapus permanen. Cadangkan dulu bila ragu.</div>
          <div className="mt-4 flex gap-2">
            <button type="button" className="btn btn-ghost flex-1" onClick={() => setConfirmReset(false)}>Batal</button>
            <button type="button" className="btn flex-1" style={{ background: 'var(--oxblood)' }} onClick={() => { resetAll(); setConfirmReset(false); navigate('home', true); }}>Hapus</button>
          </div>
        </ViewportDialog>
      )}
    </Page>
  );
}

function Row({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="min-w-0 flex-1"><div className="serif text-[16px]">{title}</div><div className="text-ink-2 text-[12.5px]">{sub}</div></div>
      {children}
    </div>
  );
}
