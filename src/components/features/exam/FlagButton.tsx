"use client";

import { useI18n } from "@/lib/i18n";

type Props = {
  flagged: boolean;
  onToggle: () => void;
  disabled?: boolean;
};

/**
 * Tombol tandai ragu-ragu. Tampilan tenang; status diwakili ikon + teks
 * (tidak hanya warna) agar tetap terbaca oleh pembaca layar.
 */
export function FlagButton({ flagged, onToggle, disabled = false }: Props) {
  const { t } = useI18n();

  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      aria-pressed={flagged}
      className={`nb-btn px-4 py-2 text-sm ${
        flagged ? "bg-nb-yellow" : "bg-white"
      } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
    >
      <span aria-hidden="true">{flagged ? "⚑" : "⚐"}</span>
      {flagged ? t.exam.batalRagu : t.exam.tandaiRagu}
    </button>
  );
}
