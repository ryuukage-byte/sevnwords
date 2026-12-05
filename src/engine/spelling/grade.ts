/** Penilaian jawaban ejaan: persis, varian UK/US diterima, diff per huruf. */

export type LetterMark = 'ok' | 'wrong' | 'missing' | 'extra';

export interface SpellingResult {
  correct: boolean;
  /** benar tapi memakai varian aksen lain (mis. colour vs color) */
  variantAccepted: boolean;
  /** hampir benar (jarak edit 1 untuk kata ≥ 6 huruf) — hanya dipakai di mode latihan */
  nearMiss: boolean;
  distance: number;
  diff: { ch: string; mark: LetterMark }[];
}

const UK_US_PAIRS: [RegExp, string][] = [
  [/our\b/g, 'or'], // colour → color
  [/re\b/g, 'er'], // centre → center
  [/ise\b/g, 'ize'], // organise → organize
  [/ised\b/g, 'ized'],
  [/ising\b/g, 'izing'],
  [/isation\b/g, 'ization'],
  [/ogue\b/g, 'og'], // catalogue → catalog
  [/lled\b/g, 'led'], // travelled → traveled
  [/lling\b/g, 'ling'],
  [/ence\b/g, 'ense'], // defence → defense
];

export function normalize(s: string): string {
  return s.trim().toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').replace(/[.!?]+$/, '');
}

/** Bentuk US dari ejaan (perkiraan aturan umum). */
export function toUs(s: string): string {
  let out = normalize(s);
  for (const [re, rep] of UK_US_PAIRS) out = out.replace(re, rep);
  return out;
}

export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

/** Penyelarasan huruf (untuk umpan balik per huruf). */
export function letterDiff(input: string, target: string): { ch: string; mark: LetterMark }[] {
  const a = input;
  const b = target;
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  const out: { ch: string; mark: LetterMark }[] = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) {
      out.push({ ch: b[j - 1], mark: a[i - 1] === b[j - 1] ? 'ok' : 'wrong' });
      i--; j--;
    } else if (j > 0 && dp[i][j] === dp[i][j - 1] + 1) {
      out.push({ ch: b[j - 1], mark: 'missing' });
      j--;
    } else {
      out.push({ ch: a[i - 1], mark: 'extra' });
      i--;
    }
  }
  return out.reverse();
}

export function gradeSpelling(input: string, target: string, accepted: string[] = []): SpellingResult {
  const a = normalize(input);
  const t = normalize(target);
  const all = [t, ...accepted.map(normalize)];
  if (all.includes(a)) {
    return { correct: true, variantAccepted: a !== t, nearMiss: false, distance: 0, diff: [...t].map((ch) => ({ ch, mark: 'ok' as const })) };
  }
  if (a && all.some((x) => toUs(x) === toUs(a))) {
    return { correct: true, variantAccepted: true, nearMiss: false, distance: 0, diff: [...a].map((ch) => ({ ch, mark: 'ok' as const })) };
  }
  const distance = levenshtein(a, t);
  return { correct: false, variantAccepted: false, nearMiss: t.length >= 6 && distance === 1, distance, diff: letterDiff(a, t) };
}
