import { describe, expect, it } from 'vitest';
import { search } from './search';

describe('search', () => {
  it('cari bahasa Inggris & Indonesia', () => {
    expect(search('book')[0].id).toBe('v_book_noun');
    expect(search('mahal')[0].id).toBe('v_expensive_adjective');
  });
  it('colour menemukan color', () => expect(search('colour')[0].id).toBe('v_color_noun'));
  it('went menemukan go', () => expect(search('went').some((h) => h.id === 'v_go_verb')).toBe(true));
  it('fitur bisa dicari', () => expect(search('recall').some((h) => h.kind === 'feature')).toBe(true));
});
