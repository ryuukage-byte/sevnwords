import confetti from 'canvas-confetti';

/**
 * Konfeti perayaan (diizinkan DESIGN_SYSTEM §6): kertas persegi & bulat saja, warna dari palet
 * Linen & Letterpress (kuningan, hijau sampul, oxblood, krem). Tanpa bentuk bintang / kilau.
 * Menghormati prefers-reduced-motion.
 */
function palette(): string[] {
  const css = getComputedStyle(document.documentElement);
  const pick = (v: string, fb: string) => css.getPropertyValue(v).trim() || fb;
  return [pick('--brass', '#c9a227'), pick('--primary', '#5a9e7c'), pick('--oxblood-accent', '#a5453c'), pick('--text-primary', '#efe6d2')];
}

export function celebrateConfetti(strength: 'level' | 'tier' = 'level'): void {
  try {
    const colors = palette();
    const base = { colors, shapes: ['square', 'circle'] as confetti.Shape[], disableForReducedMotion: true, zIndex: 120, ticks: 220, gravity: 0.9, scalar: 0.9 };
    const n = strength === 'tier' ? 90 : 60;
    void confetti({ ...base, particleCount: n, spread: 70, angle: 60, origin: { x: 0, y: 0.65 }, startVelocity: 48 });
    void confetti({ ...base, particleCount: n, spread: 70, angle: 120, origin: { x: 1, y: 0.65 }, startVelocity: 48 });
    if (strength === 'tier') {
      setTimeout(() => void confetti({ ...base, particleCount: 120, spread: 100, origin: { x: 0.5, y: 0.35 }, startVelocity: 36 }), 260);
    }
  } catch {
    /* kanvas tidak tersedia */
  }
}
