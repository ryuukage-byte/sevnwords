import { useEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'motion/react';

/**
 * Angka yang "menghitung" ke nilai barunya (EXP, skor, rekor).
 * Mulai dari `from` saat mount (default: nilai itu sendiri = tanpa animasi awal).
 */
export function CountUp({ value, from, duration = 0.9, format = (n) => n.toLocaleString('id-ID') }: { value: number; from?: number; duration?: number; format?: (n: number) => string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(from ?? value);
  const prev = useRef(from ?? value);

  useEffect(() => {
    if (reduce || prev.current === value) {
      prev.current = value;
      setShown(value);
      return;
    }
    const controls = animate(prev.current, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setShown(Math.round(v)),
    });
    prev.current = value;
    return () => controls.stop();
  }, [value, duration, reduce]);

  return <span style={{ fontVariantNumeric: 'tabular-nums' }}>{format(shown)}</span>;
}
