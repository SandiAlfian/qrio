"use client";

import { Badge } from "@/components/ui/Badge";
import { useI18n } from "@/lib/i18n";
import type { SkdQuestion } from "@/types/skd";

type Props = {
  question: SkdQuestion;
  /** Nomor urut tampil (1-based). */
  number: number;
  total: number;
};

/**
 * Kartu soal mode ujian: tenang, tanpa efek komik.
 * Kategori + submateri tampil sebagai konteks, bukan hiasan.
 */
export function QuestionCard({ question, number, total }: Props) {
  const { t } = useI18n();

  return (
    <section aria-labelledby="question-text" className="nb-card p-5">
      <header className="mb-3 flex flex-wrap items-center gap-2">
        <Badge color="bg-nb-blue">{question.category}</Badge>
        <Badge color="bg-white">{question.submateri}</Badge>
        <span className="ml-auto text-sm font-bold opacity-70">
          {t.exam.soal} {number} {t.exam.dari} {total}
        </span>
      </header>

      <p id="question-text" className="text-base font-medium leading-relaxed sm:text-lg">
        {question.text}
      </p>

      {question.image && (
        // Gambar soal dari bank; alt menjelaskan konteks soal.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={question.image}
          alt={`Ilustrasi soal nomor ${number}`}
          className="mt-4 max-h-72 w-full rounded-xl border-2 border-nb-ink object-contain"
        />
      )}
    </section>
  );
}
