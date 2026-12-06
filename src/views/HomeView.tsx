import { useMemo, useState, type ReactNode } from 'react';
import { ChevronRight, Flame, Gauge, Hammer, ListChecks, Mail, Play, RotateCcw, Search, Users, CircleHelp } from 'lucide-react';
import { Page } from '../components/layout/Shell';
import { Bar, Chip, Panel } from '../components/ui/common';
import { CountUp } from '../components/fx/CountUp';
import { useGame } from '../state/GameContext';
import { navigate } from '../state/router';
import { effectiveTier, levelProgress, tierDef } from '../engine/level/level';
import { countDue } from '../engine/recall/queue';
import { nextNewItems, curriculumOrder } from '../engine/curriculum/curriculum';
import { DAILY_QUESTS } from '../engine/quests';
import { categoryOf, cefrOf, labelOf, meaningOf } from '../data/content';
import { CEFR_LABEL } from '../types/content';
import { search } from '../engine/search/search';

const CAT_LABEL: Record<string, string> = { vocab: 'Vocabulary', grammar: 'Grammar', wordparts: 'Word Parts', sounds: 'Sounds' };

export function routeForItem(id: string): string {
  const c = categoryOf(id);
  if (c === 'vocab') return `library/vocab/${id}`;
  if (c === 'grammar') return `library/grammar/${id}`;
  if (c === 'wordparts') return `library/wordparts/${id}`;
  if (c === 'sounds') return `library/sounds/${id}`;
  return 'library';
}

export function HomeView() {
  const { save } = useGame();
  const { stats } = save;
  const lp = levelProgress(stats.exp);
  const tier = effectiveTier(stats.exp, stats.ascendedTier);
  const td = tierDef(tier);
  const due = countDue(save, Date.now());
  const next = nextNewItems(save, 1)[0];
  const order = useMemo(() => curriculumOrder(), []);
  const questsDone = DAILY_QUESTS.filter((q) => (save.quests.progress[q.key] ?? 0) >= q.goal).length;
  const [q, setQ] = useState('');
  const hits = useMemo(() => search(q, 8), [q]);
  const cefrChip = stats.estimatedCefr ? CEFR_LABEL[stats.estimatedCefr] : td.cefr;

  return (
    <Page>
      <Panel stitched as="button" onClick={() => navigate('status')} className="flex min-h-[180px] w-full items-center gap-[14px]" ariaLabel="Buka Lembar Status">
        <div className="flex w-[40%] justify-center">
          <img src={`${import.meta.env.BASE_URL}assets/avatar.png`} alt={`Avatar ${td.name}`} className="h-[154px] w-[132px] object-contain" style={{ imageRendering: 'pixelated' }} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <h1 className="serif m-0 truncate text-[22px]">{stats.name}</h1>
          <div className="flex flex-wrap gap-[6px]">
            <Chip gold>Lv. {lp.level}</Chip>
            <Chip gold>Tier {tier}</Chip>
            <Chip color="var(--color-reading)">{cefrChip}</Chip>
          </div>
          <div className="mono text-gold text-[15px]"><CountUp value={stats.exp} /> EXP</div>
          <Bar pct={lp.pct} />
          <div className="flex items-center justify-between">
            <span className="mono chip-gold inline-flex items-center gap-[5px] rounded-full px-[10px] py-[5px] text-[10.5px] tracking-[0.06em]" style={{ background: 'var(--color-surface-elevated)', border: '1px solid var(--rule)' }}>
              <Flame size={12} fill="currentColor" style={{ color: 'var(--brass)' }} /> {stats.streakDays} HARI STREAK
            </span>
            <ChevronRight size={16} className="text-ink-2" />
          </div>
        </div>
      </Panel>

      {next ? (
        <Panel stitched accent as="button" onClick={() => navigate(`learn/${next}`)} className="flex w-full items-center gap-[14px]" ariaLabel="Lanjutkan belajar">
          <span className="ib" style={{ width: 46, height: 46, color: 'var(--brass)' }}><Play size={22} /></span>
          <div className="min-w-0 flex-1">
            <div className="crumb" style={{ color: 'var(--brass)' }}>Lanjutkan · {CEFR_LABEL[cefrOf(next) ?? 'A1']}</div>
            <div className="serif mt-[2px] truncate text-[17px]">{labelOf(next)}</div>
            <div className="text-ink-2 truncate text-[12px]">{CAT_LABEL[categoryOf(next) ?? 'vocab']} · {meaningOf(next)} · materi ke-{order.indexOf(next) + 1} dari {order.length}</div>
          </div>
          <span className="ib" style={{ width: 34, height: 34, borderRadius: '50%', color: 'var(--brass-soft)' }}><ChevronRight size={18} /></span>
        </Panel>
      ) : (
        <Panel accent><div className="text-[14px]">Semua materi sampai target {CEFR_LABEL[stats.targetCefr]} sudah dipelajari. Naikkan target di Quests, atau ulangi lewat Recall.</div></Panel>
      )}

      <div className="grid grid-cols-3 gap-[10px]">
        <Tile icon={<RotateCcw size={18} />} color="var(--brass)" title="Recall Memori" sub={`${due} siap`} subGold onClick={() => navigate('recall')} />
        <Tile icon={<ListChecks size={18} />} color="var(--primary)" title="Misi Harian" sub={`${questsDone}/${DAILY_QUESTS.length}`} onClick={() => navigate('quests')} />
        <Tile icon={<Gauge size={18} />} color="var(--color-reading)" title="Tes Level" sub={stats.placementDone ? 'ulang' : 'CEFR'} onClick={() => navigate('placement')} />
      </div>

      <Panel className="!p-3">
        <label className="field">
          <Search size={17} />
          <input aria-label="Cari" placeholder="Cari kata, grammar, fitur..." value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        {q && (
          <div className="mt-2 flex flex-col gap-1">
            {hits.length === 0 && <div className="text-ink-3 p-2 text-[13px]">Tidak ditemukan. Coba kata Inggris atau Indonesia lain.</div>}
            {hits.map((h) => (
              <button key={h.id} type="button" className="flex min-h-[44px] items-center gap-3 rounded-xl border-0 bg-transparent px-2 text-left hover:bg-[var(--color-surface-elevated)]" onClick={() => navigate(h.route ?? routeForItem(h.id))}>
                <span className="serif text-[15px]">{h.title}</span>
                <span className="text-ink-2 flex-1 truncate text-[12.5px]">{h.subtitle}</span>
                <span className="mono text-ink-3 text-[10px] uppercase">{h.kind}</span>
              </button>
            ))}
          </div>
        )}
      </Panel>

      <div className="grid grid-cols-2 gap-[10px]">
        <Tile big icon={<Hammer size={20} />} color="var(--color-grammar)" title="Verb Forms Dojo" onClick={() => navigate('library/dojo')} />
        <Tile big icon={<CircleHelp size={20} />} color="var(--color-reading)" title="Bank Soal" onClick={() => navigate('library/questions')} />
        <Tile big icon={<Users size={20} />} color="var(--text-muted)" title="Kelas" sub="SEGERA" disabled />
        <Tile big icon={<Mail size={20} />} color="var(--text-muted)" title="Kotak Pos" sub="SEGERA" disabled />
      </div>
    </Page>
  );
}

function Tile({ icon, color, title, sub, subGold, onClick, big, disabled }: { icon: ReactNode; color: string; title: string; sub?: string; subGold?: boolean; onClick?: () => void; big?: boolean; disabled?: boolean }) {
  return (
    <button
      type="button"
      className="panel flex flex-col items-center justify-center gap-[6px] text-center"
      style={{ padding: big ? '16px 10px' : '14px 8px', minHeight: big ? 0 : 104, opacity: disabled ? 0.6 : 1 }}
      onClick={onClick}
      disabled={disabled}
    >
      <span className="ib" style={{ width: big ? 42 : 38, height: big ? 42 : 38, color }}>{icon}</span>
      <span className="serif" style={{ fontSize: big ? 14 : 13 }}>{title}</span>
      {sub && <span className="mono text-[10.5px]" style={{ color: subGold ? 'var(--brass)' : 'var(--text-secondary)' }}>{sub}</span>}
    </button>
  );
}
