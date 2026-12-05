import { IRREGULAR_COMPARATIVES, IRREGULAR_PLURALS, IRREGULAR_VERBS, UNCOUNTABLE } from '../../data/morph/irregularVerbs';

const VOWELS = 'aeiou';
const isVowel = (c: string | undefined) => !!c && VOWELS.includes(c);
const isConsonant = (c: string | undefined) => !!c && /[a-z]/.test(c) && !VOWELS.includes(c);

const VERB_TABLE = new Map(IRREGULAR_VERBS.map(([v1, v2, v3]) => [v1, { v2, v3 }]));

/** Kata kerja dua suku yang tekanannya di suku akhir (konsonan akhir digandakan). */
const FINAL_STRESS = new Set(['admit', 'begin', 'commit', 'control', 'forget', 'occur', 'prefer', 'refer', 'regret', 'permit', 'submit', 'transfer', 'upset', 'omit', 'equip', 'patrol', 'compel', 'expel', 'propel', 'rebel']);
/** Kata kerja dua suku bertekanan di depan yang berakhiran -l: US tidak menggandakan, UK menggandakan. */
const UK_DOUBLE_L = new Set(['travel', 'cancel', 'label', 'level', 'model', 'signal', 'quarrel', 'marvel', 'fuel', 'dial', 'total', 'counsel', 'channel', 'tunnel']);

export type Variant = 'us' | 'uk';

function firstVariant(s: string, variant: Variant): string {
  const parts = s.split('/');
  if (parts.length === 1) return s;
  return variant === 'uk' ? parts[parts.length - 1] : parts[0];
}

/** Apakah suku kata terakhir berpola konsonan-vokal-konsonan (CVC) yang menggandakan konsonan? */
function shouldDouble(word: string): boolean {
  const w = word.toLowerCase();
  if (w.length < 3) return false;
  const [a, b, c] = [w[w.length - 3], w[w.length - 2], w[w.length - 1]];
  if (!(isConsonant(a) && isVowel(b) && isConsonant(c))) return false;
  if ('wxy'.includes(c)) return false;
  // hitung kelompok vokal (perkiraan jumlah suku kata)
  const groups = w.match(/[aeiouy]+/g)?.length ?? 1;
  if (groups === 1) return true;
  return FINAL_STRESS.has(w);
}

function withSuffix(base: string, suffix: 'ed' | 'ing' | 'er' | 'est', variant: Variant = 'us'): string {
  const w = base.toLowerCase();
  if (suffix === 'ing') {
    if (w.endsWith('ie')) return w.slice(0, -2) + 'ying';
    if (w.endsWith('ee') || w.endsWith('ye') || w.endsWith('oe')) return w + 'ing';
    if (w.endsWith('e') && w.length > 2) return w.slice(0, -1) + 'ing';
  } else {
    // ed / er / est
    if (w.endsWith('e')) return w + suffix.slice(1);
    if (w.endsWith('y') && isConsonant(w[w.length - 2])) return w.slice(0, -1) + 'i' + suffix;
  }
  if (w.endsWith('c') && (suffix === 'ed' || suffix === 'ing') && isVowel(w[w.length - 2])) {
    // panic → panicked, picnic → picnicking
    return w + 'k' + suffix;
  }
  if (variant === 'uk' && (suffix === 'ed' || suffix === 'ing') && UK_DOUBLE_L.has(w)) return w + 'l' + suffix;
  if (shouldDouble(w)) return w + w[w.length - 1] + suffix;
  return w + suffix;
}

export function thirdPerson(verb: string): string {
  const w = verb.toLowerCase();
  if (w === 'be') return 'is';
  if (w === 'have') return 'has';
  if (w === 'do') return 'does';
  if (w === 'go') return 'goes';
  if (/(s|x|z|ch|sh|o)$/.test(w)) return w + 'es';
  if (w.endsWith('y') && isConsonant(w[w.length - 2])) return w.slice(0, -1) + 'ies';
  return w + 's';
}

export function pastTense(verb: string, variant: Variant = 'us'): string {
  const w = verb.toLowerCase();
  const irr = VERB_TABLE.get(w);
  if (irr) return firstVariant(irr.v2, variant);
  return withSuffix(w, 'ed', variant);
}

export function pastParticiple(verb: string, variant: Variant = 'us'): string {
  const w = verb.toLowerCase();
  const irr = VERB_TABLE.get(w);
  if (irr) return firstVariant(irr.v3, variant);
  return withSuffix(w, 'ed', variant);
}

export function ingForm(verb: string, variant: Variant = 'us'): string {
  const w = verb.toLowerCase();
  if (w === 'be') return 'being';
  return withSuffix(w, 'ing', variant);
}

export function isIrregularVerb(verb: string): boolean {
  return VERB_TABLE.has(verb.toLowerCase());
}

export function pluralize(noun: string): string {
  const w = noun.toLowerCase();
  if (UNCOUNTABLE.has(w)) return w;
  if (IRREGULAR_PLURALS[w]) return IRREGULAR_PLURALS[w];
  if (/(s|x|z|ch|sh)$/.test(w)) return w + 'es';
  if (w.endsWith('y') && isConsonant(w[w.length - 2])) return w.slice(0, -1) + 'ies';
  return w + 's';
}

export function isUncountable(noun: string): boolean {
  return UNCOUNTABLE.has(noun.toLowerCase());
}

/** Jumlah suku kata (perkiraan dari ejaan). */
export function estimateSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  let groups = w.match(/[aeiouy]+/g)?.length ?? 0;
  if (w.endsWith('e') && !w.endsWith('le') && !w.endsWith('ee') && groups > 1) groups -= 1;
  return Math.max(1, groups);
}

export function comparative(adj: string): string {
  const w = adj.toLowerCase();
  if (IRREGULAR_COMPARATIVES[w]) return IRREGULAR_COMPARATIVES[w][0];
  const syl = estimateSyllables(w);
  if (syl === 1 || (syl === 2 && w.endsWith('y'))) return withSuffix(w, 'er');
  return `more ${w}`;
}

export function superlative(adj: string): string {
  const w = adj.toLowerCase();
  if (IRREGULAR_COMPARATIVES[w]) return IRREGULAR_COMPARATIVES[w][1];
  const syl = estimateSyllables(w);
  if (syl === 1 || (syl === 2 && w.endsWith('y'))) return withSuffix(w, 'est');
  return `most ${w}`;
}

export function irregularVerbList(): { v1: string; v2: string; v3: string }[] {
  return IRREGULAR_VERBS.map(([v1, v2, v3]) => ({ v1, v2, v3 }));
}
