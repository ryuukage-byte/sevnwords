/**
 * Generator latihan yang DINILAI SISTEM untuk setiap jenis materi.
 * Dipakai Recall, Tower, misi, Notebook, dan Arcade.
 */
import { GRAMMAR_BY_ID, QUESTIONS, SOUNDS_BY_ID, VOCAB, VOCAB_BY_ID, WORD_PARTS, WORD_PARTS_BY_ID } from '../data/content';
import type { Accent, QuestionItem, VocabItem } from '../types/content';
import { type Rng, pick, sample, shuffle } from '../utils/random';

export interface McqExercise {
  type: 'mcq';
  itemId: string;
  /** label mode, mis. "Arti kata", "Grammar" */
  mode: string;
  instruction: string;
  prompt: string;
  promptIsEnglish: boolean;
  /** teks yang dibacakan (listening / minimal pair) */
  audio?: string;
  hidePrompt?: boolean;
  options: string[];
  answer: number;
  explanation?: string;
  questionId?: string;
}

export interface SpellingExercise {
  type: 'spelling';
  itemId: string;
  mode: string;
  instruction: string;
  target: string;
  accepted: string[];
  hint: string;
  ipa?: string;
  audio: string;
}

export type Exercise = McqExercise | SpellingExercise;

export function displayWord(v: VocabItem, accent: Accent): string {
  if (v.spelling) return accent === 'uk' ? v.spelling.uk : v.spelling.us;
  return v.word;
}

export function acceptedSpellings(v: VocabItem): string[] {
  return v.spelling ? [v.spelling.us, v.spelling.uk] : [v.word];
}

export function stripMarks(s: string): string {
  return s.replace(/\[\[|\]\]/g, '');
}

function mcqFromQuestion(q: QuestionItem, itemId: string, rng: Rng): McqExercise {
  const order = shuffle(q.options.map((_, i) => i), rng);
  return {
    type: 'mcq', itemId, mode: modeLabel(q.kind), instruction: q.instructionId ?? 'Pilih jawaban yang tepat',
    prompt: q.prompt, promptIsEnglish: q.kind !== 'vocab_meaning' ? true : true,
    options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer), explanation: q.explanationId, questionId: q.id,
  };
}

function modeLabel(kind: QuestionItem['kind']): string {
  switch (kind) {
    case 'grammar_gap': return 'Grammar';
    case 'error_spotting': return 'Cari kesalahan';
    case 'word_form': return 'Bentuk kata';
    case 'vocab_in_context': return 'Kata dalam konteks';
    case 'vocab_meaning': return 'Arti kata';
    default: return 'Soal';
  }
}

function distractorMeanings(v: VocabItem, rng: Rng): string[] {
  const pool = VOCAB.filter((x) => x.id !== v.id && x.meaningId !== v.meaningId && x.pos === v.pos);
  const pool2 = pool.length >= 3 ? pool : VOCAB.filter((x) => x.id !== v.id && x.meaningId !== v.meaningId);
  return sample(pool2, 3, rng).map((x) => x.meaningId);
}

function distractorWords(v: VocabItem, accent: Accent, rng: Rng): string[] {
  const pool = VOCAB.filter((x) => x.id !== v.id && x.word !== v.word && x.pos === v.pos);
  const pool2 = pool.length >= 3 ? pool : VOCAB.filter((x) => x.id !== v.id && x.word !== v.word);
  return sample(pool2, 3, rng).map((x) => displayWord(x, accent));
}

export type VocabMode = 'meaning' | 'reverse' | 'listening' | 'spelling' | 'question';

export function vocabExercise(v: VocabItem, mode: VocabMode, accent: Accent, rng: Rng): Exercise {
  const word = displayWord(v, accent);
  if (mode === 'spelling') {
    return {
      type: 'spelling', itemId: v.id, mode: 'Spelling', instruction: 'Dengar & ketik ejaannya',
      target: word, accepted: acceptedSpellings(v), hint: `${v.meaningId} · ${v.pos.replace('_', ' ')}`,
      ipa: accent === 'uk' ? v.ipa.uk ?? v.ipa.us : v.ipa.us, audio: word,
    };
  }
  if (mode === 'question') {
    const qs = QUESTIONS.filter((q) => q.targets.includes(v.id));
    if (qs.length) return mcqFromQuestion(pick(qs, rng), v.id, rng);
    mode = 'meaning';
  }
  if (mode === 'reverse') {
    const opts = shuffle([word, ...distractorWords(v, accent, rng)], rng);
    return { type: 'mcq', itemId: v.id, mode: 'Indonesia → Inggris', instruction: 'Pilih kata Inggrisnya', prompt: v.meaningId, promptIsEnglish: false, options: opts, answer: opts.indexOf(word) };
  }
  const opts = shuffle([v.meaningId, ...distractorMeanings(v, rng)], rng);
  if (mode === 'listening') {
    return { type: 'mcq', itemId: v.id, mode: 'Listening', instruction: 'Dengar, lalu pilih artinya', prompt: word, promptIsEnglish: true, audio: word, hidePrompt: true, options: opts, answer: opts.indexOf(v.meaningId) };
  }
  return { type: 'mcq', itemId: v.id, mode: 'Arti kata', instruction: 'Pilih arti yang tepat', prompt: word, promptIsEnglish: true, audio: word, options: opts, answer: opts.indexOf(v.meaningId) };
}

export function grammarExercise(id: string, rng: Rng): Exercise | null {
  const qs = QUESTIONS.filter((q) => q.targets.includes(id));
  if (!qs.length) return null;
  return mcqFromQuestion(pick(qs, rng), id, rng);
}

export function wordPartExercise(id: string, rng: Rng): Exercise | null {
  const wp = WORD_PARTS_BY_ID[id];
  if (!wp) return null;
  if (rng() < 0.5 && wp.exampleWords.length) {
    // contoh kata → bagian mana yang berarti …
    const ex = pick(wp.exampleWords, rng);
    const others = sample(WORD_PARTS.filter((x) => x.id !== id && !ex.split.includes(x.form.replace(/-/g, ''))), 3, rng).map((x) => x.meaningId);
    const opts = shuffle([wp.meaningId, ...others], rng);
    return { type: 'mcq', itemId: id, mode: 'Word Parts', instruction: `Apa arti bagian "${wp.form}" pada kata ${ex.word}?`, prompt: ex.word, promptIsEnglish: true, options: opts, answer: opts.indexOf(wp.meaningId) };
  }
  const others = sample(WORD_PARTS.filter((x) => x.id !== id && x.meaningId !== wp.meaningId), 3, rng).map((x) => x.meaningId);
  const opts = shuffle([wp.meaningId, ...others], rng);
  return { type: 'mcq', itemId: id, mode: 'Word Parts', instruction: 'Pilih arti bagian kata ini', prompt: wp.form, promptIsEnglish: true, options: opts, answer: opts.indexOf(wp.meaningId) };
}

export function soundExercise(id: string, rng: Rng): Exercise | null {
  const s = SOUNDS_BY_ID[id];
  if (!s) return null;
  if (s.minimalPairs?.length) {
    const pair = pick(s.minimalPairs, rng);
    // putar kata dengan bunyi target (a), pilih di antara pasangan minimal
    const opts = shuffle([pair.a, pair.b], rng);
    return {
      type: 'mcq', itemId: id, mode: 'Minimal Pair', instruction: 'Dengar, lalu pilih kata yang diucapkan', prompt: pair.a, promptIsEnglish: true,
      audio: pair.a, hidePrompt: true, options: opts, answer: opts.indexOf(pair.a),
      explanation: `${pair.a} /${pair.ipaA}/ vs ${pair.b} /${pair.ipaB}/`,
    };
  }
  const others = sample(Object.values(SOUNDS_BY_ID).filter((x) => x.id !== id), 3, rng).map((x) => x.nameId);
  const opts = shuffle([s.nameId, ...others], rng);
  return { type: 'mcq', itemId: id, mode: 'Sounds', instruction: 'Simbol IPA ini adalah bunyi…', prompt: `/${s.ipa}/`, promptIsEnglish: false, options: opts, answer: opts.indexOf(s.nameId), explanation: s.howToId };
}

export interface ExerciseOptions {
  accent: Accent;
  rng?: Rng;
  /** larang spelling (mis. di Tower) */
  noSpelling?: boolean;
  preferVocabMode?: VocabMode;
}

/** Latihan untuk satu materi. Untuk vocab, mode dipilih berdasarkan tahap SRS. */
export function exerciseFor(id: string, stage: number, opts: ExerciseOptions): Exercise | null {
  const rng = opts.rng ?? Math.random;
  const v = VOCAB_BY_ID[id];
  if (v) {
    if (opts.preferVocabMode) return vocabExercise(v, opts.preferVocabMode, opts.accent, rng);
    const canSpell = !opts.noSpelling && !v.word.includes(' ') && v.pos !== 'phrasal_verb';
    const modes: VocabMode[] = stage <= 1 ? ['meaning', 'meaning', 'listening'] : stage <= 3 ? ['meaning', 'reverse', 'listening', 'question'] : ['reverse', 'listening', 'question'];
    if (canSpell && stage >= 1) modes.push('spelling', 'spelling');
    return vocabExercise(v, pick(modes, rng), opts.accent, rng);
  }
  if (GRAMMAR_BY_ID[id]) return grammarExercise(id, rng);
  if (WORD_PARTS_BY_ID[id]) return wordPartExercise(id, rng);
  if (SOUNDS_BY_ID[id]) return soundExercise(id, rng);
  return null;
}

/** Soal bank sebagai latihan. */
export function exerciseFromQuestion(q: QuestionItem, rng: Rng = Math.random): McqExercise {
  return mcqFromQuestion(q, q.targets[0] ?? q.id, rng);
}
