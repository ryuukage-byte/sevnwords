import { describe, expect, it } from 'vitest';
import { lemmatize } from './lemmatize';

const CASES: [string, string][] = [
  ['studies', 'study'], ['studied', 'study'], ['went', 'go'], ['gone', 'go'], ['better', 'good'], ['best', 'good'],
  ['children', 'child'], ['mice', 'mouse'], ['feet', 'foot'], ['taught', 'teach'], ['written', 'write'],
  ['stopped', 'stop'], ['running', 'run'], ['making', 'make'], ['was', 'be'], ['is', 'be'], ['has', 'have'],
  ['books', 'book'], ['watches', 'watch'], ['happier', 'happy'], ['biggest', 'big'], ['travelled', 'travel'],
  ['lying', 'lie'], ['decided', 'decide'],
];

describe('lemmatize', () => {
  for (const [form, lemma] of CASES) it(`${form} → ${lemma}`, () => expect(lemmatize(form)).toBe(lemma));
  it('memakai daftar kata yang dikenal', () => {
    expect(lemmatize('hoped', new Set(['hope']))).toBe('hope');
    expect(lemmatize('hopped', new Set(['hop']))).toBe('hop');
  });
});
