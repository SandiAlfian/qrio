"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CATEGORY_SPECS } from "@/constants/skd";
import { useI18n } from "@/lib/i18n";
import { filterQuestions, submateriSlug } from "@/lib/skd";
import { getAttempt, type AttemptRecord } from "@/lib/exam/storage";
import { fetchExamQuestionsFull, fetchPackage, type PackageRow } from "@/lib/supabase/api";
import { formatClock } from "@/lib/utils/format";
import type { Category, SkdQuestion } from "@/types/skd";

type SubStat = { slug: string; name: string; category: Category; earned: number; max: number; count: number };

function weakestSubmateri(
  questions: { id: string; submateri: string; category: Category }[],
  scores: Map<string, number>
): SubStat[] {
  const stats = new Map<string, SubStat>();
  for (const q of questions) {
    const slug = submateriSlug(q.submateri);
    const cur =
      stats.get(slug) ?? { slug, name: q.submateri, category: q.category, earned: 0, max: 0, count: 0 };
    cur.earned += scores.get(q.id) ?? 0;
    cur.max += 5;
    cur.count += 1;
    stats.set(slug, cur);
  }
  return [...stats.values()].sort((a, b) => a.earned / a.max - b.earned / b.max);
}

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "notfound" }
  | { status: "ready"; pkg: PackageRow; record: AttemptRecord; questions: SkdQuestion[] };

function HasilContent() {
  const { t } = useI18n();
  const params = useParams<{ id: string }>();
  const attemptId = params.id;

  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let mounted = true;
    setState({ status: "loading" });
    (async () => {
      try {
        // attempt sudah selesai hanya ada di localStorage (mode internal)
        const record = getAttempt(attemptId);
        if (!record) {
          if (mounted) setState({ status: "notfound" });
          return;
        }
        // soal ber-kunci hanya diambil pasca-submit
        const [pkg, full] = await Promise.all([
          fetchPackage(record.packageId),
          fetchExamQuestionsFull(record.packageId),
        ]);
        if (!mounted) return;
        if (!pkg) {
          setState({ status: "notfound" });
          return;
        }
        const questions = filterQuestions(full, record.filter?.kategori, record.filter?.submateri);
        setState({ status: "ready", pkg, record, questions });
      } catch {
        if (mounted) setState({ status: "error" });
      }
    })();
    return () => {
      mounted = false;
    };
  }, [attemptId, reloadKey]);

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

  if (state.status === "notfound") {
    return (
      <div className="nb-card mx-auto max-w-lg p-8 text-center">
        <h1 className="mb-2 font-display text-2xl font-bold">{t.hasil.tidakDitemukan}</h1>
        <Link href="/">
          <Button>{t.hasil.keBeranda}</Button>
        </Link>
      </div>
    );
  }

  const { pkg, record, questions } = state;
  // Skor dari hasil scoreExam saat submit (tersimpan di record).
  const result = record.result;

  // Tampilkan hanya kategori yang benar-benar dikerjakan (latihan per kategori).
  const present = result.categories.filter((c) => questions.some((q) => q.category === c.category));
  const totalScore = present.reduce((sum, c) => sum + c.score, 0);
  const totalMax = present.reduce((sum, c) => sum + c.maxScore, 0);
  const passed = present.length > 0 && present.every((c) => c.passed);
  const unansweredTotal = present.reduce((sum, c) => sum + c.unanswered, 0);

  const scoreByQuestion = new Map(result.questions.map((r) => [r.questionId, r.score]));
  const weakest = weakestSubmateri(questions, scoreByQuestion).slice(0, 3);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide opacity-70">{t.hasil.judul}</p>
          <h1 className="font-display text-3xl font-bold">{pkg.title}</h1>
          <p className="text-sm font-medium opacity-70">
            {t.hasil.waktuTerpakai}: {formatClock(record.elapsedSeconds)}
          </p>
        </div>
        <Badge color={passed ? "bg-nb-green" : "bg-nb-red"}>
          {passed ? `✓ ${t.hasil.lolos}` : `✗ ${t.hasil.tidakLolos}`}
        </Badge>
      </header>

      {/* Total */}
      <section className="nb-panel bg-nb-yellow p-6 text-center">
        <p className="text-sm font-bold uppercase tracking-wide">{t.hasil.totalSkor}</p>
        <p className="font-display text-5xl font-bold">
          {totalScore}
          <span className="text-2xl opacity-60">/{totalMax}</span>
        </p>
      </section>

      {/* Per kategori */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">{t.hasil.perKategori}</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {present.map((c) => {
            const spec = CATEGORY_SPECS[c.category];
            const isTkp = spec.mode === "tkp";
            return (
              <div key={c.category} className="nb-card p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-display text-lg font-bold">{c.category}</span>
                  <Badge color={c.passed ? "bg-nb-green" : "bg-nb-red"}>
                    {c.passed ? `✓ ${t.hasil.lolos}` : `✗ ${t.hasil.tidakLolos}`}
                  </Badge>
                </div>
                <p className="font-display text-3xl font-bold">
                  {c.score}
                  <span className="text-lg opacity-60">/{c.maxScore}</span>
                </p>
                <p className="mt-1 text-sm font-bold opacity-70">
                  {t.hasil.ambang}: {c.threshold}
                </p>
                {!isTkp && (
                  <ul className="mt-2 space-y-0.5 text-sm font-medium">
                    <li>
                      {t.hasil.benar}: {c.correct}
                    </li>
                    <li>
                      {t.hasil.salah}: {c.incorrect}
                    </li>
                    <li>
                      {t.hasil.kosong}: {c.unanswered}
                    </li>
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Submateri terlemah */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">{t.hasil.submateriTerlemah}</h2>
        <ul className="space-y-2">
          {weakest.map((s) => {
            const pct = s.max > 0 ? Math.round((s.earned / s.max) * 100) : 0;
            return (
              <li key={s.slug}>
                <Link
                  href={`/pendalaman/${s.slug}`}
                  className="nb-card flex items-center gap-3 p-3 transition-transform hover:-translate-y-0.5"
                >
                  <span className="rounded-lg border-2 border-nb-ink bg-nb-blue px-2 py-0.5 text-xs font-bold">
                    {s.category}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-bold">{s.name}</span>
                  <span className="text-sm font-bold">
                    {s.earned}/{s.max} ({pct}%)
                  </span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Saran */}
      <section className="nb-card bg-nb-blue p-5">
        <h2 className="mb-2 font-display text-xl font-bold">{t.hasil.saran}</h2>
        <p className="font-medium leading-relaxed">
          {unansweredTotal > 0 ? t.hasil.saranKosong : t.hasil.saranUmum}
        </p>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link href={`/pembahasan/${record.id}`}>
          <Button variant="primary">{t.hasil.lihatPembahasan}</Button>
        </Link>
        <Link href={`/tryout/${pkg.id}`}>
          <Button variant="accent">{t.hasil.cobaLagi}</Button>
        </Link>
        <Link href="/">
          <Button variant="white">{t.hasil.keBeranda}</Button>
        </Link>
      </div>
    </div>
  );
}

export default function HasilPage() {
  return (
    <AppShell>
      <HasilContent />
    </AppShell>
  );
}
