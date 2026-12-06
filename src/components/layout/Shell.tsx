import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bookmark, Clock, Compass, Feather, Landmark, Library, ScrollText, Settings, Trophy } from 'lucide-react';
import { navigate } from '../../state/router';
import { useGame } from '../../state/GameContext';
import { CountUp } from '../fx/CountUp';

export const TABS = [
  { id: 'home', label: 'Home', icon: Landmark },
  { id: 'world', label: 'World', icon: Compass },
  { id: 'quests', label: 'Quests', icon: ScrollText },
  { id: 'rank', label: 'Rank', icon: Trophy },
  { id: 'library', label: 'Library', icon: Library },
  { id: 'notebook', label: 'Notebook', icon: Bookmark },
  { id: 'menu', label: 'Menu', icon: Settings },
] as const;

export type TabId = (typeof TABS)[number]['id'];

export function Header() {
  const { save } = useGame();
  const mins = Math.floor(save.stats.studySecondsToday / 60);
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-4 py-[11px]" style={{ background: 'var(--bg-page)', borderBottom: '1px dotted var(--rule)' }}>
      <button type="button" onClick={() => navigate('home')} className="flex items-center gap-[10px] bg-transparent border-0 p-0" aria-label="sevnwords, ke Home">
        <span className="ib" style={{ width: 34, height: 34, color: 'var(--brass)' }}><Feather size={17} /></span>
        <span className="text-left">
          <span className="serif block text-[15px] tracking-[0.04em]">sevnwords</span>
          <span className="mono text-ink-2 block text-[10.5px] font-medium">English Quest</span>
        </span>
      </button>
      <div className="flex items-center gap-2">
        <span className="mono flex items-center rounded-full px-3 text-[12px]" style={{ minHeight: 34, background: 'var(--color-surface-card)', border: '1px solid var(--color-border-gold)', color: 'var(--brass)' }} title="Total EXP">
          <CountUp value={save.stats.exp} />&nbsp;EXP
        </span>
        <span className="mono flex items-center gap-[6px] rounded-full px-3 text-[12px]" style={{ minHeight: 34, background: 'var(--color-surface-card)', border: '1px solid var(--color-border-subtle)', color: 'var(--text-secondary)' }} title="Waktu belajar hari ini">
          <Clock size={14} /> {mins}m
        </span>
      </div>
    </header>
  );
}

export function BottomNav({ active }: { active: TabId }) {
  const { fx } = useGame();
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-7 px-1 pt-[6px]"
      style={{ height: 'calc(var(--nav-h) + env(safe-area-inset-bottom))', paddingBottom: 'calc(4px + env(safe-area-inset-bottom))', background: 'var(--nav-bg)', borderTop: '1px dotted var(--rule)', boxShadow: '0 -6px 16px var(--neu-d)' }}
    >
      {TABS.map((t) => {
        const on = t.id === active;
        const Icon = t.icon;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => { if (!on) fx('click', 'tap'); navigate(t.id); }}
            aria-current={on ? 'page' : undefined}
            className="flex min-h-[44px] flex-col items-center justify-center gap-[3px] border-0 bg-transparent p-0"
            style={{ color: on ? 'var(--primary)' : 'var(--text-secondary)', fontFamily: 'var(--font-heading)' }}
          >
            <span className="relative flex items-center justify-center rounded-[11px]" style={{ width: 34, height: 34, background: 'var(--color-surface-card)' }}>
              {on && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-[11px]"
                  style={{ background: 'var(--color-surface-accent)', border: '1px solid var(--color-border-primary)' }}
                  transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                />
              )}
              <motion.span className="relative" animate={{ y: on ? -1 : 0, scale: on ? 1.08 : 1 }} transition={{ type: 'spring', stiffness: 500, damping: 28 }}>
                <Icon size={18} strokeWidth={on ? 2.1 : 1.8} />
              </motion.span>
            </span>
            <span className="text-[10px] font-semibold tracking-[0.02em]">{t.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return (
    <main className="tab-enter mx-auto flex w-full max-w-[560px] flex-col gap-4 px-[14px] pt-4" style={{ paddingBottom: 'calc(var(--nav-h) + env(safe-area-inset-bottom) + 24px)' }}>
      {children}
    </main>
  );
}

export function Toasts() {
  const { toasts } = useGame();
  return (
    <div className="pointer-events-none fixed inset-x-0 z-[90] flex flex-col items-center gap-2 px-4" style={{ bottom: 'calc(var(--nav-h) + env(safe-area-inset-bottom) + 12px)' }} aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            className="panel max-w-[420px] px-4 py-3 text-[14px]"
            style={{ borderColor: t.tone === 'reward' ? 'var(--color-border-gold)' : t.tone === 'warn' ? 'var(--oxblood-accent)' : undefined, color: t.tone === 'reward' ? 'var(--brass)' : undefined }}
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 460, damping: 30 } }}
            exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.16 } }}
          >
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
