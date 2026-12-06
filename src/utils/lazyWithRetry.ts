import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import { STORAGE_KEY_CHUNK_RELOAD } from '../state/storageKeys';

/**
 * React.lazy dengan percobaan ulang (diadaptasi dari SevnQuest `lazyWithRetry`).
 * - Gagal unduh chunk (jaringan putus sesaat) → coba lagi 2× dengan jeda.
 * - Chunk basi setelah deploy baru (404 / MIME salah) → muat ulang halaman SEKALI per 30 detik
 *   supaya index.html terbaru terambil.
 * - Bila tetap gagal, error diteruskan ke ErrorBoundary (tombol "Muat ulang").
 */
const RETRY_DELAYS_MS = [400, 1500];
const RELOAD_COOLDOWN_MS = 30_000;
function isChunkLoadError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /dynamically imported module|Importing a module script failed|error loading dynamically imported|Failed to fetch|MIME type/i.test(msg);
}

function tryAutoReload(): boolean {
  if (navigator.onLine === false) return false;
  try {
    const last = Number(sessionStorage.getItem(STORAGE_KEY_CHUNK_RELOAD) || 0);
    if (last && Date.now() - last < RELOAD_COOLDOWN_MS) return false;
    sessionStorage.setItem(STORAGE_KEY_CHUNK_RELOAD, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

async function loadWithRetry<T>(factory: () => Promise<T>): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
    try {
      return await factory();
    } catch (err) {
      lastError = err;
      if (!isChunkLoadError(err)) break;
      if (attempt < RETRY_DELAYS_MS.length) await new Promise((r) => setTimeout(r, RETRY_DELAYS_MS[attempt]));
    }
  }
  if (isChunkLoadError(lastError) && tryAutoReload()) return new Promise<T>(() => undefined);
  throw lastError;
}

/** `lazyWithRetry(() => import('./X'), 'X')` untuk ekspor bernama. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function lazyWithRetry<M extends Record<K, ComponentType<any>>, K extends keyof M>(factory: () => Promise<M>, name: K): LazyExoticComponent<M[K]> {
  return lazy(async () => {
    const mod = await loadWithRetry(factory);
    return { default: mod[name] };
  });
}
