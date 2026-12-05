import { useEffect } from 'react';

let locks = 0;
let saved = '';

/** Satu-satunya tempat yang boleh mengunci gulir body. */
export function useBodyScrollLock(active = true): void {
  useEffect(() => {
    if (!active) return;
    if (locks === 0) {
      saved = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    locks += 1;
    return () => {
      locks -= 1;
      if (locks === 0) document.body.style.overflow = saved;
    };
  }, [active]);
}
