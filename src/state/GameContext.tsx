import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { SaveData } from '../types/rpg';
import { STORAGE_KEY_SAVE } from './storageKeys';
import { defaultSave, hydrateSave } from './defaults';
import { addStudySeconds, awardExp, rollover } from '../engine/actions';
import { levelForExp } from '../engine/level/level';
import { haptic, playSound, type SoundKind } from '../utils/audio';

export interface Toast {
  id: number;
  text: string;
  tone: 'info' | 'reward' | 'warn';
}

/** Upacara layar penuh: naik level atau Ascend tier. */
export type CelebrationInput = { kind: 'level'; level: number } | { kind: 'tier'; tier: number; name: string; cefr: string };
export type Celebration = CelebrationInput & { id: number };

/** Angka "+N EXP" yang melayang sesaat setelah hadiah. */
export interface RewardFloat {
  id: number;
  exp: number;
}

interface GameCtx {
  save: SaveData;
  update: (fn: (s: SaveData) => SaveData) => void;
  /** Pintu tunggal pemberian EXP dari UI. Mengembalikan EXP yang benar-benar diberikan. */
  award: (source: string, key: string, baseExp: number, extraMult?: number) => number;
  toast: (text: string, tone?: Toast['tone']) => void;
  toasts: Toast[];
  resetAll: () => void;
  replaceSave: (s: SaveData) => void;
  /** Bunyi + getar, mengikuti setelan pemain. */
  fx: (sound: SoundKind | null, buzz?: 'tap' | 'success' | 'error' | 'celebrate') => void;
  /** Upacara yang siap tampil (null selama sesi latihan menahannya). */
  celebration: Celebration | null;
  /** Tahan upacara selama sesi latihan berlangsung; panggil fungsi kembaliannya untuk melepas. */
  holdCelebrations: () => () => void;
  celebrate: (c: CelebrationInput) => void;
  dismissCelebration: () => void;
  floats: RewardFloat[];
  /** true selama sesi latihan berjalan (sesi punya penghitung EXP sendiri). */
  inSession: boolean;
}

const Ctx = createContext<GameCtx | null>(null);

function load(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SAVE);
    return rollover(hydrateSave(raw ? JSON.parse(raw) : null), Date.now());
  } catch {
    return defaultSave();
  }
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [save, setSave] = useState<SaveData>(load);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const saveRef = useRef(save);
  saveRef.current = save;
  const toastId = useRef(0);
  const [pendingCelebration, setCelebration] = useState<Celebration | null>(null);
  const [holds, setHolds] = useState(0);
  const celebration = holds === 0 ? pendingCelebration : null;
  const [floats, setFloats] = useState<RewardFloat[]>([]);

  // simpan (debounce ringan)
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY_SAVE, JSON.stringify(save));
      } catch {
        /* penyimpanan penuh / mode privat */
      }
    }, 250);
    return () => clearTimeout(t);
  }, [save]);

  // tema
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('theme-light', save.settings.theme === 'light');
    root.classList.toggle('dark', save.settings.theme !== 'light');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', save.settings.theme === 'light' ? '#ece3cf' : '#15130f');
  }, [save.settings.theme]);

  // timer belajar: hitung saat tab terlihat
  useEffect(() => {
    const iv = setInterval(() => {
      if (document.visibilityState === 'visible') setSave((s) => addStudySeconds(s, 15));
    }, 15000);
    return () => clearInterval(iv);
  }, []);

  const toast = useCallback((text: string, tone: Toast['tone'] = 'info') => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-2), { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  const fx = useCallback((sound: SoundKind | null, buzz?: 'tap' | 'success' | 'error' | 'celebrate') => {
    const st = saveRef.current.settings;
    if (sound && st.sfx) playSound(sound);
    if (buzz && st.haptics) haptic(buzz);
  }, []);

  // Naik beberapa level dalam satu sesi → satu upacara saja (yang tertinggi); Ascend mengalahkan level.
  const celebrate = useCallback((c: CelebrationInput) => {
    setCelebration((prev) => (prev?.kind === 'tier' && c.kind === 'level' ? prev : { ...c, id: ++toastId.current }));
  }, []);
  const holdCelebrations = useCallback(() => {
    setHolds((h) => h + 1);
    let released = false;
    return () => {
      if (released) return;
      released = true;
      setHolds((h) => Math.max(0, h - 1));
    };
  }, []);
  const dismissCelebration = useCallback(() => setCelebration(null), []);

  const update = useCallback((fn: (s: SaveData) => SaveData) => {
    saveRef.current = fn(saveRef.current);
    setSave((s) => fn(s));
  }, []);

  const award = useCallback(
    (source: string, key: string, baseExp: number, extraMult = 1) => {
      const before = saveRef.current;
      const now = Date.now();
      const res = awardExp(before, source, key, baseExp, now, extraMult);
      saveRef.current = res.save;
      // terapkan secara fungsional agar tidak menimpa update lain yang masih tertunda
      setSave((s) => awardExp(s, source, key, baseExp, now, extraMult).save);
      if (res.exp > 0) {
        const fid = ++toastId.current;
        setFloats((f) => [...f.slice(-3), { id: fid, exp: res.exp }]);
        setTimeout(() => setFloats((f) => f.filter((x) => x.id !== fid)), 1400);
        const lvBefore = levelForExp(before.stats.exp);
        const lvAfter = levelForExp(res.save.stats.exp);
        if (lvAfter > lvBefore) celebrate({ kind: 'level', level: lvAfter });
      }
      return res.exp;
    },
    [celebrate],
  );

  const resetAll = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY_SAVE);
    setSave(defaultSave());
  }, []);

  const replaceSave = useCallback((s: SaveData) => setSave(hydrateSave(s)), []);

  const value = useMemo(
    () => ({ save, update, award, toast, toasts, resetAll, replaceSave, fx, celebration, holdCelebrations, celebrate, dismissCelebration, floats, inSession: holds > 0 }),
    [save, update, award, toast, toasts, resetAll, replaceSave, fx, celebration, holdCelebrations, celebrate, dismissCelebration, floats, holds],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useGame(): GameCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useGame di luar GameProvider');
  return c;
}
