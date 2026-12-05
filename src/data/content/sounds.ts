import type { SoundItem } from '../../types/content';

function s(x: Omit<SoundItem, 'reviewStatus'>): SoundItem {
  return { ...x, reviewStatus: 'machine' };
}

/** Fonem prioritas untuk penutur Indonesia (fixture MVP; target penuh 44 fonem). */
export const SOUNDS: SoundItem[] = [
  s({
    id: 's_i_short', ipa: 'ɪ', kind: 'short_vowel', nameId: '"i" pendek & santai', cefr: 'PRE_A1',
    howToId: 'Lidah sedikit lebih rendah dari /iː/, bibir rileks, bunyinya pendek.',
    spellings: [{ pattern: 'i', examples: ['sit', 'ship'] }, { pattern: 'y', examples: ['gym'] }, { pattern: 'e', examples: ['pretty'] }, { pattern: 'u', examples: ['busy'] }],
    minimalPairs: [
      { a: 'ship', b: 'sheep', ipaA: 'ʃɪp', ipaB: 'ʃiːp' },
      { a: 'live', b: 'leave', ipaA: 'lɪv', ipaB: 'liːv' },
      { a: 'fit', b: 'feet', ipaA: 'fɪt', ipaB: 'fiːt' },
      { a: 'sit', b: 'seat', ipaA: 'sɪt', ipaB: 'siːt' },
    ],
    indonesianTrapId: 'Sering disamakan dengan /iː/ panjang karena bahasa Indonesia hanya punya satu bunyi "i".',
  }),
  s({
    id: 's_i_long', ipa: 'iː', kind: 'long_vowel', nameId: '"i" panjang & tegang', cefr: 'PRE_A1',
    howToId: 'Bibir sedikit ditarik ke samping seperti tersenyum, bunyi ditahan lebih lama.',
    spellings: [{ pattern: 'ee', examples: ['see', 'sheep'] }, { pattern: 'ea', examples: ['eat', 'read'] }, { pattern: 'ie', examples: ['piece'] }],
    minimalPairs: [
      { a: 'sheep', b: 'ship', ipaA: 'ʃiːp', ipaB: 'ʃɪp' },
      { a: 'leave', b: 'live', ipaA: 'liːv', ipaB: 'lɪv' },
    ],
  }),
  s({
    id: 's_ae', ipa: 'æ', kind: 'short_vowel', nameId: '"a" lebar (antara a dan e)', cefr: 'PRE_A1',
    howToId: 'Buka mulut lebar seperti mengucap "a", tetapi lidah diposisikan seperti mengucap "e".',
    spellings: [{ pattern: 'a', examples: ['cat', 'happy', 'bad'] }],
    minimalPairs: [
      { a: 'bad', b: 'bed', ipaA: 'bæd', ipaB: 'bed' },
      { a: 'man', b: 'men', ipaA: 'mæn', ipaB: 'men' },
      { a: 'pan', b: 'pen', ipaA: 'pæn', ipaB: 'pen' },
    ],
    indonesianTrapId: 'Sering diucapkan /e/ atau /a/ biasa, sehingga bad terdengar seperti bed.',
  }),
  s({
    id: 's_u_short', ipa: 'ʊ', kind: 'short_vowel', nameId: '"u" pendek', cefr: 'PRE_A1',
    howToId: 'Bibir sedikit membulat dan rileks, bunyi pendek.',
    spellings: [{ pattern: 'oo', examples: ['book', 'foot', 'good'] }, { pattern: 'u', examples: ['full', 'put'] }],
    minimalPairs: [
      { a: 'full', b: 'fool', ipaA: 'fʊl', ipaB: 'fuːl' },
      { a: 'pull', b: 'pool', ipaA: 'pʊl', ipaB: 'puːl' },
    ],
  }),
  s({
    id: 's_schwa', ipa: 'ə', kind: 'short_vowel', nameId: 'schwa (vokal lemah)', cefr: 'A1',
    howToId: 'Bunyi "e" lemah seperti pada kata "senang". Muncul di suku kata tanpa tekanan.',
    spellings: [{ pattern: 'a', examples: ['about', 'banana'] }, { pattern: 'e', examples: ['taken'] }, { pattern: 'o', examples: ['today', 'computer'] }],
    indonesianTrapId: 'Penutur Indonesia cenderung membaca semua vokal dengan jelas sesuai tulisan; dalam bahasa Inggris vokal tanpa tekanan biasanya melemah menjadi /ə/.',
  }),
  s({
    id: 's_ei', ipa: 'eɪ', kind: 'diphthong', nameId: 'diftong "ei"', cefr: 'A1',
    howToId: 'Mulai dari /e/ lalu meluncur ke /ɪ/ dalam satu tarikan.',
    spellings: [{ pattern: 'a_e', examples: ['make', 'late'] }, { pattern: 'ay', examples: ['day', 'play'] }, { pattern: 'ai', examples: ['rain'] }],
    minimalPairs: [{ a: 'late', b: 'let', ipaA: 'leɪt', ipaB: 'let' }],
  }),
  s({
    id: 's_th_voiceless', ipa: 'θ', kind: 'consonant', nameId: 'th tak bersuara', cefr: 'PRE_A1',
    howToId: 'Letakkan ujung lidah di antara gigi atas dan bawah, lalu embuskan udara tanpa getaran pita suara.',
    spellings: [{ pattern: 'th', examples: ['think', 'three', 'thin'] }],
    minimalPairs: [
      { a: 'thin', b: 'tin', ipaA: 'θɪn', ipaB: 'tɪn' },
      { a: 'three', b: 'tree', ipaA: 'θriː', ipaB: 'triː' },
      { a: 'think', b: 'sink', ipaA: 'θɪŋk', ipaB: 'sɪŋk' },
    ],
    indonesianTrapId: 'Sering diucapkan /t/ ("tink") atau /s/ ("sink").',
  }),
  s({
    id: 's_th_voiced', ipa: 'ð', kind: 'consonant', nameId: 'th bersuara', cefr: 'PRE_A1',
    howToId: 'Posisi lidah sama dengan /θ/, tetapi pita suara bergetar.',
    spellings: [{ pattern: 'th', examples: ['the', 'they', 'mother'] }],
    minimalPairs: [
      { a: 'they', b: 'day', ipaA: 'ðeɪ', ipaB: 'deɪ' },
      { a: 'then', b: 'den', ipaA: 'ðen', ipaB: 'den' },
    ],
    indonesianTrapId: 'Sering diucapkan /d/ ("de" untuk the).',
  }),
  s({
    id: 's_v', ipa: 'v', kind: 'consonant', nameId: '"v" bersuara', cefr: 'PRE_A1',
    howToId: 'Gigi atas menyentuh bibir bawah, pita suara bergetar (beda dengan /f/ yang tanpa getaran).',
    spellings: [{ pattern: 'v', examples: ['very', 'live', 'van'] }],
    minimalPairs: [
      { a: 'van', b: 'fan', ipaA: 'væn', ipaB: 'fæn' },
      { a: 'very', b: 'berry', ipaA: 'ˈveri', ipaB: 'ˈberi' },
    ],
    indonesianTrapId: 'Sering diucapkan /f/ atau /p/ karena dalam bahasa Indonesia huruf v umumnya dibaca /f/.',
  }),
  s({
    id: 's_sh', ipa: 'ʃ', kind: 'consonant', nameId: '"sy"', cefr: 'PRE_A1',
    howToId: 'Bibir sedikit maju dan membulat, lidah agak ke belakang dibanding /s/; seperti "sy" pada "syarat".',
    spellings: [{ pattern: 'sh', examples: ['ship', 'she'] }, { pattern: 'ti', examples: ['information'] }, { pattern: 'ci', examples: ['special'] }],
    minimalPairs: [
      { a: 'she', b: 'see', ipaA: 'ʃiː', ipaB: 'siː' },
      { a: 'ship', b: 'sip', ipaA: 'ʃɪp', ipaB: 'sɪp' },
    ],
  }),
  s({
    id: 's_z', ipa: 'z', kind: 'consonant', nameId: '"z" bersuara', cefr: 'A1',
    howToId: 'Posisi seperti /s/ tetapi pita suara bergetar. Akhiran -s sering berbunyi /z/: dogs, goes.',
    spellings: [{ pattern: 'z', examples: ['zoo'] }, { pattern: 's', examples: ['is', 'busy', 'dogs'] }],
    minimalPairs: [{ a: 'zoo', b: 'sue', ipaA: 'zuː', ipaB: 'suː' }],
    indonesianTrapId: 'Akhiran -s bersuara sering dibaca /s/ tajam.',
  }),
];

export const SOUNDS_BY_ID: Record<string, SoundItem> = Object.fromEntries(SOUNDS.map((x) => [x.id, x]));

export const SOUND_KIND_LABEL: Record<SoundItem['kind'], string> = {
  short_vowel: 'Vokal pendek',
  long_vowel: 'Vokal panjang',
  diphthong: 'Diftong',
  consonant: 'Konsonan',
};
