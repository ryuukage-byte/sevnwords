import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Crown, Feather } from 'lucide-react';
import { useGame, type Celebration } from '../../state/GameContext';
import { ViewportPortal } from '../ui/ViewportPortal';
import { levelProgress, tierDef } from '../../engine/level/level';
import { celebrateConfetti } from './confetti';
import { CountUp } from './CountUp';

/**
 * Upacara naik level / Ascend (diadaptasi dari perayaan SevnQuest: bunyi lonceng + konfeti).
 * Segel lilin "dicap" ke kertas, gelombang tinta, lalu teks muncul bertahap.
 */
export function CeremonyHost() {
  const { celebration, dismissCelebration } = useGame();
  return <AnimatePresence>{celebration && <Ceremony key={celebration.id} c={celebration} onClose={dismissCelebration} />}</AnimatePresence>;
}

const item = (i: number) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { delay: 0.45 + i * 0.09, duration: 0.4, ease: [0.16, 1, 0.3, 1] as const } },
});

function Ceremony({ c, onClose }: { c: Celebration; onClose: () => void }) {
  const { save, fx } = useGame();
  const isTier = c.kind === 'tier';

  useEffect(() => {
    fx('levelup', 'celebrate');
    const t = setTimeout(() => celebrateConfetti(isTier ? 'tier' : 'level'), 280);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lp = levelProgress(save.stats.exp);
  const td = isTier ? tierDef(c.tier) : null;

  return (
    <ViewportPortal onClose={onClose} z={85} label={isTier ? 'Ascend' : 'Naik level'}>
      <div className="mx-auto flex min-h-full max-w-[420px] flex-col items-center justify-center gap-5 p-6 text-center">
        <div className="relative flex h-[132px] w-[132px] items-center justify-center">
          <span className="ink-ring" />
          <span className="wax-seal seal-stamp" style={{ width: 120, height: 120 }}>
            {isTier ? <Crown size={46} strokeWidth={1.6} /> : <span className="mono text-[40px] leading-none">{c.level}</span>}
          </span>
        </div>

        <motion.div {...item(0)} className="crumb" style={{ color: 'var(--brass)' }}>
          {isTier ? 'Ascend · gerbang terbuka' : 'Naik level'}
        </motion.div>

        <motion.h2 {...item(1)} className="serif text-[34px] leading-tight">
          {isTier ? <>Tier {c.tier} · {c.name}</> : <>Level <CountUp value={c.level} from={Math.max(1, c.level - 1)} duration={0.6} /></>}
        </motion.h2>

        <motion.p {...item(2)} className="text-ink-2 max-w-[320px] text-[14.5px]">
          {isTier
            ? <>Penguasaanmu terbukti. Materi level <b>{c.cefr}</b> kini terbuka, dan gelar barumu tercatat di buku induk perpustakaan.</>
            : <>Pena bulumu makin tajam. Terus jaga ritme Recall agar kosakata menetap di ingatan jangka panjang.</>}
        </motion.p>

        {!isTier && (
          <motion.div {...item(3)} className="w-full max-w-[300px]">
            <div className="bar"><span style={{ width: `${Math.round(lp.pct)}%` }} /></div>
            <div className="mono text-ink-3 mt-2 flex justify-between text-[11px]">
              <span>LV {lp.level}</span>
              <span><CountUp value={save.stats.exp} /> / {lp.to.toLocaleString('id-ID')} EXP</span>
            </div>
          </motion.div>
        )}
        {td && (
          <motion.div {...item(3)} className="flex gap-2">
            <span className="chip chip-gold">TIER {td.tier}</span>
            <span className="chip" style={{ color: 'var(--color-reading)' }}>{td.cefr}</span>
          </motion.div>
        )}

        <motion.button {...item(4)} type="button" className="btn btn-gold mt-2 w-full max-w-[300px]" onClick={onClose} autoFocus>
          <Feather size={16} /> Lanjutkan
        </motion.button>
      </div>
    </ViewportPortal>
  );
}
