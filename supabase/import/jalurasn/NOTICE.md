# Atribusi Sumber Soal - jalurasn

File di folder ini adalah salinan data dari:

- **Repo**: https://github.com/RokiFauziErenJaegar/jalurasn
- **Lisensi**: MIT License
- **Copyright**: Copyright (c) 2026 Roki Fauzi
- **File yang diambil**: `src/data/soal/paket-01.json` s/d `paket-10.json`
  (masing-masing 110 soal SKD; paket-01 diambil 2026-12-21, paket-02 s/d
  paket-10 diambil 2026-12-22)

Data ini dikonversi menjadi migration seed oleh `scripts/import-jalurasn.mjs`.
Semua soal hasil impor disimpan dengan `verified = false` di database sampai
diverifikasi manual, dan ditampilkan ke pengguna sebagai latihan (bukan soal
resmi BKN).

## Folder `gap-2026/` (ISI SENDIRI, bukan dari jalurasn)

`gap-2026/paket-0N.json` berisi soal **orisinal Qrio** (`source: original-qrio`,
`verified: false`) pengganti soal topik lama kisi-kisi 2024 (analogi verbal +
figural ketidaksamaan) supaya tiap paket tetap 110 soal dan 100% sesuai
kisi-kisi KepmenPANRB 674/2026. Isi folder ini tidak tunduk pada lisensi di
atas — milik Qrio sepenuhnya.

Persetujuan lisensi MIT: penggunaan, penyalinan, dan modifikasi diizinkan
dengan mencantumkan pemberitahuan lisensi ini (dipenuhi oleh file ini).
