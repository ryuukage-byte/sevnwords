# UI Positioning Standard

> "Every UI component must behave correctly within its intended viewport, regardless of document
> scroll position, parent layout, or device dimensions."

## Overlay

- Semua overlay layar penuh (Recall, Belajar, Tes Level, Onboarding, Kartu Status, Arcade, Menara) dan
  dialog (konfirmasi, tambah ke deck, buat deck) dirender lewat `ViewportPortal` / `ViewportDialog`
  (`src/components/ui/ViewportPortal.tsx`) ke `document.body`.
- Latar: `fixed inset-0 overflow-y-auto overscroll-contain`. Dialog di dalamnya memakai `my-auto`.
- Kunci gulir body hanya lewat `useBodyScrollLock` (dihitung per-lapisan, aman untuk overlay bertumpuk).
  Jangan menulis `document.body.style.overflow` di tempat lain.

## Skala z-index

| Lapisan                       | z    |
| ----------------------------- | ---- |
| Konten halaman                | auto |
| Header lengket                | 30   |
| Navigasi bawah                | 40   |
| Overlay layar penuh (default) | 60   |
| Upacara naik level / Ascend   | 85   |
| Dialog / bottom sheet         | 80   |
| Toast, "+EXP" melayang        | 90   |
| Kanvas konfeti                | 120  |

## Animasi overlay

`ViewportPortal`/`ViewportDialog` memakai `motion` untuk masuk/keluar. Transform hanya selama animasi
(berakhir di `none`), jadi tidak menciptakan containing block yang menetap. Overlay rute dibungkus
`AnimatePresence` di `App.tsx` agar animasi keluar sempat diputar.

## Tata letak

- Pembungkus tata letak (`main`, `Page`, panel) tidak boleh memiliki `transform`, `filter`,
  `perspective`, `will-change: transform`, atau `contain` yang menetap — itu memutus `position: fixed`.
- Elemen yang mengambang di atas navigasi bawah memakai
  `calc(var(--nav-h) + env(safe-area-inset-bottom) + …)`.
- Dropdown: menu `absolute` + lapisan penutup `data-dismiss-layer`.

Dijaga oleh `src/utils/viewportPositioning.test.ts`.
