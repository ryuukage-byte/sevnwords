# sevnwords

Belajar bahasa Inggris ala RPG untuk penutur Indonesia — PWA local-first.
Kosakata, Word Parts, Grammar, dan Sounds (CEFR Pre-A1 → B2) dengan Recall berbasis SRS,
misi harian, tier & gerbang Ascend, Bank Soal + Bedah Soal, Verb Forms Dojo, Arcade, Menara Bahasa,
dan Notebook (deck, flashcard, latihan ejaan).

## Menjalankan

```bash
npm install
npm run dev      # server pengembangan
npm run lint     # cek tipe (tsc)
npm test         # vitest
npm run build    # build produksi ke dist/
```

## Deploy

Setiap push ke `main` dibangun dan dipublikasikan ke GitHub Pages oleh
`.github/workflows/deploy-pages.yml` (base path `/<nama-repo>/` lewat `BASE_PATH`).
Sekali saja: aktifkan di **Settings → Pages → Source: GitHub Actions**.

## Struktur

- `src/data/content/` — konten (vocab, word parts, grammar, sounds, soal). Semua berstatus `machine`
  (ditulis untuk proyek ini, belum dikurasi manusia).
- `src/engine/` — logika murni: level & ekonomi, SRS/Recall, kurikulum, latihan, placement, menara,
  morfologi (infleksi & lematisasi), penilaian ejaan.
- `src/state/` — `GameProvider`, penyimpanan lokal, router hash.
- `src/views/`, `src/components/` — UI ("Linen & Letterpress").
- `docs/` — PRD, peta fitur, model konten, ekonomi, design system, roadmap.

## Status

Fitur yang ditutup lewat `src/data/featureFlags.ts` (belum dibangun): sinkron cloud & papan peringkat
global, Dungeon, Listening, Reading, monetisasi, kelas, kotak surat, maskot, speaking.

## Atribusi

Konten kosakata, contoh kalimat, IPA, word parts, grammar, dan soal ditulis khusus untuk proyek ini
(sumber `own`). Tidak ada daftar kata atau soal berhak cipta yang disalin. Font: Fraunces, Atkinson
Hyperlegible, JetBrains Mono, Noto Sans (SIL Open Font License). Ikon: Lucide (ISC).
