/** Fitur bertahap: pintu ditutup lewat saklar, kode tetap dikompilasi & dites. */
export const TOWER_ENABLED = true;
export const ARCADE_ENABLED = true;
export const DUNGEON_ENABLED = false; // fase 2
export const LISTENING_ENABLED = false; // fase 2
export const READING_ENABLED = false; // fase 2
export const CLOUD_SYNC_ENABLED = false; // butuh proyek Supabase baru
export const MONETIZATION_ENABLED = false; // fase 2
export const CLASSROOM_ENABLED = false; // fase 2
export const MAIL_ENABLED = false; // fase 2
export const MASCOT_ENABLED = false; // sampai aset siap
export const SPEAKING_ENABLED = false; // fase 3

/**
 * Selama konten masih fixture (`reviewStatus: 'machine'`), izinkan materi belum-dikurasi masuk
 * kurikulum & Recall. Matikan begitu konten `reviewed` cukup.
 */
export const ALLOW_UNREVIEWED_IN_CORE = true;
