import { describe, expect, it } from 'vitest';
import { gradeSpelling, levenshtein, toUs } from './grade';

describe('gradeSpelling', () => {
  it('persis benar, tidak peka huruf besar/spasi', () => {
    expect(gradeSpelling('  Book ', 'book').correct).toBe(true);
  });
  it('menerima varian UK/US yang terdaftar', () => {
    const r = gradeSpelling('colour', 'color', ['color', 'colour']);
    expect(r.correct).toBe(true);
    expect(r.variantAccepted).toBe(true);
  });
  it('menerima varian UK/US dari aturan umum', () => {
    expect(gradeSpelling('travelled', 'traveled').correct).toBe(true);
    expect(gradeSpelling('centre', 'center').correct).toBe(true);
    expect(gradeSpelling('organise', 'organize').correct).toBe(true);
  });
  it('salah eja dinilai salah dengan diff per huruf', () => {
    const r = gradeSpelling('recomendation', 'recommendation');
    expect(r.correct).toBe(false);
    expect(r.nearMiss).toBe(true);
    expect(r.diff.filter((d) => d.mark === 'missing').map((d) => d.ch)).toEqual(['m']);
  });
  it('typo pada kata pendek bukan near miss', () => {
    expect(gradeSpelling('bok', 'book').nearMiss).toBe(false);
  });
  it('levenshtein', () => {
    expect(levenshtein('kitten', 'sitting')).toBe(3);
    expect(toUs('colour')).toBe('color');
  });
});
