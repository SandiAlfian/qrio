// Spesifikasi format & penilaian SKD CPNS.
// Sumber: KepmenPANRB 674/2026 — 110 soal, 100 menit, skor maks 550,
// ambang batas kebutuhan umum TWK 65 / TIU 80 / TKP 166.
// Jangan ubah angka tanpa cek dokumen resmi (docs/research-ui-tryout-skd.md bag. 1).

import type { Category } from "../types/skd";

export type ScoringMode = "binary" | "tkp";

export interface CategorySpec {
  category: Category;
  /** Jumlah butir soal dalam SKD penuh. */
  count: number;
  /** Skor maks kategori (count x 5). */
  maxScore: number;
  /** Ambang batas kebutuhan umum. */
  threshold: number;
  mode: ScoringMode;
}

export const SKD_MAX_SCORE = 550;
/** Poin per jawaban benar TWK/TIU; juga skor maksimal per opsi TKP. */
export const POINTS_PER_CORRECT = 5;

/** Urutan tampil: soal 1-30 TWK, 31-65 TIU, 66-110 TKP. */
export const CATEGORY_ORDER: Category[] = ["TWK", "TIU", "TKP"];

export const CATEGORY_SPECS: Record<Category, CategorySpec> = {
  TWK: { category: "TWK", count: 30, maxScore: 150, threshold: 65, mode: "binary" },
  TIU: { category: "TIU", count: 35, maxScore: 175, threshold: 80, mode: "binary" },
  TKP: { category: "TKP", count: 45, maxScore: 225, threshold: 166, mode: "tkp" },
};

/** Submateri per kategori sesuai kisi-kisi KepmenPANRB 674/2026. */
export const SUBMATERI: Record<Category, string[]> = {
  TWK: [
    "Nasionalisme",
    "Integritas",
    "Bela Negara",
    "Empat Konsensus Kebangsaan",
    "Bahasa Indonesia",
  ],
  TIU: [
    "Silogisme",
    "Penalaran Induktif",
    "Analitis",
    "Berhitung",
    "Deret Angka",
    "Perbandingan Kuantitatif",
    "Soal Cerita",
    "Serial",
    "Analogi",
    "Penalaran Matriks",
  ],
  TKP: [
    "Pelayanan Publik",
    "Jejaring Kerja",
    "Sosial Budaya",
    "Adaptasi TIK",
    "Profesionalisme",
    "Antiradikalisme",
  ],
};
