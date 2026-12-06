import { AnimatePresence, motion } from 'motion/react';
import { useGame } from '../../state/GameContext';

/** "+N EXP" melayang naik di pojok kanan atas setiap kali hadiah diberikan. */
export function RewardFloats() {
  const { floats, inSession } = useGame();
  if (inSession) return null;
  return (
    <div className="pointer-events-none fixed right-4 z-[90] flex flex-col items-end gap-1" style={{ top: 'calc(env(safe-area-inset-top) + 62px)' }} aria-hidden>
      <AnimatePresence>
        {floats.map((f) => (
          <motion.span
            key={f.id}
            className="chip chip-gold"
            style={{ borderColor: 'var(--color-border-gold)', background: 'var(--color-surface-card)', fontSize: 12 }}
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 500, damping: 26 } }}
            exit={{ opacity: 0, y: -18, transition: { duration: 0.35, ease: 'easeIn' } }}
          >
            +{f.exp} EXP
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}
