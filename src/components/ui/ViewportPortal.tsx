import { createPortal } from 'react-dom';
import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { useBodyScrollLock } from './useBodyScrollLock';
import { useBackButton } from './useBackButton';

/** Kedalaman portal (0 = overlay terluar) dan apakah overlay terluar dibuka lewat rute hash. */
const PortalCtx = createContext<{ depth: number; routed: boolean }>({ depth: 0, routed: false });

/** Bungkus overlay yang dibuka lewat rute (#/recall, …): tombol Kembali sudah ditangani router. */
export function RoutedOverlay({ children }: { children: ReactNode }) {
  return <PortalCtx.Provider value={{ depth: 0, routed: true }}>{children}</PortalCtx.Provider>;
}

function useLayer(onClose: (() => void) | undefined) {
  const { depth, routed } = useContext(PortalCtx);
  useBodyScrollLock(true);
  // Overlay rute terluar sudah punya entri riwayat sendiri; selain itu, pasang jebakan Kembali.
  useBackButton(!(routed && depth === 0), onClose);
  useEffect(() => {
    if (!onClose) return;
    const on = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [onClose]);
  return { depth, routed };
}

const SHEET_EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Semua overlay layar penuh dirender lewat portal ini ke document.body,
 * sehingga posisinya tidak terpengaruh scroll/transform induk.
 * Masuk: naik halus dari bawah (seperti halaman buku diangkat). Transform hanya selama animasi.
 */
export function ViewportPortal({ children, onClose, z = 60, label }: { children: ReactNode; onClose?: () => void; z?: number; label?: string }) {
  const { depth, routed } = useLayer(onClose);
  return createPortal(
    <PortalCtx.Provider value={{ depth: depth + 1, routed }}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="fixed inset-0 overflow-y-auto overscroll-contain bg-base"
        style={{ zIndex: z }}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.32, ease: SHEET_EASE } }}
        exit={{ opacity: 0, y: 14, transition: { duration: 0.18, ease: 'easeIn' } }}
      >
        {children}
      </motion.div>
    </PortalCtx.Provider>,
    document.body,
  );
}

/** Dialog kecil terpusat (konfirmasi). Latar memudar, kartu "mengembang" dengan pegas. */
export function ViewportDialog({ children, onClose, label, z = 80 }: { children: ReactNode; onClose: () => void; label?: string; z?: number }) {
  const { depth, routed } = useLayer(onClose);
  return createPortal(
    <PortalCtx.Provider value={{ depth: depth + 1, routed }}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="fixed inset-0 flex overflow-y-auto overscroll-contain bg-black/60 p-4"
        style={{ zIndex: z }}
        onClick={onClose}
        data-dismiss-layer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.2 } }}
        exit={{ opacity: 0, transition: { duration: 0.15 } }}
      >
        <motion.div
          className="panel panel-stitched my-auto mx-auto w-full max-w-sm max-h-[90dvh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.94, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 420, damping: 30 } }}
          exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }}
        >
          <div className="skeuo-grain" />
          <div>{children}</div>
        </motion.div>
      </motion.div>
    </PortalCtx.Provider>,
    document.body,
  );
}
