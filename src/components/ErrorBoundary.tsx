import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';

/**
 * Pembatas galat per modul (diadaptasi dari SevnQuest `ErrorBoundary`): satu halaman yang rusak
 * tidak menjatuhkan seluruh aplikasi. Progres tetap aman di localStorage.
 */
interface Props {
  children: ReactNode;
  /** Nama modul untuk judul fallback (mis. "Perpustakaan"). */
  label?: string;
  /** Kunci reset: berubah (mis. rute) → batas galat dipulihkan otomatis. */
  resetKey?: string;
}

interface State {
  error: Error | null;
}

function hardReload(): void {
  if ('serviceWorker' in navigator) void navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => void r.unregister()));
  if ('caches' in window) void caches.keys().then((ks) => ks.forEach((k) => void caches.delete(k)));
  window.location.reload();
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(`Galat${this.props.label ? ` di modul "${this.props.label}"` : ''}:`, error, info.componentStack);
  }

  componentDidUpdate(prev: Props): void {
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null });
  }

  render(): ReactNode {
    if (!this.state.error) return this.props.children;
    const { label } = this.props;
    return (
      <div role="alert" className="panel panel-stitched m-4 flex flex-col items-center gap-3 p-6 text-center">
        <div className="skeuo-grain" />
        <div className="serif text-[19px]">{label ? `Modul ${label} sedang bermasalah` : 'Terjadi kendala tak terduga'}</div>
        <p className="text-ink-2 max-w-[340px] text-[14px]">Progres kamu tetap tersimpan. Coba pulihkan modul ini; bila masih gagal, bersihkan cache lalu muat ulang.</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" className="btn" onClick={() => this.setState({ error: null })}>Coba pulihkan</button>
          <button type="button" className="btn btn-ghost" onClick={hardReload}><RotateCcw size={15} /> Bersihkan cache & muat ulang</button>
        </div>
        <details className="text-ink-3 w-full text-left text-[11.5px]">
          <summary className="cursor-pointer">Detail teknis</summary>
          <pre className="mono mt-2 whitespace-pre-wrap break-words text-[11px] font-medium">{this.state.error.message}</pre>
        </details>
      </div>
    );
  }
}
