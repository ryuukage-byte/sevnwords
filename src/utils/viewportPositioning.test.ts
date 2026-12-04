import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const SRC = join(__dirname, '..');
const TSX = walk(SRC).filter((f) => f.endsWith('.tsx'));
const ALL = walk(SRC).filter((f) => /\.(tsx?)$/.test(f) && !f.endsWith('.test.ts'));

describe('viewport & positioning', () => {
  it('overlay layar penuh (fixed inset-0) hanya di ViewportPortal', () => {
    const bad = TSX.filter((f) => /fixed inset-0/.test(readFileSync(f, 'utf8')) && !f.endsWith('ViewportPortal.tsx')).map((f) => relative(SRC, f));
    expect(bad).toEqual([]);
  });
  it('kunci gulir body hanya lewat useBodyScrollLock', () => {
    const bad = ALL.filter((f) => /document\.body\.style\.overflow/.test(readFileSync(f, 'utf8')) && !f.endsWith('useBodyScrollLock.ts')).map((f) => relative(SRC, f));
    expect(bad).toEqual([]);
  });
  it('storage key hanya di storageKeys.ts dengan prefiks seq_', () => {
    const bad = ALL.filter((f) => /localStorage\.(get|set|remove)Item\(\s*['"`]/.test(readFileSync(f, 'utf8'))).map((f) => relative(SRC, f));
    expect(bad).toEqual([]);
    const keys = readFileSync(join(SRC, 'state/storageKeys.ts'), 'utf8').match(/'([^']+)'/g) ?? [];
    for (const k of keys) expect(k).toMatch(/^'seq_/);
  });
  it('EXP hanya lewat awardExp (tidak ada penambahan exp langsung di UI)', () => {
    const bad = TSX.filter((f) => /exp:\s*s\.stats\.exp\s*\+/.test(readFileSync(f, 'utf8'))).map((f) => relative(SRC, f));
    expect(bad).toEqual([]);
  });
});
