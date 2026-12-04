import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

describe('noCjk', () => {
  it('tidak ada aksara Jepang/CJK di src/', () => {
    const cjk = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uff66-\uff9f]/;
    const bad = walk(join(__dirname, '..')).filter((f) => /\.(tsx?|css|json)$/.test(f) && cjk.test(readFileSync(f, 'utf8')));
    expect(bad).toEqual([]);
  });
});
