"use client";

import { useI18n } from "@/lib/i18n";
import { formatClock } from "@/lib/utils/format";

type Props = {
  /** Sisa waktu detik - sumber kebenaran ada di useExamSession (wall clock). */
  remainingSeconds: number;
};

/**
 * Tampilan hitung mundur ujian (presentasional). Waktu dihitung dari expiresAt
 * oleh useExamSession, bukan interval di sini, agar reload tidak mereset timer.
 * ATURAN PRODUK (Fase C): timer final divalidasi server.
 */
export function ExamTimer({ remainingSeconds }: Props) {
  const { t } = useI18n();
  const expired = remainingSeconds <= 0;
  const danger = !expired && remainingSeconds <= 60;
  const clockText = formatClock(remainingSeconds);
  const label = expired ? t.exam.waktuHabis : t.exam.sisaWaktu;

  return (
    <div
      role="timer"
      aria-live="off"
      aria-label={`${label}: ${clockText}`}
      className={`nb-card px-4 py-2 text-center ${danger || expired ? "bg-nb-red" : "bg-white"}`}
    >
      <span className="block text-[11px] font-bold uppercase tracking-wide opacity-70">{label}</span>
      <span
        className={`block font-mono text-2xl font-bold tabular-nums ${danger ? "animate-pulse" : ""}`}
        data-testid="timer-value"
      >
        {clockText}
      </span>
    </div>
  );
}
