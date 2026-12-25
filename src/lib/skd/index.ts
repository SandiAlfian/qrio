// Bank soal CONTOH untuk UI dummy Qrio.
// SEMUA soal di sini latihan mandiri berlabel "contoh" - bukan soal resmi BKN,
// bukan bocoran ujian. Sumber seed asli (lisensi MIT) ditambahkan di Fase C.
import { contohTiu } from "./tiu";
import { contohTkp } from "./tkp";
import { contohTwk } from "./twk";
import type { Category, SkdQuestion } from "@/types/skd";

export interface TryoutPackage {
  id: string;
  title: string;
  description: string;
  /** Penanda paket dummy - tampil sebagai badge di UI. */
  isSample: boolean;
  questions: SkdQuestion[];
}

export const contohPackages: TryoutPackage[] = [
  {
    id: "paket-contoh-01",
    title: "Paket Contoh 01",
    description: "Latihan mini 22 soal untuk mengenal alur try out SKD.",
    isSample: true,
    questions: [...contohTwk, ...contohTiu, ...contohTkp],
  },
];

/**
 * "Pelayanan Publik" -> "pelayanan-publik" (dipakai route & param filter).
 * Tanda kurung dibuang dulu agar SELALU sama dengan slug material:
 * "Serial (Figural)" -> "serial", "Analogi (Figural)" -> "analogi" —
 * selisih ini dulu membuat chip latihan beranda jadi "paket kosong" dan
 * "ulangi soal salah" tidak pernah cocok untuk topik figural.
 */
export function submateriSlug(name: string): string {
  return name
    .replace(/\([^)]*\)/g, " ")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-");
}

/** Filter soal per kategori dan/atau submateri (slug). Tanpa filter = semua. */
export function filterQuestions(
  questions: SkdQuestion[],
  kategori?: Category,
  submateri?: string
): SkdQuestion[] {
  return questions.filter(
    (q) => (!kategori || q.category === kategori) && (!submateri || submateriSlug(q.submateri) === submateri)
  );
}

/** Submateri yang benar-benar punya soal di bank (untuk menu latihan). */
export function availableSubmateri(
  questions: Pick<SkdQuestion, "submateri" | "category">[]
): { slug: string; name: string; category: Category }[] {
  const seen = new Map<string, { slug: string; name: string; category: Category }>();
  for (const q of questions) {
    const slug = submateriSlug(q.submateri);
    if (!seen.has(slug)) seen.set(slug, { slug, name: q.submateri, category: q.category });
  }
  return [...seen.values()];
}
