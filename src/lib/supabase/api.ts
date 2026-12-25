// Lapisan data Supabase untuk semua halaman Qrio — MODE INTERNAL.
// Sesi & hasil disimpan di localStorage (src/lib/exam/storage.ts), bukan DB;
// klien hanya MEMBACA data dari Supabase:
// - `packages` + `exam_questions` (TANPA kunci): dibaca saat ujian berjalan.
// - `exam_questions_full` (DENGAN kunci): hanya diambil PASCA-submit
//   (hasil / pembahasan / pendalaman) — lihat docs/auth-global-plan.md.
//
// Untuk mode global (multiuser), bacaan kunci harus kembali lewat RPC
// ter-auth — jangan menambah konsumsi view penuh di halaman ujian.
import type {
  Category,
  QuestionExplanation,
  SkdOption,
  SkdQuestion,
} from "@/types/skd";

import { supabase } from "./client";

export interface PackageRow {
  id: string;
  title: string;
  description: string;
  is_sample: boolean;
  duration_seconds: number;
  created_at: string;
}

interface QuestionRow {
  id: string;
  package_id: string;
  category: Category;
  submateri: string;
  material_slug: string;
  text: string;
  options: SkdOption[];
  correct_option_id: string | null;
  explanation: QuestionExplanation | null;
  order_index: number;
}

/** Baris ringan untuk kartu/daftar (tanpa teks soal). */
export interface CatalogRow {
  package_id: string;
  category: Category;
  submateri: string;
  material_slug: string;
}

function toQuestion(row: QuestionRow): SkdQuestion {
  return {
    id: row.id,
    category: row.category,
    submateri: row.submateri,
    text: row.text,
    options: row.options,
    correctOptionId: row.correct_option_id ?? undefined,
    explanation: row.explanation ?? undefined,
  };
}

// --------------------------------------------------------------- katalog

export async function fetchPackages(): Promise<PackageRow[]> {
  const { data, error } = await supabase
    .from("packages")
    .select("*")
    .order("is_sample", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function fetchPackage(id: string): Promise<PackageRow | null> {
  const { data, error } = await supabase.from("packages").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data;
}

/**
 * Baris ringan semua soal (jumlah per paket/kategori + daftar submateri).
 * Dipaginasi: PostgREST membatasi 1000 baris per respons (katalog kini
 * melebihi itu - 10 paket x 110 + contoh).
 */
export async function fetchCatalog(): Promise<CatalogRow[]> {
  const rows: CatalogRow[] = [];
  const BATCH = 500;
  for (let from = 0; ; from += BATCH) {
    const { data, error } = await supabase
      .from("exam_questions")
      .select("package_id,category,submateri,material_slug")
      .range(from, from + BATCH - 1);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < BATCH) break;
  }
  return rows;
}

/** Soal lengkap satu paket TANPA kunci — untuk pengerjaan ujian. */
export async function fetchExamQuestions(packageId: string): Promise<SkdQuestion[]> {
  const { data, error } = await supabase
    .from("exam_questions")
    .select("*")
    .eq("package_id", packageId)
    .order("order_index", { ascending: true });
  if (error) throw error;
  return ((data ?? []) as QuestionRow[]).map(toQuestion);
}

// ------------------------------------------------- kunci (pasca-submit saja)

/**
 * Soal lengkap SATU PAKET termasuk kunci + pembahasan (view anon).
 * HANYA dipanggil setelah ujian dikirim (hasil/pembahasan) — jangan
 * dipanggil saat ujian masih berjalan.
 */
export async function fetchExamQuestionsFull(packageId: string): Promise<SkdQuestion[]> {
  const { data, error } = await supabase
    .from("exam_questions_full")
    .select("*")
    .eq("package_id", packageId)
    .order("order_index", { ascending: true });
  if (error) throw error;
  return ((data ?? []) as QuestionRow[]).map(toQuestion);
}

/**
 * Soal satu materi DENGAN kunci — untuk pendalaman (reveal jawaban).
 * Materi yang sama juga bisa mengandung soal paket yang belum selesai
 * dipakai; itu tidak masalah karena pendalaman memang mode belajar.
 * Urut: per paket dulu, lalu urutan ujian — order_index saja akan
 * mencampur soal 10 paket pada indeks yang sama (terlihat acak).
 */
export async function fetchStudyQuestionsFull(materialSlug: string): Promise<SkdQuestion[]> {
  const { data, error } = await supabase
    .from("exam_questions_full")
    .select("*")
    .eq("material_slug", materialSlug)
    .order("package_id", { ascending: true })
    .order("order_index", { ascending: true });
  if (error) throw error;
  return ((data ?? []) as QuestionRow[]).map(toQuestion);
}
