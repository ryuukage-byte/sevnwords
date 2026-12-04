import type { Example, GrammarItem } from '../../types/content';
import { OWN_SOURCE } from '../../types/content';

const ex = (en: string, id: string): Example => ({ en, id });

function g(x: Omit<GrammarItem, 'reviewStatus' | 'sources'>): GrammarItem {
  return { ...x, reviewStatus: 'machine', sources: [OWN_SOURCE] };
}

/** Grammar inti A1–B1 (fixture MVP). Urutan belajar mengikuti `prerequisites`. */
export const GRAMMAR: GrammarItem[] = [
  g({
    id: 'g_to_be', title: 'To be (am / is / are)', titleId: 'Kata kerja "to be" (adalah/sedang/berada)', cefr: 'A1', category: 'Dasar',
    formula: 'S + am/is/are + noun/adj/tempat',
    subFormulas: [
      { label: 'Positif', formula: 'S + am/is/are + …', example: ex('She [[is]] a nurse.', 'Dia seorang perawat.') },
      { label: 'Negatif', formula: 'S + am/is/are + not + …', example: ex('I [[am not]] tired.', 'Saya tidak lelah.') },
      { label: 'Tanya', formula: 'Am/Is/Are + S + …?', example: ex('[[Are]] you ready?', 'Kamu sudah siap?') },
    ],
    explanationId: 'Bahasa Indonesia sering tidak memakai kata kerja di kalimat seperti "Saya lapar". Bahasa Inggris WAJIB memakai to be: I am hungry. Pakai am untuk I, is untuk he/she/it, are untuk you/we/they.',
    whenToUse: ['Menyebut identitas atau pekerjaan', 'Menyebut sifat atau keadaan', 'Menyebut tempat'],
    examples: [ex('We [[are]] from Indonesia.', 'Kami dari Indonesia.'), ex('The book [[is]] on the table.', 'Bukunya ada di atas meja.')],
    commonMistakesId: [
      { wrong: 'I hungry.', right: 'I am hungry.', whyId: 'Kalimat dengan kata sifat tetap butuh to be.' },
      { wrong: 'She are my sister.', right: 'She is my sister.', whyId: 'Subjek orang ketiga tunggal (she) memakai is.' },
    ],
    prerequisites: [],
  }),
  g({
    id: 'g_articles', title: 'Articles: a / an / the', titleId: 'Kata sandang', cefr: 'A1', category: 'Kata benda',
    formula: 'a + bunyi konsonan · an + bunyi vokal · the + benda tertentu',
    explanationId: 'Kata benda tunggal yang bisa dihitung hampir selalu butuh kata sandang. a/an = "sebuah/seorang" (belum spesifik), the = "itu" (sudah jelas yang mana). Pilihan a/an mengikuti BUNYI, bukan huruf: an hour, a university.',
    whenToUse: ['a/an: menyebut sesuatu pertama kali atau pekerjaan', 'the: benda yang sudah disebut atau hanya ada satu'],
    signalWords: ['a', 'an', 'the'],
    examples: [ex('I saw [[a]] cat. [[The]] cat was black.', 'Saya melihat seekor kucing. Kucing itu hitam.'), ex('She is [[an]] engineer.', 'Dia seorang insinyur.')],
    commonMistakesId: [
      { wrong: 'He is teacher.', right: 'He is a teacher.', whyId: 'Pekerjaan dengan kata benda tunggal butuh a/an.' },
      { wrong: 'a hour', right: 'an hour', whyId: 'Huruf h tidak dibaca, jadi bunyinya diawali vokal.' },
    ],
    prerequisites: ['g_to_be'],
  }),
  g({
    id: 'g_plural_nouns', title: 'Plural nouns', titleId: 'Kata benda jamak', cefr: 'A1', category: 'Kata benda',
    formula: 'noun + -s / -es · bentuk tak beraturan (child → children)',
    explanationId: 'Bahasa Indonesia mengulang kata (buku-buku) atau memakai "banyak"; bahasa Inggris menambah -s/-es, bahkan setelah angka: two books. Beberapa kata tidak beraturan: man → men, foot → feet. Kata tak terhitung (information, water) tidak dijamakkan.',
    whenToUse: ['Lebih dari satu benda', 'Setelah angka ≥ 2, many, a few, some'],
    examples: [ex('I have two [[cats]].', 'Saya punya dua kucing.'), ex('Three [[children]] are playing.', 'Tiga anak sedang bermain.')],
    commonMistakesId: [
      { wrong: 'two book', right: 'two books', whyId: 'Setelah angka jamak, kata benda tetap ditambah -s.' },
      { wrong: 'many informations', right: 'a lot of information', whyId: 'information tak terhitung.' },
    ],
    prerequisites: ['g_articles'],
  }),
  g({
    id: 'g_there_is_are', title: 'There is / There are', titleId: 'Ada (keberadaan)', cefr: 'A1', category: 'Dasar',
    formula: 'There is + benda tunggal · There are + benda jamak',
    explanationId: 'Untuk mengatakan "ada" sesuatu di suatu tempat, jangan pakai "have" — pakai there is/are.',
    whenToUse: ['Menyatakan keberadaan sesuatu'],
    examples: [ex('[[There is]] a bank near here.', 'Ada bank di dekat sini.'), ex('[[There are]] five people in my family.', 'Ada lima orang di keluarga saya.')],
    commonMistakesId: [{ wrong: 'In my house have a garden.', right: 'There is a garden in my house.', whyId: '"Ada" = there is/are, bukan have.' }],
    prerequisites: ['g_plural_nouns'],
  }),
  g({
    id: 'g_present_simple', title: 'Present Simple', titleId: 'Kebiasaan & fakta', cefr: 'A1', category: 'Tenses',
    formula: 'S + V1 (+s/es untuk he/she/it)',
    subFormulas: [
      { label: 'Positif', formula: 'S + V1(s/es)', example: ex('She [[works]] in a bank.', 'Dia bekerja di bank.') },
      { label: 'Negatif', formula: 'S + do/does + not + V1', example: ex('He [[doesn\'t like]] coffee.', 'Dia tidak suka kopi.') },
      { label: 'Tanya', formula: 'Do/Does + S + V1?', example: ex('[[Do]] you [[speak]] English?', 'Kamu bisa berbahasa Inggris?') },
    ],
    explanationId: 'Dipakai untuk kebiasaan, rutinitas, dan fakta umum. Ciri paling sering terlupa: untuk he/she/it kata kerja ditambah -s/-es (she works, he goes).',
    whenToUse: ['Kebiasaan & rutinitas', 'Fakta umum', 'Jadwal tetap'],
    signalWords: ['always', 'usually', 'often', 'sometimes', 'never', 'every day'],
    examples: [ex('Water [[boils]] at 100 degrees.', 'Air mendidih pada suhu 100 derajat.'), ex('I usually [[walk]] to school.', 'Saya biasanya berjalan kaki ke sekolah.')],
    commonMistakesId: [
      { wrong: 'She go to school every day.', right: 'She goes to school every day.', whyId: 'Subjek she → kata kerja + -es.' },
      { wrong: 'He don\'t like it.', right: 'He doesn\'t like it.', whyId: 'Untuk he/she/it pakai does, bukan do.' },
    ],
    prerequisites: ['g_to_be'],
  }),
  g({
    id: 'g_present_continuous', title: 'Present Continuous', titleId: 'Sedang berlangsung', cefr: 'A1', category: 'Tenses',
    formula: 'S + am/is/are + V-ing',
    explanationId: 'Untuk kegiatan yang sedang terjadi sekarang atau sementara. Wajib memakai to be + V-ing; to be tidak boleh hilang.',
    whenToUse: ['Sedang terjadi saat berbicara', 'Kegiatan sementara', 'Rencana pasti dalam waktu dekat'],
    signalWords: ['now', 'right now', 'at the moment', 'Look!', 'Listen!'],
    examples: [ex('I [[am reading]] a book now.', 'Saya sedang membaca buku sekarang.'), ex('Look! It [[is raining]].', 'Lihat! Sedang hujan.')],
    commonMistakesId: [{ wrong: 'I reading a book.', right: 'I am reading a book.', whyId: 'To be (am) tidak boleh dihilangkan.' }],
    compareWith: [{ id: 'g_present_simple', noteId: 'Present simple = kebiasaan; present continuous = sedang terjadi.' }],
    prerequisites: ['g_present_simple'],
  }),
  g({
    id: 'g_past_simple', title: 'Past Simple', titleId: 'Kejadian lampau yang selesai', cefr: 'A1', category: 'Tenses',
    formula: 'S + V2 (regular: V + -ed)',
    subFormulas: [
      { label: 'Positif', formula: 'S + V2', example: ex('I [[visited]] my grandma yesterday.', 'Saya mengunjungi nenek kemarin.') },
      { label: 'Negatif', formula: 'S + did not + V1', example: ex('She [[didn\'t go]] to the party.', 'Dia tidak pergi ke pesta.') },
      { label: 'Tanya', formula: 'Did + S + V1?', example: ex('[[Did]] you [[see]] the film?', 'Kamu sudah nonton filmnya?') },
    ],
    explanationId: 'Bahasa Indonesia menunjukkan waktu lampau lewat keterangan (kemarin, tadi); bahasa Inggris mengubah kata kerjanya. Setelah did/didn\'t, kata kerja kembali ke V1.',
    whenToUse: ['Kejadian selesai pada waktu tertentu di masa lalu'],
    signalWords: ['yesterday', 'last week', 'ago', 'in 2019'],
    examples: [ex('We [[went]] to Bali last year.', 'Kami pergi ke Bali tahun lalu.')],
    commonMistakesId: [
      { wrong: 'I go to Bali last year.', right: 'I went to Bali last year.', whyId: 'Ada keterangan lampau (last year) → kata kerja V2.' },
      { wrong: 'Did you went?', right: 'Did you go?', whyId: 'Setelah did, pakai V1.' },
    ],
    prerequisites: ['g_present_simple'],
  }),
  g({
    id: 'g_comparatives', title: 'Comparatives & Superlatives', titleId: 'Perbandingan (lebih … / paling …)', cefr: 'A2', category: 'Kata sifat',
    formula: 'adj-er + than · more + adj + than · the + adj-est / the most + adj',
    explanationId: 'Kata sifat pendek (1 suku, atau 2 suku berakhiran -y) memakai -er/-est; kata sifat panjang memakai more/most. Bentuk tak beraturan: good → better → best, bad → worse → worst.',
    whenToUse: ['Membandingkan dua hal (comparative)', 'Menyatakan yang paling (superlative)'],
    examples: [ex('My brother is [[taller than]] me.', 'Kakak saya lebih tinggi dari saya.'), ex('This is [[the most expensive]] hotel in town.', 'Ini hotel paling mahal di kota.')],
    commonMistakesId: [
      { wrong: 'more better', right: 'better', whyId: 'better sudah berarti "lebih baik"; jangan ditambah more.' },
      { wrong: 'more cheap', right: 'cheaper', whyId: 'Kata sifat satu suku memakai -er.' },
    ],
    prerequisites: ['g_to_be'],
  }),
  g({
    id: 'g_past_continuous', title: 'Past Continuous', titleId: 'Sedang berlangsung di masa lalu', cefr: 'A2', category: 'Tenses',
    formula: 'S + was/were + V-ing',
    explanationId: 'Untuk kegiatan yang sedang berlangsung pada satu titik di masa lalu, sering disela kejadian lain (past simple).',
    whenToUse: ['Latar kegiatan yang sedang berlangsung', 'Kegiatan yang disela kejadian lain'],
    signalWords: ['while', 'when', 'at 8 pm yesterday'],
    examples: [ex('I [[was cooking]] when you called.', 'Saya sedang memasak ketika kamu menelepon.')],
    commonMistakesId: [{ wrong: 'They was playing.', right: 'They were playing.', whyId: 'Subjek jamak (they) memakai were.' }],
    prerequisites: ['g_past_simple', 'g_present_continuous'],
  }),
  g({
    id: 'g_future_will_going', title: 'Future: will vs be going to', titleId: 'Masa depan', cefr: 'A2', category: 'Tenses',
    formula: 'S + will + V1 · S + am/is/are + going to + V1',
    explanationId: 'will untuk keputusan spontan, janji, atau prediksi pendapat. be going to untuk rencana yang sudah diputuskan atau prediksi dengan bukti yang terlihat.',
    whenToUse: ['will: keputusan saat itu juga, janji', 'going to: rencana, bukti di depan mata'],
    examples: [ex('I\'m tired. I [[will go]] to bed.', 'Saya lelah. Saya mau tidur saja.'), ex('Look at the clouds. It [[is going to rain]].', 'Lihat awan itu. Akan hujan.')],
    commonMistakesId: [{ wrong: 'I will to go.', right: 'I will go.', whyId: 'Setelah will langsung V1 tanpa to.' }],
    prerequisites: ['g_present_continuous'],
  }),
  g({
    id: 'g_present_perfect', title: 'Present Perfect', titleId: 'Sudah/pernah (hasil sampai sekarang)', cefr: 'A2', category: 'Tenses',
    formula: 'S + have/has + V3',
    subFormulas: [
      { label: 'Positif', formula: 'S + have/has + V3', example: ex('I [[have finished]] my homework.', 'Saya sudah menyelesaikan PR saya.') },
      { label: 'Negatif', formula: 'S + have/has + not + V3', example: ex('She [[hasn\'t called]] yet.', 'Dia belum menelepon.') },
      { label: 'Tanya', formula: 'Have/Has + S + V3?', example: ex('[[Have]] you ever [[been]] to Japan?', 'Kamu pernah ke Jepang?') },
    ],
    explanationId: 'Menghubungkan masa lalu dengan sekarang: pengalaman (pernah), hasil yang masih terasa (sudah), atau keadaan yang dimulai di masa lalu dan masih berlanjut (since/for). Waktu kejadiannya tidak disebut.',
    whenToUse: ['Pengalaman hidup (ever, never)', 'Hasil yang terasa sekarang (already, yet, just)', 'Keadaan yang berlanjut (since, for)'],
    signalWords: ['already', 'yet', 'just', 'ever', 'never', 'since', 'for'],
    examples: [ex('I [[have visited]] Bali three times.', 'Aku sudah tiga kali ke Bali.'), ex('She [[has lived]] here since 2019.', 'Dia sudah tinggal di sini sejak 2019.')],
    commonMistakesId: [
      { wrong: 'I have seen him yesterday.', right: 'I saw him yesterday.', whyId: 'Ada waktu lampau yang jelas (yesterday) → past simple.' },
      { wrong: 'I live here since 2019.', right: 'I have lived here since 2019.', whyId: 'since + titik waktu → present perfect, bukan present simple.' },
    ],
    prerequisites: ['g_past_simple'],
  }),
  g({
    id: 'g_pp_vs_past', title: 'Present Perfect vs Past Simple', titleId: 'Membedakan sudah/pernah vs lampau selesai', cefr: 'B1', category: 'Tenses',
    formula: 'Present Perfect: S + have/has + V3 · Past Simple: S + V2',
    explanationId: 'Kapan memakai have done dan kapan did: lihat apakah waktu kejadiannya disebut dan apakah masih terhubung dengan sekarang. Waktu selesai yang jelas (yesterday, in 2019, ago) → past simple. Waktu tidak disebut / belum selesai (ever, already, since, for) → present perfect.',
    whenToUse: ['Waktu tidak disebut / belum selesai → present perfect', 'Waktu lampau jelas → past simple'],
    signalWords: ['yesterday', 'ago', 'in 2019', 'since', 'for', 'already', 'yet'],
    examples: [ex('I [[have visited]] Bali three times.', 'Aku sudah tiga kali ke Bali.'), ex('I [[visited]] Bali in 2019.', 'Aku ke Bali tahun 2019.')],
    commonMistakesId: [{ wrong: 'I have lost my keys yesterday.', right: 'I lost my keys yesterday.', whyId: 'yesterday menandai waktu selesai → past simple.' }],
    compareWith: [{ id: 'g_present_perfect', noteId: 'Fokus pada hasil/pengalaman' }, { id: 'g_past_simple', noteId: 'Fokus pada waktu kejadian' }],
    prerequisites: ['g_present_perfect'],
  }),
  g({
    id: 'g_first_conditional', title: 'First Conditional', titleId: 'Pengandaian nyata (jika … maka akan …)', cefr: 'B1', category: 'Kalimat',
    formula: 'If + S + V1 (present), S + will + V1',
    explanationId: 'Untuk kemungkinan nyata di masa depan. Bagian "if" memakai present simple walaupun maknanya masa depan; jangan pakai will setelah if.',
    whenToUse: ['Kemungkinan nyata dan akibatnya'],
    examples: [ex('[[If]] it [[rains]], we [[will stay]] at home.', 'Kalau hujan, kami akan tetap di rumah.')],
    commonMistakesId: [{ wrong: 'If it will rain, we will stay home.', right: 'If it rains, we will stay home.', whyId: 'Setelah if pakai present simple.' }],
    prerequisites: ['g_future_will_going'],
  }),
  g({
    id: 'g_passive', title: 'Passive Voice', titleId: 'Kalimat pasif (di-)', cefr: 'B1', category: 'Kalimat',
    formula: 'S + to be + V3 (+ by …)',
    explanationId: 'Mirip bentuk "di-" dalam bahasa Indonesia. To be menunjukkan tense (is made, was made, has been made), kata kerja utamanya selalu V3.',
    whenToUse: ['Pelaku tidak penting atau tidak diketahui', 'Fokus pada benda/hasil'],
    examples: [ex('This bridge [[was built]] in 1990.', 'Jembatan ini dibangun tahun 1990.'), ex('English [[is spoken]] in many countries.', 'Bahasa Inggris digunakan di banyak negara.')],
    commonMistakesId: [{ wrong: 'The letter was send yesterday.', right: 'The letter was sent yesterday.', whyId: 'Kalimat pasif memakai V3 (sent), bukan V1.' }],
    prerequisites: ['g_past_simple', 'g_present_perfect'],
  }),
  g({
    id: 'g_relative_clauses', title: 'Relative Clauses (who / which / that)', titleId: 'Anak kalimat "yang"', cefr: 'B1', category: 'Kalimat',
    formula: 'noun + who (orang) / which (benda) / that (keduanya) + clause',
    explanationId: 'Padanan kata "yang". Pakai who untuk orang, which untuk benda/hewan, that untuk keduanya (dalam anak kalimat yang membatasi).',
    whenToUse: ['Menjelaskan kata benda dengan anak kalimat'],
    examples: [ex('The woman [[who]] lives next door is a doctor.', 'Perempuan yang tinggal di sebelah adalah dokter.'), ex('I lost the book [[which]] you gave me.', 'Saya menghilangkan buku yang kamu berikan.')],
    commonMistakesId: [{ wrong: 'The man which helped me', right: 'The man who helped me', whyId: 'Untuk orang pakai who (atau that).' }],
    prerequisites: ['g_present_simple', 'g_past_simple'],
  }),
];

export const GRAMMAR_BY_ID: Record<string, GrammarItem> = Object.fromEntries(GRAMMAR.map((x) => [x.id, x]));
