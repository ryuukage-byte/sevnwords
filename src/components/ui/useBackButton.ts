import { useEffect, useRef } from 'react';

/**
 * Tombol Kembali perangkat (Android / browser) menutup lapisan teratas: dialog, flashcard, sesi.
 * Diadaptasi dari SevnQuest `useBackButton`: satu pendengar `popstate` global + tumpukan handler.
 *
 * Saat aktif, kita mendorong entri riwayat dengan URL yang SAMA (hash tidak berubah, jadi router
 * tidak bereaksi). Tombol Kembali memunculkan entri itu → handler teratas dipanggil. Bila lapisan
 * ditutup lewat UI, entri jebakan dibuang dengan `history.back()` yang kita abaikan sendiri.
 */
type Entry = { id: number; handler: () => void };

const stack: Entry[] = [];
let ignorePops = 0;
let nextId = 0;

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    if (ignorePops > 0) {
      ignorePops--;
      return;
    }
    const top = stack.pop();
    top?.handler();
  });
}

export function useBackButton(active: boolean, onBack: (() => void) | undefined): void {
  const handler = useRef(onBack);
  handler.current = onBack;

  useEffect(() => {
    if (!active || !handler.current) return;
    const id = ++nextId;
    let popped = false;
    stack.push({
      id,
      handler: () => {
        popped = true;
        handler.current?.();
      },
    });
    window.history.pushState({ swBack: id }, '', window.location.href);
    return () => {
      const i = stack.findIndex((e) => e.id === id);
      if (i >= 0) stack.splice(i, 1);
      // ditutup lewat UI: buang entri jebakan bila masih di puncak riwayat
      if (!popped && (window.history.state as { swBack?: number } | null)?.swBack === id) {
        ignorePops++;
        window.history.back();
      }
    };
  }, [active]);
}
