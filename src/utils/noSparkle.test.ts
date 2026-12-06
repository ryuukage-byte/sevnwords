import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** Aturan utama: tanpa sparkle di mana pun (ikon, emoji, animasi). */
export const SPARKLE_SYMBOLS = ['\u2728', '\u2726', '\u2727', '\u2734', '\u2735', '\u2747', '\u{1F31F}', '\u{1F4AB}', '\u{1F387}', '\u{1F386}', '\u{1FA84}'];
const ICON_PATTERN = /\b(Sparkle|Sparkles|WandSparkles)\b|['"]sparkles?['"]|twinkle|glitter/;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const ROOT = join(__dirname, '..');
const FILES = walk(ROOT).filter((f) => /\.(tsx?|css)$/.test(f) && !f.endsWith('noSparkle.test.ts'));

describe('noSparkle', () => {
  it('tidak ada simbol sparkle', () => {
    const bad = FILES.filter((f) => SPARKLE_SYMBOLS.some((s) => readFileSync(f, 'utf8').includes(s)));
    expect(bad).toEqual([]);
  });
  it('tidak ada ikon/animasi sparkle', () => {
    const bad = FILES.filter((f) => ICON_PATTERN.test(readFileSync(f, 'utf8')));
    expect(bad).toEqual([]);
  });
  it('konfeti hanya kertas persegi/bulat (tanpa bentuk bintang)', () => {
    const bad = FILES.filter((f) => /shapes\s*:[^\]]*['"]star['"]/.test(readFileSync(f, 'utf8')));
    expect(bad).toEqual([]);
  });
  it('tidak ada gradient dekoratif', () => {
    const bad = FILES.filter((f) => /bg-gradient-|linear-gradient|radial-gradient|conic-gradient/.test(readFileSync(f, 'utf8')));
    expect(bad).toEqual([]);
  });
});
