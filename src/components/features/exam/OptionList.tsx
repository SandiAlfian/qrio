"use client";

import { ElementType } from "react";

import { useI18n } from "@/lib/i18n";
import type { SkdQuestion } from "@/types/skd";

type Props = {
  question: SkdQuestion;
  selectedOptionId: string | null;
  onSelect: (optionId: string) => void;
  /** true bila ujian sudah dikunci (kunci tidak boleh tampil sebelum selesai). */
  disabled?: boolean;
  /** Mode pembahasan: tampilkan kunci, skor TKP 1-5, dan alasan tiap opsi. */
  review?: boolean;
};

const LETTERS = ["A", "B", "C", "D", "E"];

/**
 * Daftar opsi jawaban. TWK/TIU: pilihan biasa.
 * TKP: skor tiap opsi TIDAK ditampilkan saat mengerjakan (hanya di review).
 * Aksesibel: input radio asli, status tidak hanya lewat warna (ada badge teks).
 */
export function OptionList({ question, selectedOptionId, onSelect, disabled = false, review = false }: Props) {
  const { t } = useI18n();
  const isTkp = question.category === "TKP";
  const Wrapper: ElementType = review ? "div" : "label";

  return (
    <ul className="space-y-3" role="list">
      {question.options.map((option, index) => {
        const selected = option.id === selectedOptionId;
        const isKey = review && option.id === question.correctOptionId;
        const note = review ? question.explanation?.optionNotes?.[option.id] : undefined;

        let tone = "bg-white hover:bg-nb-yellow/30";
        if (review) {
          if (isKey) tone = "bg-nb-green";
          else if (selected) tone = isTkp ? "bg-nb-blue" : "bg-nb-red";
          else tone = "bg-white";
        } else if (selected) {
          tone = "bg-nb-blue shadow-nb-sm";
        } else if (disabled) {
          tone = "bg-white opacity-70";
        }

        return (
          <li key={option.id}>
            <Wrapper
              className={`flex items-start gap-3 rounded-xl border-[3px] border-nb-ink p-3 transition-all sm:p-4 ${tone} ${
                review || disabled ? "" : "cursor-pointer"
              }`}
            >
              {!review && (
                <input
                  type="radio"
                  name={`soal-${question.id}`}
                  value={option.id}
                  checked={selected}
                  disabled={disabled}
                  onChange={() => onSelect(option.id)}
                  className="sr-only"
                />
              )}
              <span
                aria-hidden="true"
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-nb-ink text-sm font-bold ${
                  selected || (review && isKey) ? "bg-nb-ink text-white" : "bg-nb-yellow text-nb-ink"
                }`}
              >
                {LETTERS[index] ?? "?"}
              </span>

              <span className="min-w-0 flex-1">
                <span className="block pt-0.5 text-sm font-medium leading-relaxed sm:text-base">{option.text}</span>
                {note && <span className="mt-1 block text-xs font-medium leading-relaxed opacity-75">{note}</span>}
              </span>

              {review && isTkp && typeof option.score === "number" && (
                <span className="shrink-0 rounded-lg border-2 border-nb-ink bg-white px-2 py-0.5 text-xs font-bold">
                  {t.bahas.skor} {option.score}
                </span>
              )}

              {review && (
                <span className="flex shrink-0 flex-col items-end gap-1">
                  {selected && (
                    <span className="rounded-lg border-2 border-nb-ink bg-white px-2 py-0.5 text-[11px] font-bold">
                      {t.bahas.jawabanmu}
                    </span>
                  )}
                  {isKey && (
                    <span className="rounded-lg border-2 border-nb-ink bg-nb-ink px-2 py-0.5 text-[11px] font-bold text-white">
                      {t.bahas.kunci}
                    </span>
                  )}
                </span>
              )}
            </Wrapper>
          </li>
        );
      })}
    </ul>
  );
}
