import { ViewportPortal } from '../components/ui/ViewportPortal';
import { Bar, Chip, CloseButton, Panel } from '../components/ui/common';
import { useGame } from '../state/GameContext';
import { goBack, navigate } from '../state/router';
import { effectiveTier, levelProgress, nextGate, tierDef, tierForExp, TIERS } from '../engine/level/level';
import { gateStatus, levelProgress as cefrProgress } from '../engine/curriculum/curriculum';
import { CEFR_LABEL, CEFR_NAME, type Cefr } from '../types/content';
import { labelOf } from '../data/content';
import { routeForItem } from './HomeView';

const LEVELS: Cefr[] = ['PRE_A1', 'A1', 'A2', 'B1'];

export function StatusView() {
  const { save, update, celebrate } = useGame();
  const { stats } = save;
  const lp = levelProgress(stats.exp);
  const tier = effectiveTier(stats.exp, stats.ascendedTier);
  const td = tierDef(tier);
  const rawTier = tierForExp(stats.exp);
  const gate = nextGate(stats.exp, stats.ascendedTier);
  const upcomingGate = TIERS.find((t) => t.gate && t.tier > stats.ascendedTier);
  const gs = upcomingGate?.gate ? gateStatus(save, upcomingGate.gate) : null;

  const weak = Object.values(save.mastery)
    .filter((r) => r.wrong > 0 && r.wrong >= r.correct)
    .sort((a, b) => b.wrong - a.wrong)
    .slice(0, 6);

  const ascend = () => {
    if (!gate || !gs?.pass) return;
    update((s) => ({ ...s, stats: { ...s.stats, ascendedTier: gate.tier } }));
    celebrate({ kind: 'tier', tier: gate.tier, name: gate.name, cefr: gate.cefr });
  };

  const hours = Math.floor(stats.studySeconds / 3600);
  const mins = Math.floor((stats.studySeconds % 3600) / 60);

  return (
    <ViewportPortal onClose={() => goBack('home')} label="Kartu status">
      <div className="mx-auto flex min-h-full max-w-[560px] flex-col gap-4 p-4 pb-10">
        <div className="flex items-center gap-3">
          <div className="flex-1"><div className="crumb">Kartu Status</div><div className="serif text-[18px]">{stats.name}</div></div>
          <CloseButton onClick={() => goBack('home')} />
        </div>
        <Panel stitched className="flex items-center gap-4">
          <img src={`${import.meta.env.BASE_URL}assets/avatar.png`} alt="" className="h-[96px] w-[82px] object-contain" style={{ imageRendering: 'pixelated' }} />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex flex-wrap gap-1"><Chip gold>LV {lp.level}</Chip><Chip gold>TIER {tier} · {td.name.toUpperCase()}</Chip><Chip color="var(--color-reading)">{td.cefr}</Chip></div>
            <div className="mono text-gold text-[13px]">EXP {stats.exp.toLocaleString('id-ID')} / {lp.to.toLocaleString('id-ID')}</div>
            <Bar pct={lp.pct} />
            <div className="mono text-ink-2 text-[10.5px]">{stats.streakDays} HARI STREAK · {hours} JAM {mins} MNT BELAJAR · {stats.gold} KOIN</div>
          </div>
        </Panel>

        <Panel>
          <div className="crumb mb-3" style={{ color: 'var(--color-vocab)' }}>Penguasaan CEFR</div>
          {LEVELS.map((l) => {
            const p = cefrProgress(save, l);
            return (
              <div key={l} className="mb-3">
                <div className="flex justify-between text-[14px]"><span className="serif">{CEFR_LABEL[l]} · {CEFR_NAME[l]}</span><span className="mono text-[12px]">{p.pct}% <span className="text-ink-3">({p.mastered}/{p.total})</span></span></div>
                <Bar pct={p.pct} color={p.pct >= 75 ? 'var(--color-state-success)' : 'var(--brass)'} />
              </div>
            );
          })}
          <div className="text-ink-3 text-[12px]">Dikuasai = tahap SRS ≥ 4 (penguasaan ≥ 70%). Level CEFR materi adalah estimasi.</div>
        </Panel>

        {upcomingGate && gs && (
          <Panel stitched>
            <div className="flex items-center justify-between">
              <div className="crumb" style={{ color: 'var(--brass)' }}>Gerbang Ascend · Tier {upcomingGate.tier}</div>
              <Chip gold>{upcomingGate.name}</Chip>
            </div>
            <div className="mt-3 flex flex-col gap-2 text-[14px]">
              <Row label={`Capai Tier ${upcomingGate.tier} lewat EXP (${upcomingGate.exp.toLocaleString('id-ID')})`} ok={rawTier >= upcomingGate.tier} value={`${stats.exp.toLocaleString('id-ID')}`} />
              {gs.parts.map((p) => <Row key={p.label} label={`${p.label} ≥ 75%`} ok={p.pct >= 75} value={`${p.pct}%`} />)}
              <Row label="Rata-rata ≥ 75%" ok={gs.avg >= 75} value={`${gs.avg}%`} />
            </div>
            <button type="button" className="btn btn-gold mt-4 w-full" disabled={!gate || !gs.pass} onClick={ascend}>Ascend ke Tier {upcomingGate.tier}</button>
            <div className="text-ink-3 mt-2 text-[12px]">Tier naik karena penguasaan, bukan hanya EXP — supaya label CEFR tidak mendahului kemampuan.</div>
          </Panel>
        )}

        <Panel>
          <div className="crumb mb-2" style={{ color: 'var(--oxblood-accent)' }}>Titik Lemah</div>
          {weak.length === 0 ? <div className="text-ink-3 text-[13px]">Belum ada. Titik lemah muncul dari jawaban salah di Recall dan latihan.</div> : (
            <div className="flex flex-wrap gap-2">
              {weak.map((w) => <button key={w.id} type="button" className="chip" style={{ color: 'var(--oxblood-accent)', minHeight: 32 }} onClick={() => navigate(routeForItem(w.id))}>{labelOf(w.id)}</button>)}
            </div>
          )}
        </Panel>

        <Panel>
          <div className="crumb mb-2">Statistik belajar</div>
          <div className="grid grid-cols-2 gap-2 text-[13px]">
            {([['Vocabulary', stats.studyStats.vocab], ['Grammar', stats.studyStats.grammar], ['Word Parts', stats.studyStats.wordParts], ['Sounds', stats.studyStats.sounds], ['Spelling', save.quests.weeklyProgress.spelling ?? 0], ['Bedah Soal', stats.bedahSoalCount]] as [string, number][]).map(([k, v]) => (
              <div key={k} className="panel-inset flex justify-between p-3"><span>{k}</span><span className="mono">{v}</span></div>
            ))}
          </div>
        </Panel>
      </div>
    </ViewportPortal>
  );
}

function Row({ label, ok, value }: { label: string; ok: boolean; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span>{label}</span>
      <span className="mono text-[11px]" style={{ color: ok ? 'var(--color-state-success)' : 'var(--text-muted)' }}>{ok ? 'SELESAI' : value}</span>
    </div>
  );
}
