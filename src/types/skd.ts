// Tipe bersama untuk domain Try Out SKD CPNS.
// Acuan format: KepmenPANRB 674/2026 (lihat docs/research-ui-tryout-skd.md).

export type Category = "TWK" | "TIU" | "TKP";

export interface SkdOption {
  /** Identitas stabil opsi ("a".."e"). Tetap benar walau urutan opsi diacak. */
  id: string;
  text: string;
  /** TKP saja: bobot 1-5. TWK/TIU tidak punya skor opsi. */
  score?: number;
}

export interface QuestionExplanation {
  /** Konsep yang diuji oleh soal ini. */
  concept: string;
  /** TIU: langkah penyelesaian berurutan. */
  steps?: string[];
  /** Alasan tiap opsi (key = SkdOption.id). Untuk TKP berisi alasan skor 1-5. */
  optionNotes?: Record<string, string>;
  /** Tips cepat bila ada. */
  tip?: string;
  /** Slug materi pendalaman terkait (tautan internal). */
  materialSlug?: string;
}

export interface SkdQuestion {
  id: string;
  category: Category;
  /** Submateri sesuai kisi-kisi 674/2026. */
  submateri: string;
  text: string;
  /** Soal figural/gambar (opsional). */
  image?: string;
  options: SkdOption[];
  /** TWK/TIU: id opsi yang benar. TKP: tidak dipakai (dinilai per opsi). */
  correctOptionId?: string;
  explanation?: QuestionExplanation;
}

/** questionId -> id opsi terpilih, atau null (belum dijawab). */
export type AnswerMap = Record<string, string | null>;
