"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";

import { OptionList } from "@/components/features/exam/OptionList";
import { AppShell } from "@/components/layout/AppShell";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";
import { submateriSlug } from "@/lib/skd";
import { getMaterial } from "@/lib/skd/materials";
import { loadAttempts, loadFavorites, type AttemptRecord } from "@/lib/exam/storage";
import { fetchStudyQuestionsFull } from "@/lib/supabase/api";
import type { SkdQuestion } from "@/types/skd";

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; questions: SkdQuestion[]; lastAttempt: AttemptRecord | null; favorites: string[] };

function PendalamanContent() {
  const { t } = useI18n();
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const search = useSearchParams();
  const slug = params.slug;
  const material = getMaterial(slug);
  // ?dari=<soalId> — soal yang diklik dari halaman pembahasan.
  const dari = search.get("dari");

  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());

  // Tombol atas: kembali ke halaman asal (pembahasan/hasil — dua-satunya
  // pintu masuk pendalaman). Bila dibuka langsung tanpa riwayat aplikasi,
  // jatuh ke pembahasan terakhir, lalu beranda.
  const handleBack = () => {
    if ((window.history.state?.idx ?? 0) > 0) {
      router.back();
      return;
    }
    const last = loadAttempts()[0];
    router.push(last ? `/pembahasan/${last.id}` : "/");
  };

  useEffect(() => {
    let mounted = true;
    setState({ status: "loading" });
    (async () => {
      try {
        // mode belajar: kunci selalu tersedia (view penuh, tanpa login)
        const questions = await fetchStudyQuestionsFull(slug);
        if (!mounted) return;
        setState({
          status: "ready",
          questions,
          lastAttempt: loadAttempts()[0] ?? null,
          favorites: loadFavorites(),
        });
      } catch {
        if (mounted) setState({ status: "error" });
      }
    })();
    return () => {
      mounted = false;
    };
  }, [slug, reloadKey]);

  const similar: SkdQuestion[] = state.status === "ready" ? state.questions : [];
  const favorites = state.status === "ready" ? state.favorites : [];
  const lastAttempt = state.status === "ready" ? state.lastAttempt : null;

  // Soal salah di submateri ini dari percobaan terakhir (untuk latihan ulang).
  const wrongIds = useMemo(() => {
    const result = lastAttempt?.result;
    if (!result) return new Set<string>();
    return new Set(
      result.questions
        .filter((r) => r.verdict === "incorrect" && submateriSlug(r.submateri) === slug)
        .map((r) => r.questionId)
    );
  }, [lastAttempt, slug]);

  const toggleReveal = (id: string) => {
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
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

  if (!material) {
    return (
      <div className="nb-card mx-auto max-w-lg p-8 text-center">
        <h1 className="mb-2 font-display text-2xl font-bold">{t.dal.tidakDitemukan}</h1>
        <Link href="/">
          <Button>{t.hasil.keBeranda}</Button>
        </Link>
      </div>
    );
  }

  const favoriteSimilar = similar.filter((q) => favorites.includes(q.id));

  // Soal dari pembahasan (?dari=) diprioritaskan pertama di daftar serupa —
  // tanpa ini soal yang diklik tenggelam di antara soal paket lain
  // (order_index antar-paket saling berhimpitan) dan terlihat "geser".
  // Bukan hook: dihitung biasa setelah guard status agar aturan hook tetap.
  const similarOrdered = (() => {
    if (!dari) return similar;
    const i = similar.findIndex((q) => q.id === dari);
    if (i <= 0) return similar;
    return [similar[i], ...similar.slice(0, i), ...similar.slice(i + 1)];
  })();

  const questionBlock = (q: SkdQuestion, showRetryBadge = false, showFromReview = false) => {
    const isRevealed = revealed.has(q.id);
    return (
      <li key={q.id} className="nb-card p-4">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <Badge color="bg-nb-blue">{q.category}</Badge>
          {showRetryBadge && <Badge color="bg-nb-red">{t.dal.ulangiSalah}</Badge>}
          {showFromReview && <Badge color="bg-nb-yellow">{t.dal.dariPembahasan}</Badge>}
          <button
            type="button"
            onClick={() => toggleReveal(q.id)}
            aria-expanded={isRevealed}
            className="ml-auto rounded-lg border-2 border-nb-ink bg-white px-3 py-1 text-sm font-bold"
          >
            {isRevealed ? t.dal.sembunyikanJawaban : t.dal.lihatJawaban}
          </button>
        </div>
        <p className="mb-3 text-sm font-medium leading-relaxed">{q.text}</p>
        {isRevealed && (
          <OptionList question={q} selectedOptionId={null} onSelect={() => {}} review />
        )}
      </li>
    );
  };

  return (
    <div className="space-y-6">
      <header>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="nb-badge bg-nb-purple">{material.category}</span>
          <Button variant="white" size="sm" onClick={handleBack}>
            ← {t.common.back}
          </Button>
        </div>
        <h1 className="mt-3 font-display text-3xl font-bold">{t.dal.judul}</h1>
        <p className="font-display text-xl font-bold opacity-80">{material.title}</p>
      </header>

      {/* Ringkasan */}
      <section className="nb-card p-5">
        <h2 className="mb-2 font-display text-xl font-bold">{t.dal.ringkasan}</h2>
        <p className="font-medium leading-relaxed opacity-85">{material.summary}</p>
        <h3 className="mt-4 mb-1 font-display text-lg font-bold">{t.dal.tipsMateri}</h3>
        <ul className="list-disc space-y-1 pl-5 text-sm font-medium">
          {material.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>

      {/* Ulangi soal salah */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">{t.dal.ulangiSalah}</h2>
        {lastAttempt === null ? (
          <p className="nb-card p-4 text-sm font-bold opacity-75">{t.dal.noAttempts}</p>
        ) : wrongIds.size === 0 ? (
          <p className="nb-card p-4 text-sm font-bold opacity-75">{t.dal.kosongSalah}</p>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <Link href={`/pembahasan/${lastAttempt.id}`}>
              <Button variant="accent" size="sm">
                {t.dal.kePembahasan} →
              </Button>
            </Link>
            <span className="text-sm font-bold opacity-70">{wrongIds.size} {t.beranda.soal}</span>
          </div>
        )}
      </section>

      {/* Soal serupa */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">{t.dal.soalSerupa}</h2>
        {similarOrdered.length === 0 ? (
          <p className="nb-card p-4 text-sm font-bold opacity-75">{t.dal.kosongSerupa}</p>
        ) : (
          <ul className="space-y-4">
            {similarOrdered.map((q) => questionBlock(q, false, q.id === dari))}
          </ul>
        )}
      </section>

      {/* Soal favorit */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">★ {t.dal.favorit}</h2>
        {favoriteSimilar.length === 0 ? (
          <p className="nb-card p-4 text-sm font-bold opacity-75">{t.dal.kosongFavorit}</p>
        ) : (
          <ul className="space-y-4">{favoriteSimilar.map((q) => questionBlock(q))}</ul>
        )}
      </section>

      <div>
        <Link href="/">
          <Button variant="white">← {t.hasil.keBeranda}</Button>
        </Link>
      </div>
    </div>
  );
}

// useSearchParams() butuh batas Suspense saat prerender (pola halaman pra).
function PendalamanFallback() {
  const { t } = useI18n();
  return (
    <p className="py-16 text-center font-bold" role="status">
      {t.common.loading}
    </p>
  );
}

export default function PendalamanPage() {
  return (
    <AppShell>
      <Suspense fallback={<PendalamanFallback />}>
        <PendalamanContent />
      </Suspense>
    </AppShell>
  );
}
