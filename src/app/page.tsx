"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CATEGORY_ORDER, CATEGORY_SPECS } from "@/constants/skd";
import { useI18n } from "@/lib/i18n";
import { availableSubmateri } from "@/lib/skd";
import { fetchCatalog, fetchPackages, type CatalogRow, type PackageRow } from "@/lib/supabase/api";
import { loadAttempts, type AttemptRecord } from "@/lib/exam/storage";
import { formatClock } from "@/lib/utils/format";

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; packages: PackageRow[]; catalog: CatalogRow[]; lastAttempt: AttemptRecord | null };

function ProgresTerakhir({ attempt, pkgTitle }: { attempt: AttemptRecord; pkgTitle: string }) {
  const { t } = useI18n();
  const result = attempt.result;
  if (!result) return null;

  const present = result.categories.filter((c) => (c.count ?? 0) > 0);
  const max = present.reduce((sum, c) => sum + c.maxScore, 0);
  const passed = result.passed;

  return (
    <section className="nb-panel bg-nb-blue p-5">
      <div className="mb-3 flex items-center gap-3">
        <h2 className="font-display text-xl font-bold">{t.beranda.progresTerakhir}</h2>
        <Badge color={passed ? "bg-nb-green" : "bg-nb-red"}>
          {passed ? `✓ ${t.hasil.lolos}` : `✗ ${t.hasil.tidakLolos}`}
        </Badge>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <div>
          <p className="font-display text-lg font-bold">{pkgTitle}</p>
          <p className="text-sm font-bold opacity-75">
            {t.beranda.skor}: {result.totalScore}/{max} · {formatClock(attempt.elapsedSeconds)}
          </p>
        </div>
        <Link href={`/hasil/${attempt.id}`} className="ml-auto">
          <Button variant="white" size="sm">
            {t.beranda.lihatHasil} →
          </Button>
        </Link>
      </div>
    </section>
  );
}

export default function HomePage() {
  const { t } = useI18n();
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let mounted = true;
    setState({ status: "loading" });
    (async () => {
      try {
        const [packages, catalog] = await Promise.all([fetchPackages(), fetchCatalog()]);
        const lastAttempt = loadAttempts()[0] ?? null;
        if (mounted) setState({ status: "ready", packages, catalog, lastAttempt });
      } catch {
        if (mounted) setState({ status: "error" });
      }
    })();
    return () => {
      mounted = false;
    };
  }, [reloadKey]);

  if (state.status === "loading") {
    return (
      <AppShell>
        <p className="font-bold opacity-70" role="status">
          {t.common.loading}
        </p>
      </AppShell>
    );
  }

  if (state.status === "error") {
    return (
      <AppShell>
        <Alert variant="error">
          {t.common.error}{" "}
          <button className="underline" onClick={() => setReloadKey((k) => k + 1)}>
            {t.common.retry}
          </button>
        </Alert>
      </AppShell>
    );
  }

  const { packages, catalog, lastAttempt } = state;
  if (packages.length === 0) {
    return (
      <AppShell>
        <Alert variant="info">{t.beranda.kosongPaket}</Alert>
      </AppShell>
    );
  }

  const mainPkg = packages.find((p) => !p.is_sample) ?? packages[0];
  const mainCatalog = catalog.filter((q) => q.package_id === mainPkg.id);
  const submateriList = availableSubmateri(mainCatalog);
  const countOf = (pkgId: string) => catalog.filter((q) => q.package_id === pkgId).length;
  const lastPkg = lastAttempt ? packages.find((p) => p.id === lastAttempt.packageId) : undefined;

  return (
    <AppShell>
      {/* Hero */}
      <section className="py-8 md:py-12">
        <div className="nb-sticker mb-4">{t.beranda.badge}</div>
        <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
          {t.beranda.title}
        </h1>
        <p className="nb-speech mt-6 max-w-2xl text-base md:text-lg">{t.beranda.subtitle}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={`/tryout/${mainPkg.id}`}>
            <Button variant="primary" size="lg">
              ▶ {t.beranda.mulai} {mainPkg.title}
            </Button>
          </Link>
          <Link href="/riwayat">
            <Button variant="white" size="lg">
              🕘 {t.beranda.lihatRiwayat}
            </Button>
          </Link>
        </div>
      </section>

      {/* Progres terakhir */}
      <section className="pb-6">
        {lastAttempt === null ? (
          <p className="nb-card p-4 text-sm font-bold opacity-75">{t.beranda.belumProgres}</p>
        ) : (
          <ProgresTerakhir attempt={lastAttempt} pkgTitle={lastPkg?.title ?? lastAttempt.packageId} />
        )}
      </section>

      {/* Try out penuh */}
      <section className="py-6">
        <h2 className="mb-4 font-display text-2xl font-bold md:text-3xl">{t.beranda.paketPenuh}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {packages.map((pkg) => (
            <Link key={pkg.id} href={`/tryout/${pkg.id}`} className="nb-card nb-card-hover block p-5">
              <div className="mb-2 flex items-center gap-2">
                {pkg.is_sample && <Badge color="bg-nb-yellow">{t.beranda.contoh}</Badge>}
              </div>
              <h3 className="font-display text-xl font-bold">{pkg.title}</h3>
              <p className="mt-1 text-sm font-medium opacity-75">{pkg.description}</p>
              <p className="mt-3 text-sm font-bold">
                {countOf(pkg.id)} {t.beranda.soal}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Latihan per kategori */}
      <section className="py-6">
        <h2 className="mb-4 font-display text-2xl font-bold md:text-3xl">{t.beranda.latihanKategori}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {CATEGORY_ORDER.map((c) => {
            const count = mainCatalog.filter((q) => q.category === c).length;
            const colors: Record<string, string> = { TWK: "bg-nb-yellow", TIU: "bg-nb-blue", TKP: "bg-nb-green" };
            return (
              <Link
                key={c}
                href={count > 0 ? `/tryout/${mainPkg.id}?kategori=${c}` : "/"}
                aria-disabled={count === 0}
                className={`nb-card p-4 ${count > 0 ? "nb-card-hover" : "opacity-50"}`}
              >
                <span className={`nb-badge ${colors[c] ?? "bg-white"}`}>{c}</span>
                <p className="mt-3 text-sm font-bold">{t.kategori[c]}</p>
                <p className="mt-1 text-xs font-medium opacity-70">
                  {count > 0 ? `${count} ${t.beranda.soal}` : t.beranda.kosongKategori}
                </p>
                <p className="mt-2 text-xs font-bold opacity-70">
                  {t.pra.ambang}: {CATEGORY_SPECS[c].threshold}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Latihan per submateri */}
      <section className="py-6">
        <h2 className="mb-4 font-display text-2xl font-bold md:text-3xl">{t.beranda.latihanSubmateri}</h2>
        {submateriList.length === 0 ? (
          <p className="nb-card p-4 text-sm font-bold opacity-75">{t.beranda.kosongSubmateri}</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {submateriList.map((s) => (
              <Link
                key={s.slug}
                href={`/tryout/${mainPkg.id}?submateri=${s.slug}`}
                className="nb-badge bg-white transition-transform hover:-translate-y-0.5"
              >
                {s.category} · {s.name}
              </Link>
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}
