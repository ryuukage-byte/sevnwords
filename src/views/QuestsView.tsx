import { useMemo, useState } from 'react';
import { Check, ScrollText } from 'lucide-react';
import { Page } from '../components/layout/Shell';
import { Bar, Panel, PanelTitle, Seg } from '../components/ui/common';
import { useGame } from '../state/GameContext';
import { DAILY_QUESTS, WEEKLY_QUESTS, type QuestDef } from '../engine/quests';
import { itemsAt, minutesForNew, nextNewItems } from '../engine/curriculum/curriculum';
import { CEFR_LABEL, CEFR_ORDER, type Cefr } from '../types/content';
import { labelOf, categoryOf } from '../data/content';
import { navigate } from '../state/router';
import { DAILY_NEW_QUOTA } from './LearnView';
import { isMastered } from '../engine/recall/srs';
import { countDue } from '../engine/recall/queue';
import { sfx } from '../utils/audio';

const TARGETS: Cefr[] = ['A1', 'A2', 'B1'];

export function QuestsView() {
  const { save, update, award, toast } = useGame();
  const [tab, setTab] = useState<'daily' | 'weekly'>('daily');
  const today = nextNewItems(save, DAILY_NEW_QUOTA);
  const due = countDue(save, Date.now());
  const target = save.stats.targetCefr;
  const minutes = Math.round(today.reduce((a, id) => a + minutesForNew(id), 0) + due * 0.3);

  const rows = useMemo(() => {
    const cats = [['vocab', 'Vocab'], ['wordparts', 'Word Parts'], ['grammar', 'Grammar'], ['sounds', 'Sounds']] as const;
    const upto = CEFR_ORDER.indexOf(target);
    const all = CEFR_ORDER.filter((_, i) => i <= upto).flatMap((c) => itemsAt(c));
    return cats.map(([k, label]) => {
      const items = all.filter((x) => x.cat === k);
      const done = items.filter((x) => isMastered(save.mastery[x.id])).length;
      return { label, total: items.length, done, left: items.length - done, color: `var(--color-${k === 'wordparts' ? 'wordparts' : k})` };
    }).filter((r) => r.total > 0);
  }, [save.mastery, target]);

  const claim = (q: QuestDef, weekly: boolean) => {
    const got = award(weekly ? 'weekly_claim' : 'quest_claim', `${q.id}:${weekly ? save.quests.week : save.quests.day}`, q.exp);
    update((s) => ({ ...s, quests: weekly ? { ...s.quests, weeklyClaimed: [...s.quests.weeklyClaimed, q.id] } : { ...s.quests, claimed: [...s.quests.claimed, q.id] } }));
    if (save.settings.sfx) sfx('reward');
    toast(`Misi selesai: +${got} EXP`, 'reward');
  };

  const list = tab === 'daily' ? DAILY_QUESTS : WEEKLY_QUESTS;
  const progress = tab === 'daily' ? save.quests.progress : save.quests.weeklyProgress;
  const claimed = tab === 'daily' ? save.quests.claimed : save.quests.weeklyClaimed;

  return (
    <Page>
      <Panel stitched>
        <PanelTitle icon={<ScrollText size={20} />} title="Misi Kurikulum Harian" subtitle="Jalur belajar personal: materi baru hari ini + Recall. Berganti setiap hari." />
      </Panel>
      <Seg value={tab} onChange={setTab} options={[{ value: 'daily', label: 'Misi Harian' }, { value: 'weekly', label: 'Mandat Mingguan' }]} />

      {tab === 'daily' && (
        <Panel stitched>
          <div className="flex items-start justify-between gap-2">
            <div className="crumb" style={{ color: 'var(--brass)' }}>Program menuju {CEFR_LABEL[target]}</div>
            <select
              aria-label="Target CEFR"
              className="chip"
              value={target}
              onChange={(e) => update((s) => ({ ...s, stats: { ...s.stats, targetCefr: e.target.value as Cefr } }))}
            >
              {TARGETS.map((t) => <option key={t} value={t}>Target {CEFR_LABEL[t]}</option>)}
            </select>
          </div>
          <div className="serif mt-2 text-[22px]">{today.length} materi baru · {due} review</div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Stat label="Materi / hari" value={String(DAILY_NEW_QUOTA)} sub="kuota baru" color="var(--color-vocab)" />
            <Stat label="Waktu" value={`±${minutes}`} sub="menit hari ini" color="var(--color-reading)" />
          </div>
          <table className="mt-3 w-full text-[13px]">
            <thead><tr className="text-ink-2"><th className="text-left font-normal">Materi s/d {CEFR_LABEL[target]}</th><th className="text-right font-normal">Total</th><th className="text-right font-normal">Dikuasai</th><th className="text-right font-normal">Sisa</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label}><td style={{ color: r.color }}>{r.label}</td><td className="mono text-right">{r.total}</td><td className="mono text-right">{r.done}</td><td className="mono text-right" style={{ color: 'var(--color-state-success)' }}>{r.left}</td></tr>
              ))}
            </tbody>
          </table>
          {today.length > 0 ? (
            <>
              <div className="mt-3 flex flex-wrap gap-2">
                {today.map((id) => <span key={id} className="chip" style={{ color: `var(--color-${categoryOf(id)})` }}>{labelOf(id)}</span>)}
              </div>
              <button type="button" className="btn mt-4 w-full" onClick={() => navigate('learn')}>Mulai misi hari ini</button>
            </>
          ) : (
            <div className="text-ink-2 mt-3 text-[13px]">Semua materi sampai {CEFR_LABEL[target]} sudah dipelajari. Naikkan target atau lanjutkan Recall.</div>
          )}
          {due > 0 && <button type="button" className="btn btn-ghost mt-2 w-full" onClick={() => navigate('recall')}>Recall {due} item jatuh tempo</button>}
        </Panel>
      )}

      <div className="crumb">{tab === 'daily' ? 'Misi hari ini' : 'Mandat minggu ini'} · {list.filter((q) => claimed.includes(q.id)).length}/{list.length}</div>
      {list.map((q) => {
        const p = Math.min(q.goal, progress[q.key] ?? 0);
        const done = p >= q.goal;
        const isClaimed = claimed.includes(q.id);
        return (
          <Panel key={q.id} className="flex items-center gap-3">
            <span className="ib" style={{ width: 40, height: 40, color: done ? 'var(--color-state-success)' : 'var(--text-muted)' }}>{done ? <Check size={18} /> : <span className="mono text-[11px]">{Math.round((p / q.goal) * 100)}%</span>}</span>
            <div className="min-w-0 flex-1">
              <div className="serif text-[15px]">{q.title}</div>
              <div className="text-ink-2 text-[12px]">{q.desc}</div>
              <div className="mt-1 flex items-center gap-2"><div className="flex-1"><Bar pct={(p / q.goal) * 100} /></div><span className="mono text-ink-2 text-[11px]">{p}/{q.goal} · +{q.exp}</span></div>
            </div>
            <button type="button" className={`btn btn-sm ${done && !isClaimed ? 'btn-gold' : 'btn-ghost'}`} disabled={!done || isClaimed} onClick={() => claim(q, tab === 'weekly')}>
              {isClaimed ? 'Diklaim' : 'Klaim'}
            </button>
          </Panel>
        );
      })}
    </Page>
  );
}

function Stat({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <div className="panel-inset p-3">
      <div className="crumb" style={{ color }}>{label}</div>
      <div className="serif text-[22px]">{value}</div>
      <div className="text-ink-3 text-[11.5px]">{sub}</div>
    </div>
  );
}
