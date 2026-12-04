import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { useBodyScrollLock } from './useBodyScrollLock';

/**
 * Semua overlay layar penuh dirender lewat portal ini ke document.body,
 * sehingga posisinya tidak terpengaruh scroll/transform induk.
 */
export function ViewportPortal({ children, onClose, z = 60, label }: { children: ReactNode; onClose?: () => void; z?: number; label?: string }) {
  useBodyScrollLock(true);
  useEffect(() => {
    if (!onClose) return;
    const on = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [onClose]);
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={label} className="fixed inset-0 overflow-y-auto overscroll-contain bg-base" style={{ zIndex: z }}>
      {children}
    </div>,
    document.body,
  );
}

/** Dialog kecil terpusat (konfirmasi). */
export function ViewportDialog({ children, onClose, label }: { children: ReactNode; onClose: () => void; label?: string }) {
  useBodyScrollLock(true);
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={label} className="fixed inset-0 z-[80] flex overflow-y-auto overscroll-contain bg-black/60 p-4" onClick={onClose} data-dismiss-layer>
      <div className="panel panel-stitched my-auto mx-auto w-full max-w-sm max-h-[90dvh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="skeuo-grain" />
        <div>{children}</div>
      </div>
    </div>,
    document.body,
  );
}
