// Penyimpanan sesi ujian, riwayat hasil, dan favorit via localStorage.
// Dipakai pada MODE INTERNAL (tanpa login) — lihat docs/auth-global-plan.md.
//
// Struktur data:
// - Sesi ujian berjalan disimpan sebagai satu "active attempt" per perangkat.
//   Timer disimpan sebagai `expiresAt` (epoch ms): reload/perangkat tidak
//   mereset waktu — sisa waktu dihitung dari jam lokal - expiresAt.
// - Attempt selesai disimpan sebagai AttemptRecord (berisi `result` hasil
//   scoreExam, dihitung klien saat submit).
// - Key memakai prefix `qrio.v2.*` supaya data demo Fase B (tanpa `result`)
//   tidak tercampur.
//
// Akses hanya dari komponen client (dipanggil di dalam useEffect).

import type { ExamResult } from "@/lib/scoring";
import type { AnswerMap, Category } from "@/types/skd";

export type ExamFilter = { kategori?: Category; submateri?: string } | null;

/** Sesi ujian yang masih berjalan (belum dikirim). */
export type ActiveAttempt = {
  id: string;
  packageId: string;
  filter: ExamFilter;
  answers: AnswerMap;
  flags: Record<string, boolean>;
  /** Soal tampil terakhir (dipulihkan saat resume). */
  currentId: string;
  startedAt: number;
  /** Epoch ms — sumber kebenaran waktu habis; reload tidak mereset timer. */
  expiresAt: number;
};

/** Ujian yang sudah dikirim + hasil skoring. */
export type AttemptRecord = {
  id: string;
  packageId: string;
  filter: ExamFilter;
  answers: AnswerMap;
  flags: Record<string, boolean>;
  startedAt: number;
  submittedAt: number;
  durationSeconds: number;
  elapsedSeconds: number;
  /** Hasil scoreExam saat submit. */
  result: ExamResult;
};

const ACTIVE_KEY = "qrio.v2.exam.active";
const ATTEMPTS_KEY = "qrio.v2.exam.attempts";
const FAVORITES_KEY = "qrio.v2.exam.favorites";

/** Batas jumlah riwayat yang disimpan (terbaru didahulukan). */
const MAX_ATTEMPTS = 50;

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

/** Tulis JSON. false = gagal (kuota penuh / mode privat memblokir tulis). */
function writeJson(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // abaikan
  }
}

// --- Riwayat attempt ------------------------------------------------------
// (dideklarasikan sebelum sesi aktif: loadActiveAttempt memakai getAttempt)

export function loadAttempts(): AttemptRecord[] {
  const all = readJson<AttemptRecord[]>(ATTEMPTS_KEY);
  return Array.isArray(all) ? all : [];
}

export function getAttempt(id: string): AttemptRecord | null {
  return loadAttempts().find((a) => a.id === id) ?? null;
}

/** Simpan attempt (terbaru didahulukan; ganti jika id sama; cap MAX_ATTEMPTS). */
export function addAttempt(record: AttemptRecord): void {
  const all = loadAttempts().filter((a) => a.id !== record.id);
  all.unshift(record);
  writeJson(ATTEMPTS_KEY, all.slice(0, MAX_ATTEMPTS));
}

// --- Sesi aktif -----------------------------------------------------------

/**
 * Sesi yang masih bisa dilanjutkan. Mengembalikan null bila tidak ada,
 * rusak, ATAU id-nya sudah masuk riwayat (zombie dari tab lain yang sudah
 * mengirim ujian).
 */
export function loadActiveAttempt(): ActiveAttempt | null {
  const active = readJson<ActiveAttempt>(ACTIVE_KEY);
  if (!active || typeof active.id !== "string") return null;
  if (getAttempt(active.id)) {
    removeKey(ACTIVE_KEY);
    return null;
  }
  return active;
}

/**
 * Simpan sesi aktif. false = gagal (kuota penuh / mode privat) — penulis
 * (autosave) wajib menampilkannya ke pengguna. Sesi yang sudah jadi riwayat
 * tidak ditulis ulang (dicegah agar tidak "zombie" hidup lagi).
 */
export function saveActiveAttempt(attempt: ActiveAttempt): boolean {
  if (getAttempt(attempt.id)) {
    removeKey(ACTIVE_KEY);
    return true;
  }
  return writeJson(ACTIVE_KEY, attempt);
}

/** Hapus sesi aktif. `id` opsional: hanya hapus kalau id-nya cocok (anti tab lain menimpa). */
export function clearActiveAttempt(id?: string): void {
  if (id !== undefined) {
    const active = readJson<ActiveAttempt>(ACTIVE_KEY);
    if (!active || active.id !== id) return;
  }
  removeKey(ACTIVE_KEY);
}

// --- Favorit ------------------------------------------------------

export function loadFavorites(): string[] {
  const all = readJson<string[]>(FAVORITES_KEY);
  return Array.isArray(all) ? all.filter((x) => typeof x === "string") : [];
}

export function saveFavorites(ids: string[]): boolean {
  return writeJson(FAVORITES_KEY, [...new Set(ids)]);
}
