"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { ScoreChart, type ChartSeries } from "@/components/features/history/ScoreChart";
import { AppShell } from "@/components/layout/AppShell";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CATEGORY_ORDER } from "@/constants/skd";
import { useI18n } from "@/lib/i18n";
import { loadAttempts, type AttemptRecord } from "@/lib/exam/storage";
import { fetchPackages, type PackageRow } from "@/lib/supabase/api";
import { formatClock } from "@/lib/utils/format";

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; attempts: AttemptRecord[]; packages: PackageRow[] };

type AttemptSummary = {
  attempt: AttemptRecord;
  title: string;
  total: number;
  max: number;
  passed: boolean;
  /** Persentase per kategori (null bila kategori tidak dikerjakan). */
  pct: Record<string, number | null>;
};

function summarize(attempt: AttemptRecord, pkg: PackageRow | undefined): AttemptSummary | null {
  const result = attempt.result;
  if (!pkg) return null;
  const present = result.categories.filter((c) => (c.count ?? 0) > 0);
  if (present.length === 0) return null;

  const pct: Record<string, number | null> = {};
  for (const c of result.categories) {
    pct[c.category] = (c.count ?? 0) > 0 ? Math.round((c.score / c.maxScore) * 100) : null;
  }
  return {
    attempt,
    title: pkg.title,
    total: present.reduce((sum, c) => sum + c.score, 0),
    max: present.reduce((sum, c) => sum + c.maxScore, 0),
    passed: present.every((c) => c.passed),
    pct,
  };
}

function RiwayatContent() {
  const { t } = useI18n();
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let mounted = true;
    setState({ status: "loading" });
    (async () => {
      try {
        const [packages] = await Promise.all([fetchPackages()]);
        if (mounted) setState({ status: "ready", attempts: loadAttempts(), packages });
      } catch {
        if (mounted) setState({ status: "error" });
      }
    })();
    return () => {
      mounted = false;
    };
  }, [reloadKey]);

  // Kronologis (terlama dulu) untuk sumbu X grafik.
  const chronological = useMemo(
    () => (state.status === "ready" ? state.attempts.slice().reverse() : []),
    [state]
  );
  const summaries = useMemo(() => {
    if (state.status !== "ready") return [];
    const pkgById = new Map(state.packages.map((p) => [p.id, p]));
    return state.attempts
      .map((a) => summarize(a, pkgById.get(a.packageId)))
      .filter((s): s is AttemptSummary => s !== null);
  }, [state]);

  if (state.status === "loading") {
    return (
      <p className="py-16 text-center font-bold" role="status">
        {t.common.loading}
      </p>
    );
  }

  if (state.status === "error") {
    return (
      <Alert variant="error">
        {t.common.error}{" "}
        <button className="underline" onClick={() => setReloadKey((k) => k + 1)}>
          {t.common.retry}
        </button>
      </Alert>
    );
  }

  if (state.attempts.length === 0) {
    return (
      <div className="nb-card mx-auto max-w-lg p-8 text-center">
        <h1 className="mb-3 font-display text-2xl font-bold">{t.riwayat.kosong}</h1>
        <Link href="/">
          <Button>{t.beranda.mulai} ...</Button>
        </Link>
      </div>
    );
  }

  const pkgById = new Map(state.packages.map((p) => [p.id, p]));
  const chronoSummaries = chronological
    .map((a) => summarize(a, pkgById.get(a.packageId)))
    .filter((s): s is AttemptSummary => s !== null);
  const xLabels = chronoSummaries.map((s) =>
    new Date(s.attempt.submittedAt).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "2-digit",
    })
  );
  const series: ChartSeries[] = CATEGORY_ORDER.map((c) => ({
    category: c,
    values: chronoSummaries.map((s) => s.pct[c] ?? null),
  }));

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-bold uppercase tracking-wide opacity-70">{t.riwayat.judul}</p>
        <h1 className="font-display text-3xl font-bold">{t.riwayat.judul}</h1>
      </header>

      {/* Grafik perkembangan */}
      <section className="nb-card p-5">
        <h2 className="mb-3 font-display text-xl font-bold">{t.riwayat.grafikJudul}</h2>
        {chronoSummaries.length < 2 ? (
          <p className="text-sm font-bold opacity-75">{t.riwayat.grafikMin}</p>
        ) : (
          <ScoreChart series={series} xLabels={xLabels} yLabel={t.riwayat.grafikJudul} />
        )}
      </section>

      {/* Daftar percobaan */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">{t.riwayat.percobaan}</h2>
        <ul className="space-y-3">
          {summaries.map((s) => (
            <li key={s.attempt.id} className="nb-card flex flex-wrap items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-bold">{s.title}</p>
                <p className="text-xs font-bold opacity-70">
                  {new Date(s.attempt.submittedAt).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                  {" · "}
                  {formatClock(s.attempt.elapsedSeconds)}
                </p>
              </div>
              <p className="font-display text-xl font-bold">
                {s.total}
                <span className="text-sm opacity-60">/{s.max}</span>
              </p>
              <Badge color={s.passed ? "bg-nb-green" : "bg-nb-red"}>
                {s.passed ? `✓ ${t.hasil.lolos}` : `✗ ${t.hasil.tidakLolos}`}
              </Badge>
              <Link href={`/hasil/${s.attempt.id}`}>
                <Button variant="white" size="sm">
                  {t.riwayat.lihatHasil} →
                </Button>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div>
        <Link href="/">
          <Button variant="white">← {t.hasil.keBeranda}</Button>
        </Link>
      </div>
    </div>
  );
}

export default function RiwayatPage() {
  return (
    <AppShell>
      <RiwayatContent />
    </AppShell>
  );
}
