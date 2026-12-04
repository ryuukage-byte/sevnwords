import type { CSSProperties, ReactNode } from 'react';
import { ChevronLeft, Volume2, X } from 'lucide-react';
import type { Cefr } from '../../types/content';
import { CEFR_LABEL } from '../../types/content';
import { useGame } from '../../state/GameContext';
import { speak } from '../../utils/audio';

export function Panel({ children, className = '', stitched = false, accent = false, style, onClick, as = 'div', ariaLabel }: {
  children: ReactNode; className?: string; stitched?: boolean; accent?: boolean; style?: CSSProperties; onClick?: () => void; as?: 'div' | 'button' | 'section'; ariaLabel?: string;
}) {
  const cls = `panel ${stitched ? 'panel-stitched' : ''} ${accent ? 'panel-accent' : ''} ${className}`;
  const inner = (
    <>
      <div className="skeuo-grain" />
      {children}
    </>
  );
  if (as === 'button' || onClick) {
    return <button type="button" className={cls} style={style} onClick={onClick} aria-label={ariaLabel}>{inner}</button>;
  }
  if (as === 'section') return <section className={cls} style={style} aria-label={ariaLabel}>{inner}</section>;
  return <div className={cls} style={style}>{inner}</div>;
}

export const CEFR_COLOR: Record<Cefr, string> = {
  PRE_A1: 'var(--color-sounds)', A1: 'var(--color-vocab)', A2: 'var(--color-vocab)', B1: 'var(--color-reading)', B2: 'var(--color-listening)', C1: 'var(--color-wordparts)', C2: 'var(--color-speaking)',
};

export function CefrBadge({ cefr }: { cefr: Cefr }) {
  return <span className="spine" style={{ color: CEFR_COLOR[cefr] }} title="Level CEFR (estimasi)">{CEFR_LABEL[cefr]}</span>;
}

export function Chip({ children, gold = false, color, title }: { children: ReactNode; gold?: boolean; color?: string; title?: string }) {
  return <span className={`chip ${gold ? 'chip-gold' : ''}`} style={color ? { color } : undefined} title={title}>{children}</span>;
}

export function Bar({ pct, color }: { pct: number; color?: string }) {
  return (
    <div className="bar" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <span style={{ width: `${Math.max(0, Math.min(100, pct))}%`, background: color }} />
    </div>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className={`toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)} />;
}

export function Seg<T extends string>({ value, options, onChange, className = '' }: { value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void; className?: string }) {
  return (
    <div className={`seg ${className}`} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }} role="tablist">
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={value === o.value} className={value === o.value ? 'on' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Kalimat contoh: kata sasaran [[...]] ditebalkan berwarna (bukan garis bawah). */
export function MarkedText({ text, color }: { text: string; color?: string }) {
  const parts = text.split(/(\[\[[^\]]+\]\])/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('[[') ? <mark key={i} className="target" style={color ? { color } : undefined}>{p.slice(2, -2)}</mark> : <span key={i}>{p}</span>,
      )}
    </>
  );
}

export function AudioButton({ text, size = 44, label, accent, rate, className = '' }: { text: string; size?: number; label?: string; accent?: 'us' | 'uk'; rate?: number; className?: string }) {
  const { save, toast } = useGame();
  return (
    <button
      type="button"
      className={`ib ${className}`}
      style={{ width: size, height: size, color: 'var(--primary)', borderRadius: size > 50 ? '50%' : 12 }}
      aria-label={label ?? `Putar audio: ${text}`}
      onClick={(e) => {
        e.stopPropagation();
        if (!speak(text, accent ?? save.settings.accent, rate ?? save.settings.ttsRate)) toast('Browser ini tidak punya suara bahasa Inggris (TTS). Coba Chrome atau Safari terbaru.', 'warn');
      }}
    >
      <Volume2 size={Math.round(size * 0.42)} />
    </button>
  );
}

export function Ipa({ ipa, className = '' }: { ipa?: string; className?: string }) {
  const { save } = useGame();
  if (!ipa || !save.settings.showIpa) return null;
  return <span className={`ipa ${className}`}>{ipa}</span>;
}

export function Translation({ text, className = '' }: { text: string; className?: string }) {
  const { save } = useGame();
  if (!save.settings.showTranslation) return null;
  return <div className={`text-ink-2 text-[13px] ${className}`}>{text}</div>;
}

export function SubHeader({ crumb, onBack, right }: { crumb: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      {onBack && (
        <button type="button" className="ib" style={{ width: 40, height: 40 }} onClick={onBack} aria-label="Kembali">
          <ChevronLeft size={18} />
        </button>
      )}
      <div className="crumb flex-1 truncate">{crumb}</div>
      {right}
    </div>
  );
}

export function CloseButton({ onClick, label = 'Tutup' }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" className="ib" style={{ width: 44, height: 44 }} onClick={onClick} aria-label={label}>
      <X size={18} />
    </button>
  );
}

export function PanelTitle({ icon, title, subtitle, right }: { icon?: ReactNode; title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      {icon && <span className="ib" style={{ width: 46, height: 46, color: 'var(--brass)' }}>{icon}</span>}
      <div className="min-w-0 flex-1">
        <h2 className="serif m-0 text-[20px] leading-tight">{title}</h2>
        {subtitle && <div className="text-ink-2 mt-0.5 text-[13px]">{subtitle}</div>}
      </div>
      {right}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="text-ink-3 py-6 text-center text-[13px]">{children}</div>;
}
