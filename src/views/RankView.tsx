import { useState } from 'react';
import { Trophy, Crown } from 'lucide-react';
import { Page } from '../components/layout/Shell';
import { Panel, PanelTitle, Seg } from '../components/ui/common';
import { useGame } from '../state/GameContext';
import { weekId } from '../utils/date';
import { effectiveTier, levelForExp, tierDef } from '../engine/level/level';
import { ARCADE_MODES } from './WorldView';
import { CLOUD_SYNC_ENABLED } from '../data/featureFlags';

export function RankView() {
  const { save } = useGame();
  const [tab, setTab] = useState<'fame' | 'weekly'>('weekly');
  const week = weekId();
  const thisWeek = save.weekly.find((w) => w.week === week)?.exp ?? 0;
  const history = [...save.weekly].sort((a, b) => b.week.localeCompare(a.week));
  const best = Math.max(0, ...save.weekly.map((w) => w.exp));
  const tier = effectiveTier(save.stats.exp, save.stats.ascendedTier);

  return (
    <Page>
      <Panel stitched><PanelTitle icon={<Trophy size={20} />} title="Rankings" subtitle="Rekor belajar dan arena milikmu." /></Panel>
      <Seg value={tab} onChange={setTab} options={[{ value: 'fame', label: 'Hall of Fame' }, { value: 'weekly', label: 'Weekly Arena' }]} />
      {!CLOUD_SYNC_ENABLED && (
        <Panel><div className="text-ink-2 text-[13px]">Papan peringkat global aktif setelah akun & sinkron cloud dinyalakan. Untuk sekarang, kamu bersaing dengan rekormu sendiri — semua data tersimpan di perangkat ini.</div></Panel>
      )}
      {tab === 'weekly' && (
        <>
          <Panel stitched accent className="text-center">
            <div className="crumb">Minggu ini · {week} · reset Senin</div>
            <div className="mt-2 flex justify-center"><Crown size={22} style={{ color: 'var(--brass)' }} /></div>
            <div className="serif text-[36px]">{thisWeek.toLocaleString('id-ID')}</div>
            <div className="mono text-gold text-[12px]">EXP MINGGU INI {thisWeek >= best && thisWeek > 0 ? '· REKOR PRIBADI' : `· REKOR ${best.toLocaleString('id-ID')}`}</div>
          </Panel>
          <Panel>
            <div className="crumb mb-2">Riwayat mingguan</div>
            {history.length === 0 && <div className="text-ink-3 text-[13px]">Belum ada data. Dapatkan EXP dari Recall, misi, atau Arcade.</div>}
            {history.map((w, i) => (
              <div key={w.week} className="flex items-center justify-between border-b border-dotted py-2 text-[14px]" style={{ borderColor: 'var(--rule)' }}>
                <span className="mono text-ink-2 w-6">{i + 1}</span>
                <span className="flex-1">{w.week}{w.week === week ? ' (sekarang)' : ''}</span>
                <span className="mono">{w.exp.toLocaleString('id-ID')}</span>
              </div>
            ))}
          </Panel>
        </>
      )}
      {tab === 'fame' && (
        <>
          <Panel stitched className="flex items-center gap-3">
            <img src={`${import.meta.env.BASE_URL}assets/avatar.png`} alt="" className="h-[60px] w-[52px] object-contain" style={{ imageRendering: 'pixelated' }} />
            <div className="flex-1">
              <div className="serif text-[18px]">{save.stats.name}</div>
              <div className="mono text-ink-2 text-[11px]">LV {levelForExp(save.stats.exp)} · {tierDef(tier).name.toUpperCase()} · {tierDef(tier).cefr}</div>
            </div>
            <div className="mono text-gold text-[15px]">{save.stats.exp.toLocaleString('id-ID')}</div>
          </Panel>
          <Panel>
            <div className="crumb mb-2">Rekor Arcade</div>
            {ARCADE_MODES.map((m) => (
              <div key={m.id} className="flex items-center justify-between border-b border-dotted py-2 text-[14px]" style={{ borderColor: 'var(--rule)' }}>
                <span>{m.title}</span>
                <span className="mono">{save.arcade[m.id]?.best ?? 0}</span>
              </div>
            ))}
          </Panel>
          <Panel>
            <div className="crumb mb-2">Pencapaian</div>
            <div className="grid grid-cols-2 gap-2 text-[13px]">
              <div className="panel-inset p-3">Streak<div className="serif text-[20px]">{save.stats.streakDays} hari</div></div>
              <div className="panel-inset p-3">Lantai Tower<div className="serif text-[20px]">{save.towerCleared.length}</div></div>
              <div className="panel-inset p-3">Materi dipelajari<div className="serif text-[20px]">{Object.keys(save.mastery).length}</div></div>
              <div className="panel-inset p-3">Bedah Soal<div className="serif text-[20px]">{save.stats.bedahSoalCount}</div></div>
            </div>
          </Panel>
        </>
      )}
    </Page>
  );
}
