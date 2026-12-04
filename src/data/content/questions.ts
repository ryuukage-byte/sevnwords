import type { Cefr, QuestionItem, QuestionKind, TrapKind } from '../../types/content';
import { OWN_SOURCE } from '../../types/content';

interface QIn {
  kind: QuestionKind;
  cefr: Cefr;
  prompt: string;
  options: string[];
  answer: number;
  explanationId: string;
  distractorNotesId?: string[];
  translationId?: string;
  trap?: TrapKind;
  targets: string[];
  instructionId?: string;
}

const INSTR: Partial<Record<QuestionKind, string>> = {
  grammar_gap: 'Lengkapi kalimat',
  vocab_meaning: 'Pilih arti yang tepat',
  vocab_in_context: 'Pilih kata yang tepat',
  error_spotting: 'Pilih kalimat yang benar',
  word_form: 'Pilih bentuk kata yang tepat',
};

let n = 0;
function q(x: QIn): QuestionItem {
  n += 1;
  return {
    id: `q_core_${String(n).padStart(3, '0')}`,
    instructionId: x.instructionId ?? INSTR[x.kind],
    reviewStatus: 'machine',
    sources: [OWN_SOURCE],
    ...x,
  };
}

/** Bank soal orisinal (fixture MVP). Setiap soal wajib punya pembahasan. */
export const QUESTIONS: QuestionItem[] = [
  // ── A1 grammar ──
  q({ kind: 'grammar_gap', cefr: 'A1', prompt: 'She ___ a nurse.', options: ['am', 'is', 'are', 'be'], answer: 1,
    explanationId: 'Subjek she (orang ketiga tunggal) memakai is.', distractorNotesId: ['am hanya untuk I.', '', 'are untuk you/we/they.', 'be adalah bentuk dasar, tidak dipakai langsung setelah subjek.'],
    translationId: 'Dia seorang perawat.', trap: 'agreement', targets: ['g_to_be'] }),
  q({ kind: 'grammar_gap', cefr: 'A1', prompt: 'I ___ hungry.', options: ['am', 'is', '—', 'are'], answer: 0,
    explanationId: 'Kalimat dengan kata sifat tetap butuh to be; untuk I pakai am.', distractorNotesId: ['', 'is untuk he/she/it.', 'Tanpa to be kalimatnya tidak gramatikal (pengaruh bahasa Indonesia "Saya lapar").', 'are untuk you/we/they.'],
    translationId: 'Saya lapar.', trap: 'agreement', targets: ['g_to_be'] }),
  q({ kind: 'grammar_gap', cefr: 'A1', prompt: 'He is ___ engineer.', options: ['a', 'an', 'the', '—'], answer: 1,
    explanationId: 'engineer diawali bunyi vokal /e/, jadi pakai an.', distractorNotesId: ['a dipakai sebelum bunyi konsonan.', '', 'the dipakai untuk benda yang sudah jelas; menyebut pekerjaan memakai a/an.', 'Kata benda tunggal untuk pekerjaan butuh kata sandang.'],
    translationId: 'Dia seorang insinyur.', trap: 'article', targets: ['g_articles'] }),
  q({ kind: 'grammar_gap', cefr: 'A1', prompt: 'I will be back in ___ hour.', options: ['a', 'an', 'two', 'the'], answer: 1,
    explanationId: 'Huruf h pada hour tidak dibaca, jadi bunyinya diawali vokal → an.', distractorNotesId: ['a dipakai sebelum bunyi konsonan; hour dimulai bunyi vokal.', '', 'two hour salah: harus two hours (jamak).', 'the hour berarti jam tertentu; maknanya tidak pas.'],
    translationId: 'Saya kembali satu jam lagi.', trap: 'article', targets: ['g_articles'] }),
  q({ kind: 'grammar_gap', cefr: 'A1', prompt: 'I have two ___.', options: ['cat', 'cats', 'cates', 'a cat'], answer: 1,
    explanationId: 'Setelah angka dua atau lebih, kata benda dijamakkan: cats.', distractorNotesId: ['Bentuk tunggal tidak cocok dengan two.', '', 'cat cukup ditambah -s, bukan -es.', 'a cat berarti satu ekor.'],
    translationId: 'Saya punya dua kucing.', targets: ['g_plural_nouns'] }),
  q({ kind: 'grammar_gap', cefr: 'A1', prompt: 'Three ___ are playing in the park.', options: ['child', 'childs', 'children', 'childrens'], answer: 2,
    explanationId: 'child memiliki jamak tak beraturan: children.', distractorNotesId: ['Bentuk tunggal.', 'child tidak dijamakkan dengan -s.', '', 'children sudah jamak; tidak perlu -s lagi.'],
    translationId: 'Tiga anak sedang bermain di taman.', targets: ['g_plural_nouns', 'v_child_noun'] }),
  q({ kind: 'grammar_gap', cefr: 'A1', prompt: '___ a bank near my house.', options: ['There is', 'There are', 'It has', 'Have'], answer: 0,
    explanationId: '"Ada" + benda tunggal (a bank) → There is.', distractorNotesId: ['', 'There are untuk benda jamak.', 'It has berarti "ia memiliki", bukan "ada".', 'have tidak dipakai untuk menyatakan keberadaan.'],
    translationId: 'Ada bank di dekat rumah saya.', targets: ['g_there_is_are'] }),
  q({ kind: 'grammar_gap', cefr: 'A1', prompt: 'She ___ to school every day.', options: ['go', 'goes', 'going', 'is go'], answer: 1,
    explanationId: 'Kebiasaan (every day) → present simple; subjek she → kata kerja + -es: goes.', distractorNotesId: ['go dipakai untuk I/you/we/they.', '', 'going butuh to be (is going).', 'is go bukan bentuk yang benar.'],
    translationId: 'Dia pergi ke sekolah setiap hari.', trap: 'agreement', targets: ['g_present_simple', 'v_go_verb'] }),
  q({ kind: 'grammar_gap', cefr: 'A1', prompt: 'He ___ like coffee.', options: ['don\'t', 'doesn\'t', 'isn\'t', 'not'], answer: 1,
    explanationId: 'Kalimat negatif present simple untuk he/she/it memakai doesn\'t + V1.', distractorNotesId: ['don\'t untuk I/you/we/they.', '', 'isn\'t dipakai dengan kata sifat/V-ing, bukan V1.', 'not saja tidak cukup; butuh kata bantu.'],
    translationId: 'Dia tidak suka kopi.', trap: 'agreement', targets: ['g_present_simple', 'v_like_verb'] }),
  q({ kind: 'grammar_gap', cefr: 'A1', prompt: 'Look! The children ___ in the garden.', options: ['play', 'plays', 'are playing', 'played'], answer: 2,
    explanationId: '"Look!" menandai sesuatu yang sedang terjadi → present continuous: are playing.', distractorNotesId: ['play = kebiasaan.', 'plays untuk subjek tunggal, dan tetap kebiasaan.', '', 'played = lampau.'],
    translationId: 'Lihat! Anak-anak sedang bermain di kebun.', trap: 'tense', targets: ['g_present_continuous'] }),
  q({ kind: 'grammar_gap', cefr: 'A1', prompt: 'We ___ to Bali last year.', options: ['go', 'went', 'have gone', 'are going'], answer: 1,
    explanationId: '"last year" = waktu lampau yang jelas → past simple: went.', distractorNotesId: ['go = sekarang/kebiasaan.', '', 'Present perfect tidak dipakai dengan waktu lampau yang jelas.', 'are going = sekarang/rencana.'],
    translationId: 'Kami pergi ke Bali tahun lalu.', trap: 'tense', targets: ['g_past_simple', 'v_go_verb'] }),
  q({ kind: 'grammar_gap', cefr: 'A1', prompt: 'Did you ___ the film?', options: ['saw', 'see', 'seen', 'seeing'], answer: 1,
    explanationId: 'Setelah did, kata kerja kembali ke V1: see.', distractorNotesId: ['saw (V2) sudah diwakili did.', '', 'seen (V3) dipakai dengan have/has.', 'seeing butuh to be.'],
    translationId: 'Kamu sudah menonton filmnya?', trap: 'tense', targets: ['g_past_simple', 'v_see_verb'] }),
  // ── A1 vocab ──
  q({ kind: 'vocab_meaning', cefr: 'A1', prompt: 'expensive', options: ['murah', 'mahal', 'mudah', 'besar'], answer: 1,
    explanationId: 'expensive = mahal; lawannya cheap (murah).', targets: ['v_expensive_adjective'] }),
  q({ kind: 'vocab_meaning', cefr: 'A1', prompt: 'busy', options: ['bus', 'bosan', 'sibuk', 'sakit'], answer: 2,
    explanationId: 'busy = sibuk. Diucapkan /ˈbɪzi/.', distractorNotesId: ['Jangan tertipu ejaan: busy tidak ada hubungannya dengan bus.', '', '', ''], trap: 'spelling', targets: ['v_busy_adjective'] }),
  q({ kind: 'vocab_in_context', cefr: 'A1', prompt: 'I stayed home ___ I was sick.', options: ['but', 'because', 'so', 'and'], answer: 1,
    explanationId: 'Bagian kedua adalah alasan → because (karena).', distractorNotesId: ['but = tetapi (pertentangan).', '', 'so = jadi (akibat).', 'and = dan.'],
    translationId: 'Saya di rumah saja karena sakit.', targets: ['v_because_conjunction'] }),
  q({ kind: 'vocab_in_context', cefr: 'A1', prompt: 'See you ___! Have a good night.', options: ['yesterday', 'tomorrow', 'ago', 'last'], answer: 1,
    explanationId: 'Ucapan perpisahan untuk hari berikutnya: see you tomorrow (besok).', translationId: 'Sampai jumpa besok! Selamat malam.', targets: ['v_tomorrow_adverb'] }),
  // ── A2 ──
  q({ kind: 'grammar_gap', cefr: 'A2', prompt: 'My brother is ___ than me.', options: ['tall', 'taller', 'more tall', 'tallest'], answer: 1,
    explanationId: 'Membandingkan dua orang dengan kata sifat pendek → -er + than: taller.', distractorNotesId: ['Bentuk dasar tidak dipakai dengan than.', '', 'Kata sifat satu suku tidak memakai more.', 'tallest = superlatif (paling).'],
    translationId: 'Kakak saya lebih tinggi dari saya.', targets: ['g_comparatives'] }),
  q({ kind: 'error_spotting', cefr: 'A2', prompt: 'Pilih kalimat yang benar.', options: ['This phone is more better.', 'This phone is better.', 'This phone is more good.', 'This phone is gooder.'], answer: 1,
    explanationId: 'good → better (tak beraturan). better sudah berarti "lebih baik".', distractorNotesId: ['more better = dobel perbandingan.', '', 'good tidak memakai more.', 'gooder tidak ada.'], targets: ['g_comparatives', 'v_good_adjective'] }),
  q({ kind: 'grammar_gap', cefr: 'A2', prompt: 'I ___ cooking when you called.', options: ['am', 'was', 'were', 'did'], answer: 1,
    explanationId: 'Kegiatan yang sedang berlangsung di masa lalu (disela "you called") → past continuous; subjek I → was.', distractorNotesId: ['am = sekarang.', '', 'were untuk you/we/they.', 'did tidak dipakai dengan V-ing.'],
    translationId: 'Saya sedang memasak ketika kamu menelepon.', trap: 'tense', targets: ['g_past_continuous'] }),
  q({ kind: 'grammar_gap', cefr: 'A2', prompt: 'Look at those dark clouds. It ___ rain.', options: ['will', 'is going to', 'goes to', 'rains'], answer: 1,
    explanationId: 'Prediksi dengan bukti yang terlihat (awan gelap) → be going to.', distractorNotesId: ['will untuk prediksi pendapat/keputusan spontan; di sini ada bukti.', '', 'goes to bukan bentuk masa depan.', 'Present simple tidak cocok.'],
    translationId: 'Lihat awan gelap itu. Akan hujan.', trap: 'tense', targets: ['g_future_will_going'] }),
  q({ kind: 'grammar_gap', cefr: 'A2', prompt: 'She ___ here since 2019.', options: ['lives', 'lived', 'has lived', 'is living'], answer: 2,
    explanationId: 'since + titik waktu: keadaan dimulai di masa lalu dan masih berlanjut → present perfect.', distractorNotesId: ['Present simple tidak dipakai dengan since (pengaruh "dia tinggal di sini sejak…").', 'lived = sudah selesai, padahal masih tinggal.', '', 'Present continuous tidak dipakai dengan since untuk keadaan ini.'],
    translationId: 'Dia sudah tinggal di sini sejak 2019.', trap: 'tense', targets: ['g_present_perfect', 'v_live_verb'] }),
  q({ kind: 'grammar_gap', cefr: 'A2', prompt: 'Have you ever ___ to Japan?', options: ['go', 'went', 'been', 'being'], answer: 2,
    explanationId: 'Pengalaman (ever) → present perfect; untuk "pernah pergi ke" biasanya memakai been.', distractorNotesId: ['Setelah have butuh V3.', 'went = V2.', '', 'being = V-ing.'],
    translationId: 'Kamu pernah ke Jepang?', trap: 'tense', targets: ['g_present_perfect'] }),
  q({ kind: 'vocab_in_context', cefr: 'A2', prompt: 'Can I ___ your pen? I\'ll give it back.', options: ['lend', 'borrow', 'give', 'take'], answer: 1,
    explanationId: 'Penanya mengambil pulpen dari orang lain → borrow (meminjam dari).', distractorNotesId: ['lend = meminjamkan kepada orang lain; kalimatnya akan jadi "Can you lend me your pen?".', '', 'give = memberi.', 'take = mengambil (tidak sopan untuk meminta).'],
    translationId: 'Boleh saya pinjam pulpenmu? Nanti saya kembalikan.', trap: 'false_friend', targets: ['v_borrow_verb', 'v_lend_verb'] }),
  q({ kind: 'vocab_in_context', cefr: 'A2', prompt: 'Could you ___ me some money until Friday?', options: ['borrow', 'lend', 'pay', 'buy'], answer: 1,
    explanationId: 'Kamu memberikan uang sementara kepada saya → lend (meminjamkan).', distractorNotesId: ['borrow berarti meminjam DARI; "borrow me" salah.', '', 'pay = membayar.', 'buy = membeli.'],
    translationId: 'Bisa pinjamkan saya uang sampai Jumat?', trap: 'false_friend', targets: ['v_lend_verb', 'v_borrow_verb'] }),
  q({ kind: 'error_spotting', cefr: 'A2', prompt: 'Pilih kalimat yang benar.', options: ['I need some informations.', 'I need an information.', 'I need some information.', 'I need many information.'], answer: 2,
    explanationId: 'information tidak dapat dihitung: tanpa -s, tanpa a/an, pakai some/a lot of/much.', distractorNotesId: ['Tidak dijamakkan.', 'Tidak memakai an.', '', 'many untuk benda terhitung.'], targets: ['v_information_noun', 'g_plural_nouns'] }),
  q({ kind: 'word_form', cefr: 'A2', prompt: 'Be ___ ! The floor is wet.', options: ['care', 'careful', 'careless', 'carefully'], answer: 1,
    explanationId: 'Setelah be butuh kata sifat; maknanya "hati-hati" → careful.', distractorNotesId: ['care adalah kata benda/kerja.', '', 'careless = ceroboh (makna berlawanan).', 'carefully adalah kata keterangan.'],
    translationId: 'Hati-hati! Lantainya basah.', targets: ['v_careful_adjective', 'wp_ful'] }),
  q({ kind: 'vocab_meaning', cefr: 'A2', prompt: 'give up', options: ['memberi', 'menyerah', 'bangun', 'naik'], answer: 1,
    explanationId: 'give up = menyerah / berhenti mencoba. Arti phrasal verb tidak selalu bisa ditebak dari kata-katanya.', targets: ['v_give_up_phrasal_verb'] }),
  q({ kind: 'vocab_meaning', cefr: 'A2', prompt: 'unhappy', options: ['sangat bahagia', 'tidak bahagia', 'bahagia lagi', 'kebahagiaan'], answer: 1,
    explanationId: 'un- = tidak → unhappy = tidak bahagia.', targets: ['v_unhappy_adjective', 'wp_un'] }),
  // ── B1 ──
  q({ kind: 'grammar_gap', cefr: 'B1', prompt: 'I ___ him yesterday at the station.', options: ['have seen', 'saw', 'have saw', 'see'], answer: 1,
    explanationId: 'yesterday = waktu lampau yang jelas → past simple: saw.', distractorNotesId: ['Present perfect tidak dipakai dengan waktu lampau yang jelas.', '', 'have + V2 tidak gramatikal.', 'see = sekarang.'],
    translationId: 'Saya melihatnya kemarin di stasiun.', trap: 'tense', targets: ['g_pp_vs_past', 'v_see_verb'] }),
  q({ kind: 'grammar_gap', cefr: 'B1', prompt: 'She ___ her keys. She can\'t get in.', options: ['lost', 'has lost', 'is losing', 'loses'], answer: 1,
    explanationId: 'Kalimat kedua menunjukkan akibat yang masih terasa sekarang (tidak bisa masuk), dan waktu hilangnya tidak disebut → present perfect.', distractorNotesId: ['Past simple butuh waktu selesai yang jelas (yesterday).', '', 'is losing = sedang kehilangan (tidak logis).', 'loses = kebiasaan.'],
    translationId: 'Dia kehilangan kuncinya. Dia tidak bisa masuk.', trap: 'tense', targets: ['g_pp_vs_past'] }),
  q({ kind: 'grammar_gap', cefr: 'B1', prompt: 'If it ___ tomorrow, we will stay at home.', options: ['will rain', 'rains', 'rained', 'raining'], answer: 1,
    explanationId: 'First conditional: bagian if memakai present simple walaupun maknanya masa depan.', distractorNotesId: ['will tidak dipakai setelah if pada first conditional.', '', 'rained dipakai pada second conditional.', 'raining butuh to be.'],
    translationId: 'Kalau besok hujan, kami akan tetap di rumah.', trap: 'tense', targets: ['g_first_conditional'] }),
  q({ kind: 'grammar_gap', cefr: 'B1', prompt: 'This bridge ___ in 1990.', options: ['built', 'was built', 'was build', 'has built'], answer: 1,
    explanationId: 'Jembatan tidak membangun dirinya sendiri → pasif; waktu lampau → was + V3 (built).', distractorNotesId: ['Aktif: seolah jembatan yang membangun.', '', 'Pasif butuh V3 (built), bukan V1.', 'Aktif present perfect; maknanya salah.'],
    translationId: 'Jembatan ini dibangun pada tahun 1990.', targets: ['g_passive'] }),
  q({ kind: 'grammar_gap', cefr: 'B1', prompt: 'The woman ___ lives next door is a doctor.', options: ['which', 'who', 'what', 'whose'], answer: 1,
    explanationId: 'Merujuk orang → who (atau that).', distractorNotesId: ['which untuk benda/hewan.', '', 'what tidak dipakai sebagai kata ganti relatif setelah kata benda.', 'whose = milik siapa.'],
    translationId: 'Perempuan yang tinggal di sebelah adalah dokter.', targets: ['g_relative_clauses', 'v_woman_noun'] }),
  q({ kind: 'vocab_meaning', cefr: 'B1', prompt: 'actually', options: ['terkini', 'sebenarnya', 'secara aktif', 'baru-baru ini'], answer: 1,
    explanationId: 'actually = sebenarnya. Jangan tertipu kemiripan dengan "aktual" (terkini).', distractorNotesId: ['"Terkini" adalah arti kata Indonesia aktual — false friend.', '', '', ''], trap: 'false_friend', targets: ['v_actually_adverb'] }),
  q({ kind: 'vocab_in_context', cefr: 'B1', prompt: 'I have a lot of ___ for people who lost their homes in the flood.', options: ['sympathy', 'sympathetic', 'symphony', 'simple'], answer: 0,
    explanationId: 'Butuh kata benda (a lot of + noun) bermakna rasa iba → sympathy.', distractorNotesId: ['', 'sympathetic adalah kata sifat.', 'symphony = simfoni (musik).', 'simple = sederhana.'],
    translationId: 'Saya sangat iba pada orang-orang yang kehilangan rumah karena banjir.', trap: 'false_friend', targets: ['v_sympathy_noun'] }),
  q({ kind: 'word_form', cefr: 'B1', prompt: 'It was a difficult ___.', options: ['decide', 'decision', 'decisive', 'decided'], answer: 1,
    explanationId: 'Setelah kata sifat (difficult) butuh kata benda → decision.', distractorNotesId: ['decide = kata kerja.', '', 'decisive = kata sifat.', 'decided = V2/V3.'],
    translationId: 'Itu keputusan yang sulit.', targets: ['v_decision_noun', 'wp_tion'] }),
  q({ kind: 'word_form', cefr: 'B1', prompt: 'Thank you for your ___.', options: ['kind', 'kindly', 'kindness', 'kinder'], answer: 2,
    explanationId: 'Setelah your butuh kata benda → kindness (-ness membentuk kata benda).', targets: ['v_kindness_noun', 'wp_ness'] }),
  q({ kind: 'vocab_meaning', cefr: 'B1', prompt: 'predict', options: ['melindungi', 'meramalkan', 'mendikte', 'menghasilkan'], answer: 1,
    explanationId: 'pre- (sebelum) + dict (berkata) → mengatakan sebelum terjadi = meramalkan.', targets: ['v_predict_verb', 'wp_pre', 'wp_dict'] }),
  q({ kind: 'vocab_in_context', cefr: 'B1', prompt: 'We need to ___ a better price with the supplier.', options: ['negotiate', 'nominate', 'navigate', 'neglect'], answer: 0,
    explanationId: 'Merundingkan harga = negotiate a price.', distractorNotesId: ['', 'nominate = mencalonkan.', 'navigate = mengarahkan jalan.', 'neglect = mengabaikan.'],
    translationId: 'Kita perlu menegosiasikan harga yang lebih baik dengan pemasok.', targets: ['v_negotiate_verb'] }),
  q({ kind: 'error_spotting', cefr: 'B1', prompt: 'Pilih kalimat yang benar.', options: ['I have lived here since five years.', 'I have lived here for five years.', 'I live here for five years.', 'I am living here since five years.'], answer: 1,
    explanationId: 'for + lamanya waktu (five years); since + titik awal (2019). Keadaan berlanjut → present perfect.', distractorNotesId: ['since dipakai dengan titik waktu, bukan durasi.', '', 'Present simple tidak dipakai di sini.', 'Tense dan preposisi keduanya salah.'], trap: 'preposition', targets: ['g_present_perfect'] }),
];

export const QUESTIONS_BY_ID: Record<string, QuestionItem> = Object.fromEntries(QUESTIONS.map((x) => [x.id, x]));
