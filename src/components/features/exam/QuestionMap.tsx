"use client";

import { useI18n } from "@/lib/i18n";

type CellState = "answered" | "flagged" | "unanswered";

type Cell = {
  id: string;
  number: number;
  state: CellState;
};

type Props = {
  cells: Cell[];
  currentId: string;
  onJump: (id: string) => void;
  className?: string;
};

const stateStyles: Record<CellState, string> = {
  answered: "bg-nb-green text-nb-ink",
  flagged: "bg-nb-yellow text-nb-ink",
  unanswered: "bg-white text-nb-ink",
};

/**
 * Peta nomor soal (navigasi lompat). Tetap tenang: kotak kecil, tanpa hiasan.
 * Soal aktif ditandai latar gelap; status jawaban tetap terbaca dari warna + legenda.
 */
export function QuestionMap({ cells, currentId, onJump, className = "" }: Props) {
  const { t } = useI18n();
  const stateLabel: Record<CellState, string> = {
    answered: t.exam.legendTerjawab,
    flagged: t.exam.legendRagu,
    unanswered: t.exam.legendKosong,
  };

  return (
    <nav aria-label={t.exam.petaSoal} className={`nb-card p-4 ${className}`}>
      <p className="mb-3 text-xs font-bold uppercase tracking-wide opacity-70">{t.exam.petaSoal}</p>
      <div className="grid grid-cols-6 gap-2 sm:grid-cols-8">
        {cells.map((cell) => {
          const isCurrent = cell.id === currentId;
          return (
            <button
              key={cell.id}
              type="button"
              onClick={() => onJump(cell.id)}
              aria-label={`${t.exam.soal} ${cell.number} - ${stateLabel[cell.state]}`}
              aria-current={isCurrent ? "true" : undefined}
              className={`flex h-9 items-center justify-center rounded-lg border-2 border-nb-ink text-sm font-bold transition-transform hover:-translate-y-0.5 focus-visible:-translate-y-0.5 ${
                isCurrent ? "bg-nb-ink text-white" : stateStyles[cell.state]
              }`}
            >
              {cell.number}
            </button>
          );
        })}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-bold opacity-80">
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-3 w-3 rounded border border-nb-ink bg-nb-ink" />
          {t.exam.legendAktif}
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-3 w-3 rounded border border-nb-ink bg-nb-green" />
          {t.exam.legendTerjawab}
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-3 w-3 rounded border border-nb-ink bg-nb-yellow" />
          {t.exam.legendRagu}
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-3 w-3 rounded border border-nb-ink bg-white" />
          {t.exam.legendKosong}
        </li>
      </ul>
    </nav>
  );
}
