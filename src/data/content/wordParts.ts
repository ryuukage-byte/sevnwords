import type { WordPartItem } from '../../types/content';
import { OWN_SOURCE } from '../../types/content';

type Ex = [word: string, meaningId: string, split: string[]];

function wp(
  id: string,
  form: string,
  kind: WordPartItem['kind'],
  meaningId: string,
  cefr: WordPartItem['cefr'],
  examples: Ex[],
  extra: Partial<WordPartItem> = {},
): WordPartItem {
  return {
    id,
    form,
    kind,
    meaningId,
    cefr,
    exampleWords: examples.map(([word, m, split]) => ({ word, meaningId: m, split })),
    reviewStatus: 'machine',
    sources: [OWN_SOURCE],
    ...extra,
  };
}

/** Morfem yang produktif dan transparan bagi pelajar (fixture MVP). */
export const WORD_PARTS: WordPartItem[] = [
  // ── Prefiks ──
  wp('wp_un', 'un-', 'prefix', 'tidak; kebalikan dari', 'A2', [
    ['unhappy', 'tidak bahagia', ['un', 'happy']],
    ['unbelievable', 'sulit dipercaya', ['un', 'believ', 'able']],
    ['unlock', 'membuka kunci', ['un', 'lock']],
    ['unknown', 'tidak dikenal', ['un', 'known']],
  ], { origin: 'old_english' }),
  wp('wp_re', 're-', 'prefix', 'lagi, kembali', 'A2', [
    ['rewrite', 'menulis ulang', ['re', 'write']],
    ['replay', 'memutar ulang', ['re', 'play']],
    ['return', 'kembali', ['re', 'turn']],
    ['rebuild', 'membangun kembali', ['re', 'build']],
  ], { origin: 'latin', originNoteId: 'Latin re- "kembali, lagi".' }),
  wp('wp_pre', 'pre-', 'prefix', 'sebelum', 'A2', [
    ['preview', 'melihat lebih dulu', ['pre', 'view']],
    ['predict', 'meramalkan', ['pre', 'dict']],
    ['prepare', 'menyiapkan', ['pre', 'pare']],
    ['prehistoric', 'prasejarah', ['pre', 'historic']],
  ], { origin: 'latin', originNoteId: 'Latin prae "di depan, sebelum".' }),
  wp('wp_dis', 'dis-', 'prefix', 'tidak; kebalikan; memisahkan', 'B1', [
    ['disagree', 'tidak setuju', ['dis', 'agree']],
    ['dislike', 'tidak suka', ['dis', 'like']],
    ['disappear', 'menghilang', ['dis', 'appear']],
  ], { origin: 'latin' }),
  wp('wp_in', 'in-', 'prefix', 'tidak', 'B1', [
    ['impossible', 'mustahil', ['im', 'possible']],
    ['incorrect', 'tidak benar', ['in', 'correct']],
    ['illegal', 'ilegal', ['il', 'legal']],
    ['irregular', 'tidak beraturan', ['ir', 'regular']],
  ], { origin: 'latin', variants: ['im-', 'il-', 'ir-'], originNoteId: 'Berubah bentuk mengikuti huruf sesudahnya: im- sebelum p/b/m, il- sebelum l, ir- sebelum r.' }),
  wp('wp_mis', 'mis-', 'prefix', 'salah, keliru', 'B1', [
    ['misunderstand', 'salah paham', ['mis', 'understand']],
    ['mistake', 'kesalahan', ['mis', 'take']],
    ['misspell', 'salah eja', ['mis', 'spell']],
  ], { origin: 'old_english' }),
  // ── Akar ──
  wp('wp_dict', 'dict', 'root', 'berkata, mengucapkan', 'B1', [
    ['dictionary', 'kamus', ['dict', 'ion', 'ary']],
    ['predict', 'meramalkan', ['pre', 'dict']],
    ['contradict', 'membantah', ['contra', 'dict']],
  ], { origin: 'latin', originNoteId: 'Latin dicere, dictus "berkata".' }),
  wp('wp_port', 'port', 'root', 'membawa', 'B1', [
    ['transport', 'mengangkut', ['trans', 'port']],
    ['import', 'mengimpor', ['im', 'port']],
    ['export', 'mengekspor', ['ex', 'port']],
    ['portable', 'mudah dibawa', ['port', 'able']],
  ], { origin: 'latin', originNoteId: 'Latin portare "membawa". (airport memakai port "pelabuhan", kerabat kata yang sama.)' }),
  wp('wp_spect', 'spect', 'root', 'melihat', 'B1', [
    ['inspect', 'memeriksa', ['in', 'spect']],
    ['respect', 'menghormati', ['re', 'spect']],
    ['spectator', 'penonton', ['spect', 'ator']],
  ], { origin: 'latin', originNoteId: 'Latin specere "melihat".' }),
  wp('wp_view', 'view', 'root', 'lihat; pandangan', 'A2', [
    ['preview', 'pratinjau', ['pre', 'view']],
    ['review', 'meninjau ulang', ['re', 'view']],
    ['interview', 'wawancara', ['inter', 'view']],
  ], { origin: 'french', originNoteId: 'Prancis Kuno veue "pandangan", dari voir "melihat".' }),
  // ── Sufiks ──
  wp('wp_er', '-er', 'suffix', 'orang/alat yang melakukan', 'A1', [
    ['teacher', 'guru', ['teach', 'er']],
    ['player', 'pemain', ['play', 'er']],
    ['computer', 'komputer', ['comput', 'er']],
  ], { origin: 'old_english', changesPos: { from: 'verb', to: 'noun' } }),
  wp('wp_ful', '-ful', 'suffix', 'penuh dengan', 'A2', [
    ['beautiful', 'indah', ['beauti', 'ful']],
    ['careful', 'hati-hati', ['care', 'ful']],
    ['helpful', 'suka menolong', ['help', 'ful']],
  ], { origin: 'old_english', changesPos: { from: 'noun', to: 'adjective' } }),
  wp('wp_less', '-less', 'suffix', 'tanpa', 'A2', [
    ['careless', 'ceroboh', ['care', 'less']],
    ['homeless', 'tunawisma', ['home', 'less']],
    ['useless', 'tidak berguna', ['use', 'less']],
  ], { origin: 'old_english', changesPos: { from: 'noun', to: 'adjective' } }),
  wp('wp_ness', '-ness', 'suffix', 'keadaan/sifat (membentuk kata benda)', 'B1', [
    ['kindness', 'kebaikan', ['kind', 'ness']],
    ['happiness', 'kebahagiaan', ['happi', 'ness']],
    ['darkness', 'kegelapan', ['dark', 'ness']],
  ], { origin: 'old_english', changesPos: { from: 'adjective', to: 'noun' } }),
  wp('wp_able', '-able', 'suffix', 'bisa di-…', 'B1', [
    ['comfortable', 'nyaman', ['comfort', 'able']],
    ['readable', 'mudah dibaca', ['read', 'able']],
    ['washable', 'bisa dicuci', ['wash', 'able']],
  ], { origin: 'latin', variants: ['-ible'], changesPos: { from: 'verb', to: 'adjective' } }),
  wp('wp_tion', '-tion', 'suffix', 'tindakan/hasil (membentuk kata benda)', 'A2', [
    ['information', 'informasi', ['inform', 'ation']],
    ['decision', 'keputusan', ['deci', 'sion']],
    ['preparation', 'persiapan', ['prepar', 'ation']],
  ], { origin: 'latin', variants: ['-sion', '-ation'], changesPos: { from: 'verb', to: 'noun' } }),
  wp('wp_ly', '-ly', 'suffix', 'dengan cara … (membentuk kata keterangan)', 'A1', [
    ['quickly', 'dengan cepat', ['quick', 'ly']],
    ['usually', 'biasanya', ['usual', 'ly']],
    ['actually', 'sebenarnya', ['actual', 'ly']],
  ], { origin: 'old_english', changesPos: { from: 'adjective', to: 'adverb' } }),
];

export const WORD_PARTS_BY_ID: Record<string, WordPartItem> = Object.fromEntries(WORD_PARTS.map((x) => [x.id, x]));
