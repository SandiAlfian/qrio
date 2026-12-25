import type { Metadata } from "next";
import { Fredoka, Nunito } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/lib/i18n";

const display = Fredoka({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700"],
});

const body = Nunito({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Qrio - Kuis Seru",
  description: "Bikin dan main kuis interaktif dengan gaya komik-game neo-brutalism!",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className={`${display.variable} ${body.variable} font-body antialiased`}>
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] nb-btn bg-nb-yellow text-nb-ink">Skip to content</a>
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
