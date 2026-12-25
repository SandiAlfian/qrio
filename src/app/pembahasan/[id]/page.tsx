"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { OptionList } from "@/components/features/exam/OptionList";
import { AppShell } from "@/components/layout/AppShell";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";
import { filterQuestions, submateriSlug } from "@/lib/skd";
import { filterResults, type QuestionResult } from "@/lib/scoring";
import {
  getAttempt,
  loadFavorites,
  saveFavorites,
  type AttemptRecord,
} from "@/lib/exam/storage";
import { fetchExamQuestionsFull, fetchPackage, type PackageRow } from "@/lib/supabase/api";
import type { Category, SkdQuestion } from "@/types/skd";

type VerdictFilter = "all" | "incorrect" | "flagged" | "unanswered";

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "notfound" }
  | { status: "ready"; pkg: PackageRow; record: AttemptRecord; questions: SkdQuestion[] };

function statusBadge(result: QuestionResult, tkp: boolean, labels: { benar: string; salah: string; kosong: string; jawabanmu: string; skor: string }) {
  if (tkp) {
    if (result.verdict === "unanswered") return { text: labels.kosong, color: "bg-white" };
    return { text: `${labels.jawabanmu}: ${labels.skor} ${result.score}`, color: "bg-nb-blue" };
  }
  if (result.verdict === "correct") return { text: labels.benar, color: "bg-nb-green" };
  if (result.verdict === "incorrect") return { text: labels.salah, color: "bg-nb-red" };
  return { text: labels.kosong, color: "bg-white" };
}

function PembahasanContent() {
  const { t } = useI18n();
  const params = useParams<{ id: string }>();
  const attemptId = params.id;

  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  const [verdictFilter, setVerdictFilter] = useState<VerdictFilter>("all");
  const [kategoriFilter, setKategoriFilter] = useState<Category | "all">("all");
  const [submateriFilter, setSubmateriFilter] = useState<string>("all");
  const [favorites, setFavorites] = useState<string[]>([]);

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
        setFavorites(loadFavorites());
        setState({ status: "ready", pkg, record, questions });
      } catch {
        if (mounted) setState({ status: "error" });
      }
    })();
    return () => {
      mounted = false;
    };
  }, [attemptId, reloadKey]);

  const attempt = state.status === "ready" ? state.record : null;
  const questions = useMemo<SkdQuestion[]>(
    () => (state.status === "ready" ? state.questions : []),
    [state]
  );
  const pkg = state.status === "ready" ? state.pkg : null;
  // Skor dari hasil scoreExam saat submit (tersimpan di record).
  const result = attempt ? attempt.result : null;

  const questionById = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);

  const visible = useMemo(() => {
    if (!result || !attempt) return [];
    const byVerdict =
      verdictFilter === "flagged"
        ? result.questions
        : filterResults(result.questions, verdictFilter === "all" ? "all" : verdictFilter);
    return byVerdict.filter((r) => {
      const q = questionById.get(r.questionId);
      if (!q) return false;
      if (kategoriFilter !== "all" && q.category !== kategoriFilter) return false;
      if (submateriFilter !== "all" && submateriSlug(q.submateri) !== submateriFilter) return false;
      if (verdictFilter === "flagged" && !attempt.flags[r.questionId]) return false;
      return true;
    });
  }, [result, attempt, verdictFilter, kategoriFilter, submateriFilter, questionById]);

  const presentCategories = useMemo(
    () => (questions.length ? questions.map((q) => q.category).filter((c, i, a) => a.indexOf(c) === i) : []),
    [questions]
  );
  const presentSubmateri = useMemo(() => {
    const seen = new Map<string, string>();
    for (const q of questions) seen.set(submateriSlug(q.submateri), q.submateri);
    return [...seen.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [questions]);

  const toggleFavorite = (id: string) => {
    const next = favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id];
    setFavorites(next);
    saveFavorites(next);
  };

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

  if (state.status === "notfound" || !attempt || !pkg || !result) {
    return (
      <div className="nb-card mx-auto max-w-lg p-8 text-center">
        <h1 className="mb-2 font-display text-2xl font-bold">{t.bahas.tidakDitemukan}</h1>
        <Link href="/">
          <Button>{t.hasil.keBeranda}</Button>
        </Link>
      </div>
    );
  }

  const labels = { benar: t.hasil.benar, salah: t.hasil.salah, kosong: t.hasil.kosong, jawabanmu: t.bahas.jawabanmu, skor: t.bahas.skor };

  const filterChip = (value: VerdictFilter, label: string, count?: number) => (
    <button
      key={value}
      type="button"
      onClick={() => setVerdictFilter(value)}
      aria-pressed={verdictFilter === value}
      className={`rounded-lg border-2 border-nb-ink px-3 py-1.5 text-sm font-bold ${
        verdictFilter === value ? "bg-nb-ink text-white" : "bg-white"
      }`}
    >
      {label}
      {count !== undefined ? ` (${count})` : ""}
    </button>
  );

  const countBy = (fn: (r: QuestionResult) => boolean) => result.questions.filter(fn).length;

  return (
    <div className="space-y-5">
      <header>
        <p className="text-sm font-bold uppercase tracking-wide opacity-70">{t.bahas.judul}</p>
        <h1 className="font-display text-3xl font-bold">{pkg.title}</h1>
      </header>

      {/* Filter */}
      <section className="nb-card space-y-3 p-4" aria-label={t.bahas.judul}>
        <div className="flex flex-wrap gap-2">
          {filterChip("all", t.bahas.filterSemua, result.questions.length)}
          {filterChip("incorrect", t.bahas.filterSalah, countBy((r) => r.verdict === "incorrect"))}
          {filterChip(
            "flagged",
            t.bahas.filterRagu,
            countBy((r) => Boolean(attempt.flags[r.questionId]))
          )}
          {filterChip("unanswered", t.bahas.filterKosong, countBy((r) => r.verdict === "unanswered"))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="nb-label">{t.bahas.labelKategori}</span>
            <select
              value={kategoriFilter}
              onChange={(e) => setKategoriFilter(e.target.value as Category | "all")}
              className="nb-input"
            >
              <option value="all">{t.bahas.semuaKategori}</option>
              {presentCategories.map((c) => (
                <option key={c} value={c}>
                  {c} - {t.kategori[c]}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="nb-label">{t.bahas.labelSubmateri}</span>
            <select
              value={submateriFilter}
              onChange={(e) => setSubmateriFilter(e.target.value)}
              className="nb-input"
            >
              <option value="all">{t.bahas.semuaSubmateri}</option>
              {presentSubmateri.map(([slug, name]) => (
                <option key={slug} value={slug}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {/* Daftar soal */}
      {visible.length === 0 ? (
        <p className="nb-card p-8 text-center font-bold">{t.bahas.kosong}</p>
      ) : (
        <ol className="space-y-5">
          {visible.map((r) => {
            const q: SkdQuestion | undefined = questionById.get(r.questionId);
            if (!q) return null;
            const number = questions.findIndex((x) => x.id === q.id) + 1;
            const badge = statusBadge(r, q.category === "TKP", labels);
            const isFav = favorites.includes(q.id);
            const flagged = Boolean(attempt.flags[q.id]);

            return (
              <li key={q.id} className="nb-card p-5">
                <header className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold opacity-70">
                    {t.exam.soal} {number}
                  </span>
                  <Badge color="bg-nb-blue">{q.category}</Badge>
                  <Badge color="bg-white">{q.submateri}</Badge>
                  <Badge color={badge.color}>{badge.text}</Badge>
                  {flagged && <Badge color="bg-nb-yellow">⚑ {t.exam.legendRagu}</Badge>}
                  <button
                    type="button"
                    onClick={() => toggleFavorite(q.id)}
                    aria-pressed={isFav}
                    className={`ml-auto rounded-lg border-2 border-nb-ink px-3 py-1 text-sm font-bold ${
                      isFav ? "bg-nb-yellow" : "bg-white"
                    }`}
                  >
                    {isFav ? `★ ${t.bahas.batalFavorit}` : `☆ ${t.bahas.tandaiFavorit}`}
                  </button>
                </header>

                <p className="mb-4 text-base font-medium leading-relaxed">{q.text}</p>

                <OptionList question={q} selectedOptionId={r.selectedOptionId} onSelect={() => {}} review />

                {q.explanation && (
                  <div className="mt-4 space-y-3 rounded-xl border-2 border-nb-ink bg-nb-bg p-4 text-sm">
                    <p>
                      <span className="font-bold">{t.bahas.konsep}: </span>
                      {q.explanation.concept}
                    </p>
                    {q.explanation.steps && q.explanation.steps.length > 0 && (
                      <div>
                        <p className="font-bold">{t.bahas.langkah}</p>
                        <ol className="ml-5 mt-1 list-decimal space-y-1">
                          {q.explanation.steps.map((s) => (
                            <li key={s}>{s}</li>
                          ))}
                        </ol>
                      </div>
                    )}
                    {q.explanation.tip && (
                      <p>
                        <span className="font-bold">{t.bahas.tips}: </span>
                        {q.explanation.tip}
                      </p>
                    )}
                    {q.explanation.materialSlug && (
                      <Link
                        href={`/pendalaman/${q.explanation.materialSlug}?dari=${q.id}`}
                        className="inline-block font-bold underline decoration-2 underline-offset-4"
                      >
                        {t.bahas.keMateri} →
                      </Link>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}

      <div className="flex flex-wrap gap-3">
        <Link href={`/hasil/${attempt.id}`}>
          <Button variant="white">← {t.hasil.judul}</Button>
        </Link>
        <Link href="/">
          <Button variant="white">{t.hasil.keBeranda}</Button>
        </Link>
      </div>
    </div>
  );
}

export default function PembahasanPage() {
  return (
    <AppShell>
      <PembahasanContent />
    </AppShell>
  );
}
