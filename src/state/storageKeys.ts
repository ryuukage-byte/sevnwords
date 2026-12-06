/** Satu-satunya tempat mendefinisikan storage key. Semua berprefiks `seq_`. */
export const STORAGE_KEY_SAVE = 'seq_save_v1';
export const STORAGE_KEY_BOOT = 'seq_boot_v1';
export const ALL_STORAGE_KEYS = [STORAGE_KEY_SAVE, STORAGE_KEY_BOOT] as const;
/** sessionStorage: waktu terakhir muat-ulang otomatis karena chunk basi (lazyWithRetry). */
export const STORAGE_KEY_CHUNK_RELOAD = 'seq_chunk_reload_v1';
