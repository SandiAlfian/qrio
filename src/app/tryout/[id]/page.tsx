"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CATEGORY_ORDER, CATEGORY_SPECS } from "@/constants/skd";
import { useI18n } from "@/lib/i18n";
import { availableSubmateri } from "@/lib/skd";
import { fetchCatalog, fetchPackage, type CatalogRow, type PackageRow } from "@/lib/supabase/api";
import {
  loadActiveAttempt,
  saveActiveAttempt,
  type ActiveAttempt,
  type ExamFilter,
} from "@/lib/exam/storage";
import type { Category } from "@/types/skd";

const isCategory = (value: string | null): value is Category =>
  value !== null && (CATEGORY_ORDER as string[]).includes(value);

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; pkg: PackageRow | null; catalog: CatalogRow[]; active: ActiveAttempt | null };

function PraContent() {
  const { t } = useI18n();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const packageId = params.id;

  const kategoriRaw = search.get("kategori");
  const kategori = isCategory(kategoriRaw) ? kategoriRaw : undefined;
  const submateri = search.get("submateri") ?? undefined;

  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  const [confirmStart, setConfirmStart] = useState(false);

  useEffect(() => {
    let mounted = true;
    setState({ status: "loading" });
    (async () => {
      try {
        const [pkg, catalog] = await Promise.all([fetchPackage(packageId), fetchCatalog()]);
        if (mounted) setState({ status: "ready", pkg, catalog, active: loadActiveAttempt() });
      } catch {
        if (mounted) setState({ status: "error" });
      }
    })();
    return () => {
      mounted = false;
    };
  }, [packageId, reloadKey]);

  const filter: ExamFilter =
    kategori || submateri
      ? { ...(kategori ? { kategori } : {}), ...(submateri ? { submateri } : {}) }
      : null;

  const startFresh = (pkg: PackageRow) => {
    const now = Date.now();
    const attempt: ActiveAttempt = {
      id: crypto.randomUUID(),
      packageId: pkg.id,
      filter,
      answers: {},
      flags: {},
      currentId: "",
      startedAt: now,
      expiresAt: now + pkg.duration_seconds * 1000,
    };
    saveActiveAttempt(attempt);
    router.push(`/tryout/${pkg.id}/kerja?attempt=${attempt.id}`);
  };

  const resume = (attemptId: string) => router.push(`/tryout/${packageId}/kerja?attempt=${attemptId}`);

  // Mulai baru hanya setelah konfirmasi bila masih ada sesi berjalan
  // (satu slot aktif per perangkat — sesi lama akan dibuang).
  const requestStart = (pkg: PackageRow) => {
    if (state.status === "ready" && state.active) setConfirmStart(true);
    else startFresh(pkg);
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

  const { pkg, catalog } = state;

  if (!pkg) {
    return (
      <div className="nb-card mx-auto max-w-lg p-8 text-center">
        <h1 className="mb-2 font-display text-2xl font-bold">{t.pra.tidakDitemukan}</h1>
        <Link href="/">
          <Button>{t.hasil.keBeranda}</Button>
        </Link>
      </div>
    );
  }

  const questions = catalog.filter(
    (q) =>
      q.package_id === pkg.id &&
      (!kategori || q.category === kategori) &&
      (!submateri || q.material_slug === submateri)
  );

  if (questions.length === 0) {
    return (
      <div className="nb-card mx-auto max-w-lg p-8 text-center">
        <h1 className="mb-2 font-display text-2xl font-bold">{t.pra.kosong}</h1>
        <Link href="/">
          <Button>{t.hasil.keBeranda}</Button>
        </Link>
      </div>
    );
  }

  const activeAttempt =
    state.active &&
    state.active.packageId === pkg.id &&
    (state.active.filter?.kategori ?? undefined) === kategori &&
    (state.active.filter?.submateri ?? undefined) === submateri
      ? state.active
      : null;
  const counts = CATEGORY_ORDER.map((c) => ({
    category: c,
    count: questions.filter((q) => q.category === c).length,
  })).filter((x) => x.count > 0);
  const modeLabel = kategori
    ? `${t.pra.modeLatihan}: ${kategori}`
    : submateri
      ? `${t.pra.modeLatihan}: ${submateri.replace(/-/g, " ")}`
      : null;
  const durationMinutes = Math.round(pkg.duration_seconds / 60);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <header>
        {pkg.is_sample && <Badge color="bg-nb-yellow">{t.beranda.contoh}</Badge>}
        <h1 className="mt-2 font-display text-3xl font-bold">{pkg.title}</h1>
        <p className="font-medium opacity-75">{pkg.description}</p>
        {modeLabel && (
          <p className="mt-2">
            <Badge color="bg-nb-purple">{modeLabel}</Badge>
          </p>
        )}
      </header>

      {/* Statistik paket */}
      <section className="grid gap-3 sm:grid-cols-3">
        <div className="nb-card p-4 text-center">
          <p className="text-xs font-bold uppercase tracking-wide opacity-70">{t.pra.jumlahSoal}</p>
          <p className="font-display text-3xl font-bold">{questions.length}</p>
          <ul className="mt-1 text-xs font-bold opacity-70">
            {counts.map((c) => (
              <li key={c.category}>
                {c.category}: {c.count}
              </li>
            ))}
          </ul>
        </div>
        <div className="nb-card p-4 text-center">
          <p className="text-xs font-bold uppercase tracking-wide opacity-70">{t.pra.durasi}</p>
          <p className="font-display text-3xl font-bold">{durationMinutes}</p>
          <p className="text-xs font-bold opacity-70">{t.pra.menit}</p>
        </div>
        <div className="nb-card p-4 text-center">
          <p className="text-xs font-bold uppercase tracking-wide opacity-70">{t.pra.ambang}</p>
          <ul className="mt-1 space-y-0.5 text-sm font-bold">
            {counts.map((c) => (
              <li key={c.category}>
                {c.category}: {CATEGORY_SPECS[c.category].threshold}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Aturan */}
      <section className="nb-card p-5">
        <h2 className="mb-3 font-display text-xl font-bold">{t.pra.aturanTitle}</h2>
        <ul className="space-y-2 text-sm font-medium leading-relaxed">
          <li className="flex gap-2">
            <span aria-hidden="true">1.</span>
            {t.pra.aturan1}
          </li>
          <li className="flex gap-2">
            <span aria-hidden="true">2.</span>
            {t.pra.aturan2}
          </li>
          <li className="flex gap-2">
            <span aria-hidden="true">3.</span>
            {t.pra.aturan3}
          </li>
        </ul>
        <p className="mt-3 text-sm font-bold opacity-70">{t.pra.siap}</p>
      </section>

      <div className="flex flex-wrap gap-3">
        <Button size="lg" onClick={() => requestStart(pkg)}>
          ▶ {t.pra.mulai}
        </Button>
        {activeAttempt && (
          <Button variant="accent" size="lg" onClick={() => resume(activeAttempt.id)}>
            {t.pra.lanjutkan}
          </Button>
        )}
        <Link href="/">
          <Button variant="white" size="lg">
            {t.hasil.keBeranda}
          </Button>
        </Link>
      </div>

      <ConfirmDialog
        open={confirmStart}
        danger
        title={t.pra.konfirmasiBaruJudul}
        description={t.pra.konfirmasiBaruDesk}
        confirmLabel={t.pra.mulai}
        cancelLabel={t.common.cancel}
        onConfirm={() => {
          setConfirmStart(false);
          startFresh(pkg);
        }}
        onCancel={() => setConfirmStart(false)}
      />
    </div>
  );
}

function PraFallback() {
  const { t } = useI18n();
  return <p className="py-16 text-center font-bold">{t.common.loading}</p>;
}

export default function PraPage() {
  return (
    <AppShell>
      <Suspense fallback={<PraFallback />}>
        <PraContent />
      </Suspense>
    </AppShell>
  );
}
