"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export function Navbar() {
  const { lang, setLang, t } = useI18n();
  return (
    <nav className="sticky top-0 z-50 bg-nb-bg/95 backdrop-blur border-b-4 border-nb-ink">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-2 sm:gap-4">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="inline-flex items-center justify-center w-11 h-11 bg-nb-yellow border-3 border-nb-ink rounded-xl shadow-nb-sm font-display font-bold text-xl group-hover:rotate-[-6deg] transition-transform">Q</span>
          <div className="hidden leading-none sm:block">
            <span className="font-display font-bold text-2xl tracking-tight block">Qrio</span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-nb-ink/60">Try Out SKD</span>
          </div>
        </Link>
        <div className="flex items-center gap-3 font-bold sm:gap-4">
          <Link href="/" className="hover:underline decoration-3 underline-offset-4">{t.nav.home}</Link>
          <Link href="/riwayat" className="hover:underline decoration-3 underline-offset-4">{t.nav.riwayat}</Link>
          <Link href="/design-system" className="hidden hover:underline decoration-3 underline-offset-4 md:inline">{t.nav.designSystem}</Link>
        </div>
        <div className="flex items-center gap-2">
          <div className="nb-card flex overflow-hidden rounded-xl shadow-nb-sm">
            <button
              onClick={() => setLang("id")}
              className={`px-3 py-2 text-sm font-bold ${lang === "id" ? "bg-nb-yellow" : "bg-white"}`}
              aria-label="Bahasa Indonesia"
              aria-pressed={lang === "id"}
            >ID</button>
            <button
              onClick={() => setLang("en")}
              className={`px-3 py-2 text-sm font-bold border-l-3 border-nb-ink ${lang === "en" ? "bg-nb-yellow" : "bg-white"}`}
              aria-label="English"
              aria-pressed={lang === "en"}
            >EN</button>
          </div>
        </div>
      </div>
    </nav>
  );
}
