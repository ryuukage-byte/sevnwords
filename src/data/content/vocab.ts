import type { Cefr, Example, PartOfSpeech, VocabItem } from '../../types/content';
import { OWN_SOURCE } from '../../types/content';

/**
 * Kosakata awal (fixture MVP). Ditulis manual untuk proyek ini (`sources: manual/own`).
 * Status `machine` = belum dikurasi manusia; lihat docs/CONTENT_MODEL.md §7.
 * Level CEFR adalah ESTIMASI sendiri (bukan dari daftar berhak cipta).
 */
type Extra = Partial<Omit<VocabItem, 'id' | 'word' | 'pos' | 'cefr' | 'ipa' | 'syllables' | 'meaningId' | 'definitionEn' | 'examples'>>;

function v(
  word: string,
  pos: PartOfSpeech,
  cefr: Cefr,
  us: string,
  uk: string | null,
  syllables: number,
  meaningId: string,
  definitionEn: string,
  examples: [string, string][],
  extra: Extra = {},
): VocabItem {
  const slug = word.toLowerCase().replace(/[^a-z]+/g, '_').replace(/^_|_$/g, '');
  return {
    id: `v_${slug}_${pos}`,
    word,
    pos,
    cefr,
    ipa: { us, uk: uk ?? us },
    syllables,
    meaningId,
    definitionEn,
    examples: examples.map(([en, id]): Example => ({ en, id })),
    reviewStatus: 'machine',
    sources: [OWN_SOURCE],
    ...extra,
  };
}

export const VOCAB: VocabItem[] = [
  // ───────────── A1 ─────────────
  v('book', 'noun', 'A1', '/bʊk/', null, 1, 'buku', 'a set of printed pages inside a cover', [
    ['I am reading a good [[book]].', 'Saya sedang membaca buku yang bagus.'],
  ], { freqRank: 180, collocations: ['read a book', 'a book about…'], topics: ['school'] }),
  v('water', 'noun', 'A1', '/ˈwɔːtər/', '/ˈwɔːtə/', 2, 'air', 'the clear liquid that we drink', [
    ['Can I have a glass of [[water]], please?', 'Boleh saya minta segelas air?'],
  ], { freqRank: 300, collocations: ['a glass of water', 'drink water'], topics: ['daily', 'health'] }),
  v('house', 'noun', 'A1', '/haʊs/', null, 1, 'rumah', 'a building where people live', [
    ['They live in a small [[house]] near the beach.', 'Mereka tinggal di rumah kecil dekat pantai.'],
  ], { freqRank: 250, topics: ['daily'] }),
  v('family', 'noun', 'A1', '/ˈfæməli/', null, 3, 'keluarga', 'parents, children, and other relatives', [
    ['My [[family]] is very big.', 'Keluarga saya sangat besar.'],
  ], { freqRank: 290, forms: { plural: 'families' }, topics: ['daily'] }),
  v('friend', 'noun', 'A1', '/frend/', null, 1, 'teman', 'a person you know well and like', [
    ['She is my best [[friend]].', 'Dia sahabat terbaik saya.'],
  ], { freqRank: 400, collocations: ['best friend', 'make friends'], topics: ['daily'] }),
  v('school', 'noun', 'A1', '/skuːl/', null, 1, 'sekolah', 'a place where children learn', [
    ['I go to [[school]] by bus.', 'Saya pergi ke sekolah naik bus.'],
  ], { freqRank: 230, topics: ['school'] }),
  v('teacher', 'noun', 'A1', '/ˈtiːtʃər/', '/ˈtiːtʃə/', 2, 'guru', 'a person whose job is to teach', [
    ['Our English [[teacher]] is very patient.', 'Guru bahasa Inggris kami sangat sabar.'],
  ], { freqRank: 900, wordParts: ['wp_er'], family: ['v_teach_verb'], topics: ['school', 'work'] }),
  v('teach', 'verb', 'A1', '/tiːtʃ/', null, 1, 'mengajar', 'to help someone learn something', [
    ['My mother [[teaches]] maths at a high school.', 'Ibu saya mengajar matematika di SMA.'],
  ], { forms: { past: 'taught', pastParticiple: 'taught' }, family: ['v_teacher_noun'], topics: ['school'] }),
  v('eat', 'verb', 'A1', '/iːt/', null, 1, 'makan', 'to put food in your mouth and swallow it', [
    ['We usually [[eat]] rice for dinner.', 'Kami biasanya makan nasi untuk makan malam.'],
  ], { freqRank: 600, forms: { past: 'ate', pastParticiple: 'eaten' }, topics: ['daily'] }),
  v('go', 'verb', 'A1', '/ɡoʊ/', '/ɡəʊ/', 1, 'pergi', 'to move from one place to another', [
    ['I [[go]] to the market every Sunday.', 'Saya pergi ke pasar setiap hari Minggu.'],
  ], { freqRank: 40, forms: { past: 'went', pastParticiple: 'gone', thirdPerson: 'goes' }, topics: ['daily'] }),
  v('have', 'verb', 'A1', '/hæv/', null, 1, 'punya, memiliki', 'to own or hold something', [
    ['I [[have]] two brothers.', 'Saya punya dua saudara laki-laki.'],
  ], { freqRank: 8, forms: { past: 'had', pastParticiple: 'had', thirdPerson: 'has' } }),
  v('make', 'verb', 'A1', '/meɪk/', null, 1, 'membuat', 'to create or produce something', [
    ['She [[makes]] cakes for her friends.', 'Dia membuat kue untuk teman-temannya.'],
  ], { freqRank: 45, forms: { past: 'made', pastParticiple: 'made' }, collocations: ['make a mistake', 'make friends'] }),
  v('see', 'verb', 'A1', '/siː/', null, 1, 'melihat', 'to notice something with your eyes', [
    ['I can [[see]] the mountain from my window.', 'Saya bisa melihat gunung dari jendela saya.'],
  ], { freqRank: 60, forms: { past: 'saw', pastParticiple: 'seen' } }),
  v('write', 'verb', 'A1', '/raɪt/', null, 1, 'menulis', 'to put words on paper or a screen', [
    ['Please [[write]] your name here.', 'Tolong tulis nama Anda di sini.'],
  ], { freqRank: 280, forms: { past: 'wrote', pastParticiple: 'written', ing: 'writing' }, irregularSpelling: true, topics: ['school'] }),
  v('read', 'verb', 'A1', '/riːd/', null, 1, 'membaca', 'to look at words and understand them', [
    ['I [[read]] the news every morning.', 'Saya membaca berita setiap pagi.'],
  ], { freqRank: 330, forms: { past: 'read', pastParticiple: 'read' }, noteId: 'Bentuk lampau ditulis sama (read) tetapi diucapkan /red/.', topics: ['school'] }),
  v('buy', 'verb', 'A1', '/baɪ/', null, 1, 'membeli', 'to get something by paying money', [
    ['I want to [[buy]] a new phone.', 'Saya ingin membeli ponsel baru.'],
  ], { freqRank: 500, forms: { past: 'bought', pastParticiple: 'bought' }, topics: ['travel'] }),
  v('know', 'verb', 'A1', '/noʊ/', '/nəʊ/', 1, 'tahu, kenal', 'to have information in your mind', [
    ['Do you [[know]] his phone number?', 'Apakah kamu tahu nomor teleponnya?'],
  ], { freqRank: 50, forms: { past: 'knew', pastParticiple: 'known' }, irregularSpelling: true, noteId: 'Huruf k di depan tidak dibaca.' }),
  v('think', 'verb', 'A1', '/θɪŋk/', null, 1, 'berpikir, mengira', 'to have an idea or opinion', [
    ['I [[think]] it will rain today.', 'Saya kira hari ini akan hujan.'],
  ], { freqRank: 55, forms: { past: 'thought', pastParticiple: 'thought' } }),
  v('learn', 'verb', 'A1', '/lɜːrn/', '/lɜːn/', 1, 'belajar, mempelajari', 'to get knowledge or a skill', [
    ['I [[learn]] new English words every day.', 'Saya mempelajari kata bahasa Inggris baru setiap hari.'],
  ], { freqRank: 420, forms: { past: 'learned', pastParticiple: 'learned' }, noteId: 'Bahasa Inggris UK juga memakai learnt.', topics: ['school'] }),
  v('live', 'verb', 'A1', '/lɪv/', null, 1, 'tinggal, hidup', 'to have your home somewhere', [
    ['I [[live]] in Bandung.', 'Saya tinggal di Bandung.'],
  ], { freqRank: 200 }),
  v('like', 'verb', 'A1', '/laɪk/', null, 1, 'suka', 'to enjoy or find something pleasant', [
    ['I [[like]] fried rice.', 'Saya suka nasi goreng.'],
  ], { freqRank: 70 }),
  v('want', 'verb', 'A1', '/wɑːnt/', '/wɒnt/', 1, 'ingin, mau', 'to wish to have or do something', [
    ['She [[wants]] to be a doctor.', 'Dia ingin menjadi dokter.'],
  ], { freqRank: 75 }),
  v('work', 'verb', 'A1', '/wɜːrk/', '/wɜːk/', 1, 'bekerja', 'to do a job, usually for money', [
    ['My father [[works]] in a bank.', 'Ayah saya bekerja di bank.'],
  ], { freqRank: 90, topics: ['work'] }),
  v('happy', 'adjective', 'A1', '/ˈhæpi/', null, 2, 'senang, bahagia', 'feeling good and pleased', [
    ['The children look very [[happy]].', 'Anak-anak itu tampak sangat senang.'],
  ], { freqRank: 700, forms: { comparative: 'happier', superlative: 'happiest' }, family: ['v_unhappy_adjective'] }),
  v('big', 'adjective', 'A1', '/bɪɡ/', null, 1, 'besar', 'large in size', [
    ['Jakarta is a [[big]] city.', 'Jakarta adalah kota besar.'],
  ], { freqRank: 350, forms: { comparative: 'bigger', superlative: 'biggest' } }),
  v('good', 'adjective', 'A1', '/ɡʊd/', null, 1, 'baik, bagus', 'of high quality or pleasant', [
    ['This is a [[good]] idea.', 'Ini ide yang bagus.'],
  ], { freqRank: 65, forms: { comparative: 'better', superlative: 'best' } }),
  v('small', 'adjective', 'A1', '/smɔːl/', null, 1, 'kecil', 'little in size', [
    ['I have a [[small]] bag.', 'Saya punya tas kecil.'],
  ], { freqRank: 380, forms: { comparative: 'smaller', superlative: 'smallest' } }),
  v('beautiful', 'adjective', 'A1', '/ˈbjuːtɪfəl/', '/ˈbjuːtɪfl/', 3, 'indah, cantik', 'very pleasant to look at', [
    ['Bali has [[beautiful]] beaches.', 'Bali punya pantai-pantai yang indah.'],
  ], { forms: { comparative: 'more beautiful', superlative: 'most beautiful' }, wordParts: ['wp_ful'], irregularSpelling: true }),
  v('busy', 'adjective', 'A1', '/ˈbɪzi/', null, 2, 'sibuk', 'having a lot to do', [
    ['I am [[busy]] this afternoon.', 'Saya sibuk sore ini.'],
  ], { forms: { comparative: 'busier', superlative: 'busiest' }, irregularSpelling: true, noteId: 'Huruf u dibaca /ɪ/, bukan /ʌ/.', topics: ['work'] }),
  v('cheap', 'adjective', 'A1', '/tʃiːp/', null, 1, 'murah', 'costing little money', [
    ['The food here is [[cheap]] and tasty.', 'Makanan di sini murah dan enak.'],
  ], { topics: ['travel'] }),
  v('expensive', 'adjective', 'A1', '/ɪkˈspensɪv/', null, 3, 'mahal', 'costing a lot of money', [
    ['That hotel is too [[expensive]].', 'Hotel itu terlalu mahal.'],
  ], { forms: { comparative: 'more expensive', superlative: 'most expensive' }, topics: ['travel'] }),
  v('child', 'noun', 'A1', '/tʃaɪld/', null, 1, 'anak', 'a young person', [
    ['Every [[child]] needs love.', 'Setiap anak butuh kasih sayang.'],
  ], { forms: { plural: 'children' }, topics: ['daily'] }),
  v('woman', 'noun', 'A1', '/ˈwʊmən/', null, 2, 'perempuan, wanita', 'an adult female person', [
    ['The [[woman]] in the red dress is my aunt.', 'Perempuan bergaun merah itu bibi saya.'],
  ], { forms: { plural: 'women' }, noteId: 'Jamak women dibaca /ˈwɪmɪn/.' }),
  v('person', 'noun', 'A1', '/ˈpɜːrsən/', '/ˈpɜːsən/', 2, 'orang', 'a human being', [
    ['She is a very kind [[person]].', 'Dia orang yang sangat baik.'],
  ], { forms: { plural: 'people' } }),
  v('day', 'noun', 'A1', '/deɪ/', null, 1, 'hari', 'a period of 24 hours', [
    ['Have a nice [[day]]!', 'Semoga harimu menyenangkan!'],
  ], { freqRank: 85 }),
  v('morning', 'noun', 'A1', '/ˈmɔːrnɪŋ/', '/ˈmɔːnɪŋ/', 2, 'pagi', 'the early part of the day', [
    ['I drink coffee every [[morning]].', 'Saya minum kopi setiap pagi.'],
  ], { topics: ['daily'] }),
  v('Wednesday', 'noun', 'A1', '/ˈwenzdeɪ/', null, 2, 'Rabu', 'the day after Tuesday', [
    ['The test is on [[Wednesday]].', 'Ujiannya hari Rabu.'],
  ], { irregularSpelling: true, noteId: 'Huruf d pertama tidak dibaca: /ˈwenz-/.' }),
  v('color', 'noun', 'A1', '/ˈkʌlər/', '/ˈkʌlə/', 2, 'warna', 'red, blue, green, etc.', [
    ['What is your favorite [[color]]?', 'Apa warna favoritmu?'],
  ], { spelling: { us: 'color', uk: 'colour' } }),
  v('yesterday', 'adverb', 'A1', '/ˈjestərdeɪ/', '/ˈjestədeɪ/', 3, 'kemarin', 'on the day before today', [
    ['I met him [[yesterday]].', 'Saya bertemu dia kemarin.'],
  ]),
  v('tomorrow', 'adverb', 'A1', '/təˈmɑːroʊ/', '/təˈmɒrəʊ/', 3, 'besok', 'on the day after today', [
    ['See you [[tomorrow]]!', 'Sampai jumpa besok!'],
  ]),
  v('because', 'conjunction', 'A1', '/bɪˈkɔːz/', '/bɪˈkɒz/', 2, 'karena', 'for the reason that', [
    ['I stayed home [[because]] I was sick.', 'Saya di rumah saja karena sakit.'],
  ], { freqRank: 120 }),
  v('often', 'adverb', 'A1', '/ˈɔːfən/', '/ˈɒfən/', 2, 'sering', 'many times', [
    ['We [[often]] play football after school.', 'Kami sering main sepak bola sepulang sekolah.'],
  ], { noteId: 'Huruf t biasanya tidak dibaca.' }),
  v('usually', 'adverb', 'A1', '/ˈjuːʒuəli/', null, 4, 'biasanya', 'in most cases', [
    ['I [[usually]] wake up at five.', 'Saya biasanya bangun jam lima.'],
  ], { wordParts: ['wp_ly'] }),
  v('ticket', 'noun', 'A1', '/ˈtɪkɪt/', null, 2, 'tiket, karcis', 'a paper that lets you travel or enter', [
    ['I bought a train [[ticket]] online.', 'Saya membeli tiket kereta secara online.'],
  ], { topics: ['travel'] }),
  v('doctor', 'noun', 'A1', '/ˈdɑːktər/', '/ˈdɒktə/', 2, 'dokter', 'a person who treats sick people', [
    ['You should see a [[doctor]].', 'Sebaiknya kamu periksa ke dokter.'],
  ], { topics: ['health', 'work'] }),
  v('computer', 'noun', 'A1', '/kəmˈpjuːtər/', '/kəmˈpjuːtə/', 3, 'komputer', 'an electronic machine for working with information', [
    ['My [[computer]] is very slow.', 'Komputer saya sangat lambat.'],
  ], { wordParts: ['wp_er'], topics: ['technology'] }),
  v('three', 'number', 'A1', '/θriː/', null, 1, 'tiga', 'the number 3', [
    ['I have [[three]] cats.', 'Saya punya tiga kucing.'],
  ]),
  v('ship', 'noun', 'A1', '/ʃɪp/', null, 1, 'kapal', 'a large boat', [
    ['The [[ship]] arrived at the port.', 'Kapal itu tiba di pelabuhan.'],
  ], { topics: ['travel'] }),
  v('sheep', 'noun', 'A1', '/ʃiːp/', null, 1, 'domba', 'a farm animal with thick wool', [
    ['There are many [[sheep]] on the farm.', 'Ada banyak domba di peternakan itu.'],
  ], { forms: { plural: 'sheep' } }),

  // ───────────── A2 ─────────────
  v('foot', 'noun', 'A2', '/fʊt/', null, 1, 'kaki (telapak)', 'the part of the leg you stand on', [
    ['My left [[foot]] hurts.', 'Kaki kiri saya sakit.'],
  ], { forms: { plural: 'feet' }, topics: ['health'] }),
  v('mouse', 'noun', 'A2', '/maʊs/', null, 1, 'tikus; tetikus (mouse komputer)', 'a small animal; a device to move a cursor', [
    ['A [[mouse]] ran into the kitchen.', 'Seekor tikus berlari ke dapur.'],
  ], { forms: { plural: 'mice' }, topics: ['technology'] }),
  v('travel', 'verb', 'A2', '/ˈtrævəl/', null, 2, 'bepergian, berwisata', 'to go from one place to another, often far', [
    ['They [[travel]] to Japan every year.', 'Mereka berwisata ke Jepang setiap tahun.'],
  ], { forms: { past: 'traveled', pastParticiple: 'traveled', ing: 'traveling' }, noteId: 'Ejaan UK: travelled, travelling (huruf l digandakan).', topics: ['travel'] }),
  v('airport', 'noun', 'A2', '/ˈerpɔːrt/', '/ˈeəpɔːt/', 2, 'bandara', 'a place where planes land and take off', [
    ['We arrived at the [[airport]] early.', 'Kami tiba di bandara lebih awal.'],
  ], { wordParts: ['wp_port'], topics: ['travel'] }),
  v('headache', 'noun', 'A2', '/ˈhedeɪk/', null, 2, 'sakit kepala', 'a pain in your head', [
    ['I have a terrible [[headache]].', 'Saya sakit kepala parah.'],
  ], { irregularSpelling: true, noteId: 'ch di sini dibaca /k/.', topics: ['health'] }),
  v('download', 'verb', 'A2', '/ˌdaʊnˈloʊd/', '/ˌdaʊnˈləʊd/', 2, 'mengunduh', 'to copy data from the internet to a device', [
    ['You can [[download]] the app for free.', 'Kamu bisa mengunduh aplikasinya gratis.'],
  ], { topics: ['technology'] }),
  v('meeting', 'noun', 'A2', '/ˈmiːtɪŋ/', null, 2, 'rapat, pertemuan', 'an event where people talk together', [
    ['The [[meeting]] starts at nine.', 'Rapatnya mulai jam sembilan.'],
  ], { collocations: ['have a meeting', 'attend a meeting'], topics: ['work'] }),
  v('information', 'noun', 'A2', '/ˌɪnfərˈmeɪʃən/', '/ˌɪnfəˈmeɪʃən/', 4, 'informasi', 'facts about something', [
    ['I need more [[information]] about the course.', 'Saya butuh informasi lebih banyak tentang kursus itu.'],
  ], { wordParts: ['wp_tion'], noteId: 'Tidak bisa dijamakkan: bukan "informations".' }),
  v('borrow', 'verb', 'A2', '/ˈbɑːroʊ/', '/ˈbɒrəʊ/', 2, 'meminjam (dari orang lain)', 'to take something and give it back later', [
    ['Can I [[borrow]] your pen?', 'Boleh saya pinjam pulpenmu?'],
  ], { noteId: 'borrow = meminjam DARI; lend = meminjamkan KEPADA. Bahasa Indonesia memakai "pinjam" untuk keduanya.', family: ['v_lend_verb'] }),
  v('lend', 'verb', 'A2', '/lend/', null, 1, 'meminjamkan (kepada orang lain)', 'to give something to someone for a short time', [
    ['Could you [[lend]] me some money?', 'Bisakah kamu meminjamkan saya sejumlah uang?'],
  ], { forms: { past: 'lent', pastParticiple: 'lent' }, family: ['v_borrow_verb'] }),
  v('careful', 'adjective', 'A2', '/ˈkerfəl/', '/ˈkeəfəl/', 2, 'hati-hati, teliti', 'giving attention to avoid mistakes or danger', [
    ['Be [[careful]] when you cross the road.', 'Hati-hati saat menyeberang jalan.'],
  ], { wordParts: ['wp_ful'], family: ['v_careless_adjective'] }),
  v('careless', 'adjective', 'A2', '/ˈkerləs/', '/ˈkeələs/', 2, 'ceroboh', 'not giving enough attention', [
    ['It was a [[careless]] mistake.', 'Itu kesalahan karena ceroboh.'],
  ], { wordParts: ['wp_less'], family: ['v_careful_adjective'] }),
  v('unhappy', 'adjective', 'A2', '/ʌnˈhæpi/', null, 3, 'tidak bahagia, sedih', 'not happy', [
    ['He looked [[unhappy]] about the result.', 'Dia tampak tidak senang dengan hasilnya.'],
  ], { wordParts: ['wp_un'], family: ['v_happy_adjective'] }),
  v('prepare', 'verb', 'A2', '/prɪˈper/', '/prɪˈpeə/', 2, 'menyiapkan', 'to make something ready', [
    ['I need to [[prepare]] for the exam.', 'Saya perlu bersiap untuk ujian.'],
  ], { wordParts: ['wp_pre'], family: ['v_preparation_noun'] }),
  v('decide', 'verb', 'A2', '/dɪˈsaɪd/', null, 2, 'memutuskan', 'to choose after thinking', [
    ['We [[decided]] to stay at home.', 'Kami memutuskan untuk tetap di rumah.'],
  ], { family: ['v_decision_noun', 'v_decisive_adjective'] }),
  v('recommend', 'verb', 'A2', '/ˌrekəˈmend/', null, 3, 'merekomendasikan, menyarankan', 'to say that something is good or suitable', [
    ['Can you [[recommend]] a good restaurant?', 'Bisa sarankan restoran yang enak?'],
  ], { family: ['v_recommendation_noun'], noteId: 'Satu c, dua m: re-com-mend.' }),
  v('comfortable', 'adjective', 'A2', '/ˈkʌmftərbəl/', '/ˈkʌmftəbəl/', 3, 'nyaman', 'making you feel relaxed', [
    ['This chair is very [[comfortable]].', 'Kursi ini sangat nyaman.'],
  ], { wordParts: ['wp_able'], irregularSpelling: true, noteId: 'Biasanya diucapkan 3 suku kata: COMF-ter-ble.' }),
  v('enough', 'determiner', 'A2', '/ɪˈnʌf/', null, 2, 'cukup', 'as much as is needed', [
    ['We have [[enough]] time.', 'Kita punya cukup waktu.'],
  ], { irregularSpelling: true, noteId: 'gh di akhir dibaca /f/.' }),
  v('pretty', 'adverb', 'A2', '/ˈprɪti/', null, 2, 'cukup, lumayan', 'fairly; quite', [
    ['The test was [[pretty]] easy.', 'Ujiannya lumayan mudah.'],
  ], { noteId: 'Sebagai adjektiva berarti "cantik"; sebagai adverbia berarti "cukup/lumayan".', irregularSpelling: true }),
  v('give up', 'phrasal_verb', 'A2', '/ɡɪv ˈʌp/', null, 2, 'menyerah; berhenti melakukan', 'to stop trying or stop doing something', [
    ['Don\'t [[give up]]! You can do it.', 'Jangan menyerah! Kamu pasti bisa.'],
  ], { forms: { past: 'gave up', pastParticiple: 'given up' } }),
  v('look for', 'phrasal_verb', 'A2', '/ˈlʊk fɔːr/', '/ˈlʊk fɔː/', 2, 'mencari', 'to try to find something', [
    ['I am [[looking for]] my keys.', 'Saya sedang mencari kunci saya.'],
  ]),

  // ───────────── B1 ─────────────
  v('actually', 'adverb', 'B1', '/ˈæktʃuəli/', null, 4, 'sebenarnya', 'in fact; really', [
    ['[[Actually]], I don\'t like coffee.', 'Sebenarnya, saya tidak suka kopi.'],
  ], { wordParts: ['wp_ly'], falseFriend: { idWord: 'aktual', noteId: '"Aktual" berarti terkini (up-to-date); actually berarti "sebenarnya".' } }),
  v('sympathy', 'noun', 'B1', '/ˈsɪmpəθi/', null, 3, 'rasa iba, belas kasihan', 'feeling sorry for someone who has a problem', [
    ['I have a lot of [[sympathy]] for the victims.', 'Saya sangat iba pada para korban.'],
  ], { falseFriend: { idWord: 'simpati', noteId: '"Simpati" sering berarti rasa suka; sympathy lebih ke rasa iba atas kesusahan orang.' } }),
  v('decision', 'noun', 'B1', '/dɪˈsɪʒən/', '/dɪˈsɪʒn/', 3, 'keputusan', 'a choice you make after thinking', [
    ['It was a difficult [[decision]].', 'Itu keputusan yang sulit.'],
  ], { wordParts: ['wp_tion'], family: ['v_decide_verb', 'v_decisive_adjective'], collocations: ['make a decision'] }),
  v('decisive', 'adjective', 'B2', '/dɪˈsaɪsɪv/', null, 3, 'tegas; menentukan', 'able to decide quickly; very important for the result', [
    ['She is a [[decisive]] leader.', 'Dia pemimpin yang tegas.'],
  ], { family: ['v_decide_verb', 'v_decision_noun'] }),
  v('negotiate', 'verb', 'B1', '/nɪˈɡoʊʃieɪt/', '/nɪˈɡəʊʃieɪt/', 4, 'bernegosiasi, merundingkan', 'to discuss something to reach an agreement', [
    ['We need to [[negotiate]] a better price.', 'Kita perlu menegosiasikan harga yang lebih baik.'],
  ], { syllableSplit: 'ne.go.ti.ate', stress: 1, family: ['v_negotiation_noun'], collocations: ['negotiate a contract', 'negotiate with', 'negotiate a price'], topics: ['work'] }),
  v('negotiation', 'noun', 'B1', '/nɪˌɡoʊʃiˈeɪʃən/', '/nɪˌɡəʊʃiˈeɪʃn/', 5, 'negosiasi, perundingan', 'formal discussion to reach an agreement', [
    ['The [[negotiation]] took three hours.', 'Negosiasinya memakan waktu tiga jam.'],
  ], { wordParts: ['wp_tion'], family: ['v_negotiate_verb'], topics: ['work'] }),
  v('recommendation', 'noun', 'B1', '/ˌrekəmenˈdeɪʃən/', '/ˌrekəmenˈdeɪʃn/', 5, 'rekomendasi, saran', 'a suggestion that something is good', [
    ['I bought this book on your [[recommendation]].', 'Saya membeli buku ini atas rekomendasimu.'],
  ], { syllableSplit: 'rec.om.men.da.tion', stress: 3, wordParts: ['wp_tion'], family: ['v_recommend_verb'] }),
  v('preview', 'noun', 'B1', '/ˈpriːvjuː/', null, 2, 'pratinjau', 'a chance to see something before others', [
    ['Click here to see a [[preview]] of the file.', 'Klik di sini untuk melihat pratinjau berkas.'],
  ], { wordParts: ['wp_pre', 'wp_view'], topics: ['technology'] }),
  v('predict', 'verb', 'B1', '/prɪˈdɪkt/', null, 2, 'meramalkan, memprediksi', 'to say what will happen in the future', [
    ['Nobody can [[predict]] the future.', 'Tidak ada yang bisa meramalkan masa depan.'],
  ], { wordParts: ['wp_pre', 'wp_dict'] }),
  v('preparation', 'noun', 'B1', '/ˌprepəˈreɪʃən/', '/ˌprepəˈreɪʃn/', 4, 'persiapan', 'the act of getting ready', [
    ['Good [[preparation]] is the key to success.', 'Persiapan yang baik adalah kunci sukses.'],
  ], { wordParts: ['wp_pre', 'wp_tion'], family: ['v_prepare_verb'] }),
  v('interview', 'noun', 'B1', '/ˈɪntərvjuː/', '/ˈɪntəvjuː/', 3, 'wawancara', 'a formal meeting to ask someone questions', [
    ['I have a job [[interview]] tomorrow.', 'Saya ada wawancara kerja besok.'],
  ], { wordParts: ['wp_view'], collocations: ['job interview', 'have an interview'], topics: ['work'] }),
  v('salary', 'noun', 'B1', '/ˈsæləri/', null, 3, 'gaji', 'money you get every month for your job', [
    ['The [[salary]] is paid at the end of the month.', 'Gaji dibayar di akhir bulan.'],
  ], { topics: ['work'] }),
  v('experience', 'noun', 'B1', '/ɪkˈspɪriəns/', '/ɪkˈspɪəriəns/', 4, 'pengalaman', 'knowledge or skill from doing something', [
    ['Do you have any work [[experience]]?', 'Apakah kamu punya pengalaman kerja?'],
  ], { topics: ['work'] }),
  v('environment', 'noun', 'B1', '/ɪnˈvaɪrənmənt/', null, 4, 'lingkungan', 'the natural world around us', [
    ['We must protect the [[environment]].', 'Kita harus melindungi lingkungan.'],
  ], { irregularSpelling: true, noteId: 'Huruf n sebelum m sering hampir tidak terdengar.' }),
  v('unbelievable', 'adjective', 'B1', '/ˌʌnbɪˈliːvəbəl/', '/ˌʌnbɪˈliːvəbl/', 5, 'luar biasa; sulit dipercaya', 'very surprising; hard to believe', [
    ['The view from the top was [[unbelievable]].', 'Pemandangan dari puncak luar biasa.'],
  ], { wordParts: ['wp_un', 'wp_able'] }),
  v('misunderstand', 'verb', 'B1', '/ˌmɪsʌndərˈstænd/', '/ˌmɪsʌndəˈstænd/', 4, 'salah paham', 'to understand something wrongly', [
    ['Please don\'t [[misunderstand]] me.', 'Tolong jangan salah paham.'],
  ], { wordParts: ['wp_mis'], forms: { past: 'misunderstood', pastParticiple: 'misunderstood' } }),
  v('rewrite', 'verb', 'B1', '/ˌriːˈraɪt/', null, 2, 'menulis ulang', 'to write something again in a different way', [
    ['Please [[rewrite]] this paragraph.', 'Tolong tulis ulang paragraf ini.'],
  ], { wordParts: ['wp_re'], forms: { past: 'rewrote', pastParticiple: 'rewritten' }, family: ['v_write_verb'] }),
  v('disagree', 'verb', 'B1', '/ˌdɪsəˈɡriː/', null, 3, 'tidak setuju', 'to have a different opinion', [
    ['I [[disagree]] with you.', 'Saya tidak setuju denganmu.'],
  ], { wordParts: ['wp_dis'] }),
  v('kindness', 'noun', 'B1', '/ˈkaɪndnəs/', null, 2, 'kebaikan', 'the quality of being kind', [
    ['Thank you for your [[kindness]].', 'Terima kasih atas kebaikanmu.'],
  ], { wordParts: ['wp_ness'] }),
  v('impossible', 'adjective', 'B1', '/ɪmˈpɑːsəbəl/', '/ɪmˈpɒsəbl/', 4, 'mustahil, tidak mungkin', 'not able to happen', [
    ['Nothing is [[impossible]].', 'Tidak ada yang mustahil.'],
  ], { wordParts: ['wp_in', 'wp_able'] }),
  v('transport', 'noun', 'B1', '/ˈtrænspɔːrt/', '/ˈtrænspɔːt/', 2, 'transportasi, angkutan', 'a way of carrying people or goods', [
    ['Public [[transport]] in this city is cheap.', 'Transportasi umum di kota ini murah.'],
  ], { wordParts: ['wp_port'], noteId: 'AS lebih sering memakai transportation.', topics: ['travel'] }),
  v('inspect', 'verb', 'B1', '/ɪnˈspekt/', null, 2, 'memeriksa', 'to look at something carefully', [
    ['The officer [[inspected]] our bags.', 'Petugas memeriksa tas kami.'],
  ], { wordParts: ['wp_spect'] }),
  v('dictionary', 'noun', 'A2', '/ˈdɪkʃəneri/', '/ˈdɪkʃənri/', 4, 'kamus', 'a book or app that explains words', [
    ['Look the word up in a [[dictionary]].', 'Cari kata itu di kamus.'],
  ], { wordParts: ['wp_dict'], topics: ['school'] }),
];

export const VOCAB_BY_ID: Record<string, VocabItem> = Object.fromEntries(VOCAB.map((x) => [x.id, x]));
