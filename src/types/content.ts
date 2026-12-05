export type Cefr = 'PRE_A1' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type Accent = 'us' | 'uk';
export type ReviewStatus = 'draft' | 'machine' | 'reviewed';

export const CEFR_ORDER: Cefr[] = ['PRE_A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const CEFR_LABEL: Record<Cefr, string> = {
  PRE_A1: 'Pre-A1', A1: 'A1', A2: 'A2', B1: 'B1', B2: 'B2', C1: 'C1', C2: 'C2',
};
export const CEFR_NAME: Record<Cefr, string> = {
  PRE_A1: 'Sounds', A1: 'Starter', A2: 'Elementary', B1: 'Intermediate', B2: 'Upper Int.', C1: 'Advanced', C2: 'Mastery',
};

export interface SourceRef {
  id: string;
  license: string;
  ref?: string;
}

export interface Example {
  /** Kalimat Inggris; kata sasaran boleh ditandai [[...]] */
  en: string;
  id: string;
}

export type PartOfSpeech =
  | 'noun' | 'verb' | 'adjective' | 'adverb' | 'pronoun' | 'preposition' | 'conjunction'
  | 'determiner' | 'interjection' | 'phrasal_verb' | 'idiom' | 'phrase' | 'modal' | 'number';

export const POS_LABEL: Record<PartOfSpeech, string> = {
  noun: 'noun', verb: 'verb', adjective: 'adj', adverb: 'adv', pronoun: 'pron', preposition: 'prep',
  conjunction: 'conj', determiner: 'det', interjection: 'interj', phrasal_verb: 'phrasal verb',
  idiom: 'idiom', phrase: 'phrase', modal: 'modal', number: 'number',
};

export interface VocabItem {
  id: string;
  word: string;
  pos: PartOfSpeech;
  cefr: Cefr;
  freqRank?: number;
  ipa: { us: string; uk?: string };
  /** suku kata, dipisah titik: "ne.go.ti.ate" */
  syllableSplit?: string;
  stress?: number;
  syllables: number;
  spelling?: { us: string; uk: string };
  meaningId: string;
  noteId?: string;
  definitionEn?: string;
  forms?: {
    plural?: string; past?: string; pastParticiple?: string; ing?: string; thirdPerson?: string;
    comparative?: string; superlative?: string;
  };
  wordParts?: string[];
  family?: string[];
  collocations?: string[];
  examples: Example[];
  falseFriend?: { idWord: string; noteId: string };
  topics?: string[];
  irregularSpelling?: boolean;
  reviewStatus: ReviewStatus;
  sources: SourceRef[];
}

export interface GrammarItem {
  id: string;
  title: string;
  titleId: string;
  cefr: Cefr;
  category: string;
  formula: string;
  subFormulas?: { label: string; formula: string; example: Example }[];
  explanationId: string;
  whenToUse: string[];
  signalWords?: string[];
  examples: Example[];
  commonMistakesId?: { wrong: string; right: string; whyId: string }[];
  compareWith?: { id: string; noteId: string }[];
  prerequisites: string[];
  reviewStatus: ReviewStatus;
  sources: SourceRef[];
}

export interface WordPartItem {
  id: string;
  form: string;
  kind: 'prefix' | 'root' | 'suffix';
  variants?: string[];
  meaningId: string;
  origin?: 'latin' | 'greek' | 'old_english' | 'french' | 'other';
  originNoteId?: string;
  changesPos?: { from?: PartOfSpeech; to: PartOfSpeech };
  cefr: Cefr;
  /** contoh kata (teks); yang ada di Library ditautkan otomatis */
  exampleWords: { word: string; meaningId: string; split: string[] }[];
  reviewStatus: ReviewStatus;
  sources: SourceRef[];
}

export interface SoundItem {
  id: string;
  ipa: string;
  kind: 'short_vowel' | 'long_vowel' | 'diphthong' | 'consonant';
  nameId: string;
  howToId: string;
  spellings: { pattern: string; examples: string[] }[];
  minimalPairs?: { a: string; b: string; ipaA: string; ipaB: string }[];
  indonesianTrapId?: string;
  cefr: 'PRE_A1' | 'A1';
  reviewStatus: ReviewStatus;
}

export type QuestionKind =
  | 'vocab_meaning' | 'vocab_in_context' | 'grammar_gap' | 'error_spotting' | 'sentence_order'
  | 'word_form' | 'listening_mcq' | 'spelling' | 'minimal_pair';

export type TrapKind = 'false_friend' | 'tense' | 'article' | 'preposition' | 'agreement' | 'word_order' | 'spelling';

export interface QuestionItem {
  id: string;
  kind: QuestionKind;
  cefr: Cefr;
  instructionId?: string;
  prompt: string;
  options: string[];
  answer: number;
  explanationId: string;
  distractorNotesId?: string[];
  translationId?: string;
  trap?: TrapKind;
  targets: string[];
  reviewStatus: ReviewStatus;
  sources: SourceRef[];
}

export const OWN_SOURCE: SourceRef = { id: 'manual', license: 'own' };
