# Qrio

Aplikasi web tryout interaktif — latihan soal **SKD (Seleksi Kompetensi Dasar ASN)** dengan pembahasan, riwayat nilai, dan materi pendalaman. Dibangun dengan Next.js 14 (App Router) + Supabase.

<img width="1366" height="2028" alt="image" src="https://github.com/user-attachments/assets/3fb7e9eb-646b-415e-98ab-695a3c68828b" />

<img width="1366" height="887" alt="image" src="https://github.com/user-attachments/assets/56bc13cd-6a6d-41b5-b518-055773618831" />


## Tech Stack

| Komponen | Teknologi |
| --- | --- |
| Framework | Next.js 14 (App Router) |
| Bahasa | TypeScript |
| Styling | Tailwind CSS |
| Database & Auth | Supabase (PostgreSQL) |
| Deployment | Vercel (rekomendasi) |

## Fitur Utama

- **Tryout** — pengerjaan paket soal SKD dengan timer (`/tryout/[id]`, `/tryout/[id]/kerja`)
- **Pembahasan** — review jawaban per soal (`/pembahasan/[id]`)
- **Hasil** — ringkasan skor tiap tryout (`/hasil/[id]`)
- **Riwayat** — daftar percobaan & nilai (`/riwayat`)
- **Pendalaman** — materi per topik (`/pendalaman/[slug]`)
- **Auth** — login & register via Supabase Auth
- **Design system** — referensi komponen (`/design-system`)
- **Multi-bahasa** — Indonesia & English (i18n ringan)

## Struktur Project

```
qrio-app/
├── src/
│   ├── app/            # Route pages (App Router)
│   ├── components/     # UI components (features/layout/ui)
│   ├── lib/            # Core logic (exam, skd, supabase, scoring, i18n)
│   ├── hooks/          # React hooks (useExamSession)
│   ├── constants/      # Konstanta (bank soal SKD)
│   └── types/          # Tipe TypeScript
├── supabase/
│   ├── migrations/     # Skema + seed SQL (jalankan dengan Supabase CLI)
│   ├── schemas/        # Definisi schema per tabel
│   └── import/         # Data soal (jalurasn + soal orisinal Qrio)
├── scripts/            # Skrip impor/ekspor seed soal
├── .gitignore
└── package.json
```

## Prasyarat

- Node.js 18+
- npm
- [Supabase CLI](https://supabase.com/docs/guides/cli) (untuk migrasi database)

## Cara Menjalankan

```bash
npm install
```

Buat file `.env` di root project (lihat bagian Environment), lalu:

```bash
# Jalankan migrasi & seed database (butuh project Supabase ter-link)
npx supabase link --project-ref <project-ref>
npx supabase db push

# Jalankan dev server
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

## Environment

Buat file `.env` (jangan di-commit). Contoh:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_<your-key>
```

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Jalankan dev server |
| `npm run build` | Build produksi |
| `npm run start` | Jalankan server produksi |
| `npm run lint` | ESLint |
| `npm run typecheck` | Cek tipe TypeScript |
| `npm run test` | Unit test (node:test) |
| `npm run check:deadcode` | Deteksi kode tak terpakai (knip) |
| `npm run check` | lint + typecheck + test + deadcode sekaligus |

## Impor Soal

Skrip di `scripts/`:

```bash
node scripts/import-jalurasn.mjs       # Impor paket soal jalurasn (lisensi MIT)
node scripts/import-paket01-gap.mjs    # Impor soal orisinal Qrio (gap-2026)
node scripts/export-bank-seed.mjs      # Ekspor bank soal menjadi file seed
```

Data soal masuk dengan `verified = false` sampai diverifikasi manual.

## Kredit & Sumber Soal

Sebagian paket soal tryout (paket 01–10, `supabase/import/jalurasn/`) diadaptasi dari:

- **Repo:** [RokiFauziErenJaegar/jalurasn](https://github.com/RokiFauziErenJaegar/jalurasn)
- **Lisensi:** MIT License
- **Copyright:** © 2026 Roki Fauzi

Penggunaan, penyalinan, dan modifikasi data tersebut mengikuti ketentuan lisensi MIT (pemberitahuan lisensi disertakan di `supabase/import/jalurasn/NOTICE.md`).

Soal di folder `supabase/import/jalurasn/gap-2026/` adalah soal **orisinal Qrio** (bukan dari sumber di atas). Seluruh soal impor ditandai sebagai latihan (`verified = false`) — bukan soal resmi BKN.

## Keamanan

- **Jangan pernah commit file `.env`** — sudah di-ignore oleh `.gitignore`.
- `supabase/.temp/` (state lokal Supabase CLI) juga di-ignore.
- Kunci `service_role` / secret key hanya untuk server-side — jangan simpan di variabel `NEXT_PUBLIC_*`.
- Sebelum commit pertama, pastikan tidak ada file sensitif yang ter-stage:
  ```bash
  git status
  ```
