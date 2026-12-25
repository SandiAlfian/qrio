// Logika penilaian Try Out SKD CPNS — murni (tanpa side effect), mudah dites.
// Aturan KepmenPANRB 674/2026:
//   TWK/TIU: benar 5, salah atau kosong 0.
//   TKP: skor opsi terpilih 1-5, kosong 0.
//   Lulus = ketiga kategori memenuhi ambang batasnya masing-masing.

import { CATEGORY_ORDER, CATEGORY_SPECS, POINTS_PER_CORRECT, SKD_MAX_SCORE } from "@/constants/skd";
import type { AnswerMap, Category, SkdQuestion } from "@/types/skd";

export type Verdict = "correct" | "incorrect" | "unanswered";

export interface QuestionResult {
  questionId: string;
  category: Category;
  submateri: string;
  /** Poin yang diperoleh peserta untuk soal ini. */
  score: number;
  verdict: Verdict;
  /** Opsi terpilih peserta (null = kosong). */
  selectedOptionId: string | null;
}

export interface CategoryResult {
  category: Category;
  score: number;
  maxScore: number;
  threshold: number;
  passed: boolean;
  correct: number;
  incorrect: number;
  unanswered: number;
  /** Jumlah soal kategori ini pada percobaan (hanya hasil skoring server). */
  count?: number;
}

export interface ExamResult {
  categories: CategoryResult[];
  totalScore: number;
  maxScore: number;
  /** Lulus hanya bila ketiga kategori lolos ambang batas. */
  passed: boolean;
  questions: QuestionResult[];
}

/** Poin satu soal dari jawaban peserta. TWK/TIU pakai kunci; TKP pakai skor opsi. */
export function scoreQuestion(question: SkdQuestion, selectedOptionId: string | null): QuestionResult {
  const base = {
    questionId: question.id,
    category: question.category,
    submateri: question.submateri,
    selectedOptionId,
  };

  if (selectedOptionId === null) {
    return { ...base, score: 0, verdict: "unanswered" };
  }

  if (question.category === "TKP") {
    const option = question.options.find((o) => o.id === selectedOptionId);
    const score = option?.score ?? 0;
    // TKP dinilai skor, bukan benar/salah. verdict dipakai untuk filter
    // pembahasan: optimal (5) vs kurang optimal (1-4) vs kosong.
    return { ...base, score, verdict: score === POINTS_PER_CORRECT ? "correct" : "incorrect" };
  }

  const isCorrect = question.correctOptionId === selectedOptionId;
  return { ...base, score: isCorrect ? POINTS_PER_CORRECT : 0, verdict: isCorrect ? "correct" : "incorrect" };
}

/** Hitung hasil per kategori + total dari seluruh soal & jawaban. */
export function scoreExam(questions: SkdQuestion[], answers: AnswerMap): ExamResult {
  const results = questions.map((q) => scoreQuestion(q, answers[q.id] ?? null));

  const categories: CategoryResult[] = CATEGORY_ORDER.map((category) => {
    const spec = CATEGORY_SPECS[category];
    const inCategory = results.filter((r) => r.category === category);
    const score = inCategory.reduce((sum, r) => sum + r.score, 0);
    return {
      category,
      score,
      maxScore: spec.maxScore,
      threshold: spec.threshold,
      passed: score >= spec.threshold,
      correct: inCategory.filter((r) => r.verdict === "correct").length,
      incorrect: inCategory.filter((r) => r.verdict === "incorrect").length,
      unanswered: inCategory.filter((r) => r.verdict === "unanswered").length,
    };
  });

  const totalScore = categories.reduce((sum, c) => sum + c.score, 0);
  return {
    categories,
    totalScore,
    maxScore: SKD_MAX_SCORE,
    passed: categories.every((c) => c.passed),
    questions: results,
  };
}

/** Filter hasil pembahasan: semua / salah / kosong (ragu ditangani terpisah via FlagMap). */
export function filterResults(
  results: QuestionResult[],
  filter: "all" | "incorrect" | "unanswered"
): QuestionResult[] {
  if (filter === "all") return results;
  return results.filter((r) => r.verdict === filter);
}
