import { ReactNode } from "react";
import { Navbar } from "./Navbar";

export function AppShell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className="min-h-screen bg-nb-bg text-nb-ink nb-speed-lines">
      <Navbar />
      <main id="main-content" className={`max-w-6xl mx-auto px-4 py-8 ${className}`}>{children}</main>
    </div>
  );
}
