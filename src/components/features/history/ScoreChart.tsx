"use client";

import type { Category } from "@/types/skd";

export type ChartSeries = {
  category: Category;
  /** Persentase skor terhadap maksimum per percobaan (null = kategori tidak dikerjakan). */
  values: (number | null)[];
};

type Props = {
  series: ChartSeries[];
  xLabels: string[];
  /** Label sumbu Y (mis. "Skor (%)"). */
  yLabel: string;
};

const COLORS: Record<Category, string> = {
  TWK: "#A78BFA",
  TIU: "#7DD3FC",
  TKP: "#86EFAC",
};

const W = 640;
const H = 260;
const PAD_L = 44;
const PAD_R = 12;
const PAD_T = 12;
const PAD_B = 36;

/**
 * Grafik garis perkembangan skor per kategori - SVG murni, tanpa dependensi.
 * Warna bukan satu-satunya penanda: legend memuat teks nama kategori.
 */
export function ScoreChart({ series, xLabels, yLabel }: Props) {
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;
  const n = xLabels.length;
  const xAt = (i: number) => (n <= 1 ? PAD_L + plotW / 2 : PAD_L + (i * plotW) / (n - 1));
  const yAt = (v: number) => PAD_T + ((100 - v) / 100) * plotH;
  const gridValues = [0, 25, 50, 75, 100];

  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label={yLabel}
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Grid + label Y */}
        {gridValues.map((g) => (
          <g key={g}>
            <line x1={PAD_L} x2={W - PAD_R} y1={yAt(g)} y2={yAt(g)} stroke="#1A1A1A" strokeOpacity={g === 0 ? 1 : 0.15} strokeWidth={g === 0 ? 2 : 1} />
            <text x={PAD_L - 6} y={yAt(g) + 4} textAnchor="end" fontSize="11" fontWeight="700" fill="#1A1A1A">
              {g}
            </text>
          </g>
        ))}

        {/* Label X */}
        {xLabels.map((label, i) => (
          <text key={`${label}-${i}`} x={xAt(i)} y={H - 12} textAnchor="middle" fontSize="10" fontWeight="700" fill="#1A1A1A">
            {label}
          </text>
        ))}

        {/* Garis + titik per kategori */}
        {series.map((s) => {
          const pts = s.values
            .map((v, i) => (v === null ? null : `${xAt(i)},${yAt(v)}`))
            .filter((p): p is string => p !== null);
          return (
            <g key={s.category}>
              {pts.length > 1 && (
                <polyline
                  points={pts.join(" ")}
                  fill="none"
                  stroke={COLORS[s.category]}
                  strokeWidth="3"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              )}
              {s.values.map((v, i) =>
                v === null ? null : (
                  <circle
                    key={i}
                    cx={xAt(i)}
                    cy={yAt(v)}
                    r="5"
                    fill={COLORS[s.category]}
                    stroke="#1A1A1A"
                    strokeWidth="2"
                  />
                )
              )}
            </g>
          );
        })}
      </svg>

      <ul className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs font-bold">
        {series.map((s) => (
          <li key={s.category} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block h-3 w-3 rounded border border-nb-ink"
              style={{ backgroundColor: COLORS[s.category] }}
            />
            {s.category}
          </li>
        ))}
      </ul>
    </div>
  );
}
