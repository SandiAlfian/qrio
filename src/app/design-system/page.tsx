"use client";

import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useI18n } from "@/lib/i18n";

const colors = [
  ["bg-nb-yellow", "#FFE66D", "Yellow"],
  ["bg-nb-pink", "#FF8FAB", "Pink"],
  ["bg-nb-purple", "#A78BFA", "Purple"],
  ["bg-nb-blue", "#7DD3FC", "Blue"],
  ["bg-nb-green", "#86EFAC", "Green"],
  ["bg-nb-orange", "#FDBA74", "Orange"],
  ["bg-nb-red", "#FCA5A5", "Red"],
  ["bg-nb-cream", "#FFF9E6", "Cream"],
  ["bg-nb-ink", "#1A1A1A", "Ink"],
] as const;

export default function DesignSystemPage() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <AppShell>
      <div className="mb-10">
        <div className="nb-sticker mb-3">Neo-Brutal Pop Manga</div>
        <h1 className="font-display text-4xl md:text-5xl font-bold">{t.design.title}</h1>
        <p className="font-medium text-nb-ink/75 mt-2 max-w-2xl">{t.design.subtitle}</p>
      </div>

      <section className="mb-12">
        <h2 className="font-display text-2xl font-bold mb-4">{t.design.colors}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {colors.map(([cls, hex, name]) => (
            <div key={name} className="nb-card p-3 bg-white">
              <div className={`${cls} h-20 rounded-xl border-3 border-nb-ink mb-3`} />
              <div className="font-bold">{name}</div>
              <div className="text-sm font-medium text-nb-ink/60">{hex}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-12">
        <h2 className="font-display text-2xl font-bold mb-4">{t.design.typography}</h2>
        <Card className="p-6 space-y-4">
          <div><p className="text-sm font-bold text-nb-ink/60 mb-1">Display / Fredoka</p><p className="font-display text-5xl font-bold">Qrio Quiz Arena</p></div>
          <div><p className="text-sm font-bold text-nb-ink/60 mb-1">Heading</p><p className="font-display text-3xl font-bold">Bikin Kuis, Gas Main Bareng!</p></div>
          <div><p className="text-sm font-bold text-nb-ink/60 mb-1">Body / Nunito</p><p className="text-lg font-medium">Teks body untuk deskripsi, instruksi, dan konten umum. Tetap readable di atas gaya komik-game.</p></div>
        </Card>
      </section>

      <section className="mb-12">
        <h2 className="font-display text-2xl font-bold mb-4">{t.design.comic}</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="nb-panel p-6 bg-nb-yellow nb-halftone">
            <div className="nb-sticker mb-3">Panel Komik</div>
            <p className="font-display text-2xl font-bold mb-2">POW! Kamu benar!</p>
            <p className="font-medium">Panel tebal, halftone, dan shadow besar untuk nuansa manga/pop.</p>
          </div>
          <div className="space-y-4">
            <div className="nb-speech">Speech bubble untuk callout, tips, atau reaksi karakter.</div>
            <div className="flex flex-wrap gap-3 pt-4">
              <span className="nb-sticker bg-nb-pink">Combo!</span>
              <span className="nb-sticker bg-nb-blue rotate-[2deg]">+100 XP</span>
              <span className="nb-sticker bg-nb-green rotate-[-3deg]">Rank Up</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mb-12">
        <h2 className="font-display text-2xl font-bold mb-4">{t.design.buttons}</h2>
        <Card className="p-6 flex flex-wrap gap-4 items-center">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="accent">Accent</Button>
          <Button variant="white">White</Button>
          <Button variant="danger" onClick={() => setOpen(true)}>Danger / Confirm</Button>
          <Button variant="primary" disabled>Disabled</Button>
        </Card>
      </section>

      <section className="mb-12 grid md:grid-cols-2 gap-6">
        <div>
          <h2 className="font-display text-2xl font-bold mb-4">{t.design.inputs}</h2>
          <Card className="p-5 space-y-4">
            <Input label="Email" type="email" placeholder="nama@email.com" helper="Contoh helper text." required />
            <Input label="Kode Game" placeholder="QRIO123" error="Kode game minimal 4 karakter." required defaultValue="QR" />
            <Alert variant="error">Ada input yang perlu diperbaiki. Cek field yang ditandai.</Alert>
            <Alert variant="success">Tersimpan! Data dummy berhasil divalidasi.</Alert>
          </Card>
        </div>
        <div>
          <h2 className="font-display text-2xl font-bold mb-4">{t.design.cards}</h2>
          <div className="space-y-4">
            <Card className="p-5"><p className="font-display text-xl font-bold">Default Card</p><p className="font-medium text-nb-ink/70">Border tebal, hard shadow, rounded.</p></Card>
            <Card color="bg-nb-blue" className="p-5 nb-halftone" hover><p className="font-display text-xl font-bold">Hover Card + Halftone</p><p className="font-medium text-nb-ink/70">Hover untuk efek angkat.</p></Card>
            <div className="flex flex-wrap gap-3">
              <Badge color="bg-nb-yellow">Yellow</Badge><Badge color="bg-nb-pink">Pink</Badge><Badge color="bg-nb-purple">Purple</Badge><Badge color="bg-nb-green">Green</Badge>
            </div>
          </div>
        </div>
      </section>

      <ConfirmDialog open={open} title="Konfirmasi aksi?" description="Contoh dialog konfirmasi untuk aksi penting/destruktif." confirmLabel="Ya, lanjut" cancelLabel="Batal" danger onCancel={() => setOpen(false)} onConfirm={() => setOpen(false)} />
    </AppShell>
  );
}
