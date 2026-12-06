# sevnwords

Web app (PWA) belajar bahasa Inggris untuk penutur Indonesia, gaya RPG (nama kerja di dokumen: "SevnQuest English").
UI berbahasa Indonesia. Dokumen produk: `docs/PRD.md`; peta fitur: `docs/FEATURE_MAPPING.md`;
skema konten: `docs/CONTENT_MODEL.md`; ekonomi: `docs/ECONOMY.md`; gaya visual: `docs/DESIGN_SYSTEM.md`.

Stack: Vite + React + TypeScript + Tailwind v4, vitest. Local-first: satu save di `localStorage`
(`seq_save_v1`) lewat `GameProvider` (`src/state/GameContext.tsx`). Router hash (`src/state/router.ts`).

Perintah: `npm run dev` · `npm run lint` (tsc) · `npm test` · `npm run build`.
Semua harus hijau sebelum menyatakan pekerjaan selesai.

## ATURAN UTAMA — DILARANG SPARKLE

- **Jangan pernah** memakai ikon, emoji, simbol, atau efek "sparkle"/berkilau di mana pun (ikon lucide
  `Sparkle*`, `WandSparkles`, emoji bintang berkilau — daftar di `src/utils/noSparkle.test.ts`, animasi twinkle/glitter).
- Untuk menandai "baru"/"spesial" pakai `Rocket`, `Lightbulb`, `Zap`, `Star`, `Megaphone`, `Wand`, dll.
- Dijaga `src/utils/noSparkle.test.ts`. Jika gagal, hapus sparkle-nya — **jangan** melonggarkan tesnya.

## ATURAN UTAMA — VIEWPORT & POSITIONING INTEGRITY

Dokumen lengkap: `docs/architecture/UI_POSITIONING_STANDARD.md`.

- Overlay layar penuh & dialog **wajib** lewat `ViewportPortal` / `ViewportDialog`
  (`src/components/ui/ViewportPortal.tsx`) ke `document.body`.
- Kunci gulir hanya lewat `useBodyScrollLock`. Dilarang menulis `document.body.style.overflow` langsung.
- Pembungkus tata letak tidak boleh mendapat `transform`/`filter`/`perspective`/`contain` yang menetap.
- Ikuti skala z-index di dokumen standar; elemen di atas navigasi bawah memperhitungkan `--nav-h` + safe-area.
- Dijaga `src/utils/viewportPositioning.test.ts`.

## ATURAN UTAMA — GAYA LINEN & LETTERPRESS (TANPA GRADIENT)

- Design system di `src/index.css`: token `bg-base`, `bg-card`, `bg-elevated`, `bg-inset`, `text-ink`,
  `text-ink-2`, `text-ink-3`, `text-primary`, `text-gold`, warna kategori `--c-*`; kelas `panel`,
  `panel-stitched`, `skeuo-grain`, `chip`, `btn`, `seg`, `option`, `wax-seal`.
- **Dilarang gradient dekoratif** pada panel/kartu/chip. Pakai permukaan polos token + serat linen
  (`<div className="skeuo-grain" />`) dan bingkai ex libris (`panel-stitched`).
- **Tanpa motif Jepang**. Motif: perpustakaan, buku, pena bulu, segel lilin.
- Warna gold/brass **hanya** untuk hadiah (EXP, koin, milestone).

## ATURAN — MOTION & UMPAN BALIK (diadaptasi dari SevnQuest)

- Library gerak: `motion` (`motion/react`), dibungkus `MotionConfig reducedMotion="user"` di `App.tsx`.
  CSS menghormati `prefers-reduced-motion` (blok di akhir `src/index.css`).
- Token: `--ease-out` (masuk/keluar), `--ease-spring` (pegas: bar, flip). Animasi transform hanya
  **sementara** (keyframes/motion yang berakhir di `none`); jangan pernah menetap di pembungkus tata letak.
- Kelas siap pakai: `tab-enter` (otomatis di `<Page>`, kartu muncul bertahap), `rise` (+ `--i` untuk jeda),
  `seal-stamp` + `ink-ring` (segel lilin dicap), `combo-pop`, `shake`, `flip-stage`/`flip-card`/`flip-face`.
- Bunyi & getar **hanya** lewat `fx(sound, buzz)` dari `useGame()` (mengikuti setelan `sfx`/`haptics`).
  Jenis bunyi: `click`, `correct`, `wrong`, `coin`, `levelup`, `page`, `start` (`src/utils/audio.ts`).
- Perayaan: `celebrate({ kind: 'level' | 'tier', … })` → `CeremonyHost`. Sesi latihan (`Session`) menahan
  upacara sampai ditutup (`holdCelebrations`). Konfeti hanya lewat `celebrateConfetti` (persegi/bulat,
  palet token) — bentuk bintang dilarang (dijaga `noSparkle.test.ts`).
- Angka hadiah memakai `<CountUp>`; "+N EXP" melayang otomatis dari `award()`.
- Modul non-Home dimuat lewat `lazyWithRetry` dan dibungkus `ErrorBoundary` per modul.
- Overlay yang dibuka lewat state (bukan rute) otomatis menangkap tombol Kembali (`useBackButton`);
  overlay rute dibungkus `RoutedOverlay` di `App.tsx`.

## ATURAN KONTEN BAHASA INGGRIS

- **Jangan mengarang materi.** Arti, IPA, contoh, dan pembahasan berasal dari data `src/data/content/`.
  Bila data tidak ada, sembunyikan bagian itu atau tulis "belum ada data".
- **ID materi kanonik & stabil** (`v_<lemma>_<pos>`, `g_<slug>`, `wp_<morfem>`, `s_<fonem>`, `q_core_NNN`).
  Jangan mengganti ID yang sudah rilis; mastery pemain bergantung padanya.
- **Ejaan UK/US**: tampilkan sesuai setelan `accent`; penilaian menerima keduanya.
- **IPA** selalu di antara garis miring `/…/`, dirender dengan `--font-ipa`.
- **Lisensi**: dilarang menyalin daftar kata/definisi/soal berhak cipta (Oxford 3000/5000, EVP,
  kamus komersial, soal resmi TOEFL/IELTS/TOEIC). Setiap materi menyimpan `sources`.
- Seluruh konten awal berstatus `reviewStatus: 'machine'`. Selama belum ada kurasi manusia,
  `ALLOW_UNREVIEWED_IN_CORE` di `src/data/featureFlags.ts` bernilai `true`; setelah kurasi, ubah ke `false`
  sehingga hanya materi `reviewed` yang masuk kurikulum inti dan Recall otomatis.
- Integritas data dijaga `src/data/content.golden.test.ts`.

## ATURAN SISTEM

- Semua EXP/gold lewat pintu tunggal `awardExp` (`src/engine/actions.ts`) + `REWARD_POLICY`
  (`src/engine/reward/policy.ts`); dari UI lewat `award()` di `GameContext`. Jangan menambah EXP langsung.
- Hasil Recall harus dari jawaban yang **dinilai sistem**, bukan penilaian diri ("ingat/lupa").
- Storage key hanya didefinisikan di `src/state/storageKeys.ts` dengan prefiks `seq_`.
- Fitur yang belum siap ditutup lewat `src/data/featureFlags.ts`, bukan dihapus.
- Tidak ada aksara Jepang/CJK di `src/` (dijaga `src/utils/noCjk.test.ts`).
