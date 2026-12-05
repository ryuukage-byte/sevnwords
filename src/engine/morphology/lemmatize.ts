import { IRREGULAR_COMPARATIVES, IRREGULAR_PLURALS, IRREGULAR_VERBS } from '../../data/morph/irregularVerbs';

/** Bentuk → lemma (kebalikan tabel tak beraturan + aturan reguler). */
const REVERSE = new Map<string, string>();
for (const [v1, v2, v3] of IRREGULAR_VERBS) {
  for (const f of [...v2.split('/'), ...v3.split('/')]) if (!REVERSE.has(f)) REVERSE.set(f, v1);
}
for (const [sg, pl] of Object.entries(IRREGULAR_PLURALS)) if (pl !== sg) REVERSE.set(pl, sg);
for (const [base, [c, s]] of Object.entries(IRREGULAR_COMPARATIVES)) {
  if (!REVERSE.has(c)) REVERSE.set(c, base);
  if (!REVERSE.has(s)) REVERSE.set(s, base);
}
// "better/best" lebih sering dari good daripada well
REVERSE.set('better', 'good');
REVERSE.set('best', 'good');
REVERSE.set('is', 'be'); REVERSE.set('am', 'be'); REVERSE.set('are', 'be');
REVERSE.set('was', 'be'); REVERSE.set('were', 'be'); REVERSE.set('has', 'have');
REVERSE.set('does', 'do');

/**
 * Lemmatizer sederhana. `known` (opsional) = kumpulan lemma yang dikenal, dipakai untuk memilih
 * kandidat terbaik dari aturan reguler.
 */
export function lemmatize(form: string, known?: Set<string>): string {
  const w = form.toLowerCase().trim();
  if (!w) return w;
  const irr = REVERSE.get(w);
  if (irr) return irr;
  if (known?.has(w)) return w;

  const candidates: string[] = [];
  const push = (c: string) => { if (c.length >= 2) candidates.push(c); };

  if (w.endsWith('ies') && w.length > 4) push(w.slice(0, -3) + 'y');
  if (w.endsWith('ied') && w.length > 4) push(w.slice(0, -3) + 'y');
  if (w.endsWith('ier') && w.length > 4) push(w.slice(0, -3) + 'y');
  if (w.endsWith('iest') && w.length > 5) push(w.slice(0, -4) + 'y');
  if (w.endsWith('ying')) push(w.slice(0, -4) + 'ie');
  for (const suf of ['ing', 'ed', 'est', 'er']) {
    if (w.endsWith(suf) && w.length > suf.length + 2) {
      const stem = w.slice(0, -suf.length);
      // konsonan ganda: stopped → stop
      if (stem.length > 2 && stem[stem.length - 1] === stem[stem.length - 2] && !'lsz'.includes(stem[stem.length - 1])) push(stem.slice(0, -1));
      if (stem.length > 2 && stem.endsWith('ll')) push(stem.slice(0, -1)); // travelled → travel
      push(stem + 'e');
      push(stem);
    }
  }
  if (w.endsWith('es') && /(s|x|z|ch|sh|o)es$/.test(w)) push(w.slice(0, -2));
  if (w.endsWith('s') && !w.endsWith('ss') && w.length > 3) push(w.slice(0, -1));

  if (known) {
    const hit = candidates.find((c) => known.has(c));
    if (hit) return hit;
  }
  return pickHeuristic(w, candidates);
}

function pickHeuristic(w: string, c: string[]): string {
  if (c.length === 0) return w;
  // aturan: bila stem berakhir pola yang butuh -e (mak, writ, us) pilih versi +e
  const withE = c.find((x) => x.endsWith('e') && /[^aeiou][aeiou][^aeiouwxy]e$/.test(x));
  const plain = c.find((x) => !x.endsWith('e'));
  if (withE && plain && withE.slice(0, -1) === plain) return withE;
  return c[0];
}
