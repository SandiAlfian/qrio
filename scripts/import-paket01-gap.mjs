// Tutup gap kisi-kisi KepmenPANRB 674/2026 pada paket-skd-01:
// - HAPUS 6 soal topik lama kisi-kisi 2024 (5 analogi verbal + 1 figural
//   ketidaksamaan) yang sudah dihapus dari kisi-kisi 2026.
// - TAMBAH 6 soal orisinal Qrio (source: original-qrio, verified: false):
//   5 penalaran induktif + 1 penalaran matriks (topik baru 2026).
// Idempoten (delete + upsert) - aman dijalankan berulang.
// Jalankan: node --import ./scripts/test-setup.mjs scripts/import-paket01-gap.mjs
// Output  : supabase/migrations/20261221000004_paket01_gap_2026.sql
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { materials } from "../src/lib/skd/materials";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(root, "supabase", "migrations", "20261221000004_paket01_gap_2026.sql");
const PACKAGE_ID = "paket-skd-01";
const SOURCE = "original-qrio";

// Soal topik lama kisi-kisi 2024 yang harus dibuang dari paket.
const DELETE_IDS = ["P1-TIU-01", "P1-TIU-02", "P1-TIU-03", "P1-TIU-04", "P1-TIU-05", "P1-TIU-34"];

// Soal orisinal pengganti (topik baru kisi-kisi 674/2026).
// order_index dipakai dari posisi soal yang diganti agar urutan paket tetap rapi.
const NEW_QUESTIONS = [
  {
    id: "qrio-tiu-ind-01",
    order: 30,
    submateri: "Penalaran Induktif",
    text: "Sebuah sekolah menguji kebiasaan belajar pada 30 siswa kelas VIII. Hasilnya, 24 di antara mereka mengalami kenaikan nilai matematika setelah belajar pagi selama 30 menit. Kesimpulan yang paling tepat dari data tersebut adalah...",
    options: {
      A: "Semua siswa yang belajar pagi pasti nilainya naik",
      B: "Belajar pagi berpengaruh terhadap peningkatan nilai matematika pada sebagian besar siswa",
      C: "Siswa yang tidak belajar pagi pasti nilainya turun",
      D: "Nilai matematika hanya bisa naik jika belajar pada pagi hari",
      E: "Kenaikan nilai hanya terjadi pada siswa kelas VIII",
    },
    k: "B",
    concept:
      "Kesimpulan induktif harus sesuai cakupan data: 24 dari 30 siswa menunjukkan pengaruh positif belajar pagi pada sebagian besar, bukan pada semuanya. Pernyataan absolut ('semua', 'pasti', 'hanya') melampaui data yang tersedia.",
    steps: [
      "Cermati cakupan data: 24 dari 30 siswa",
      "Pilih kesimpulan yang mencakup mayoritas tanpa mengklaim kepastian",
      "Abaikan opsi dengan kata mutlak: semua, pasti, hanya",
    ],
  },
  {
    id: "qrio-tiu-ind-02",
    order: 31,
    submateri: "Penalaran Induktif",
    text: "Tiga kali hujan datang bersamaan dengan angin dari timur, dan ketiga kali itu pula air sungai dekat kota naik. Kesimpulan yang paling tepat adalah...",
    options: {
      A: "Angin timur selalu menyebabkan hujan turun",
      B: "Hujan yang disertai angin timur berpotensi diikuti kenaikan air sungai",
      C: "Air sungai hanya bisa naik saat hujan",
      D: "Angin timur selalu terjadi setelah air sungai naik",
      E: "Hujan tidak pernah turun tanpa angin timur",
    },
    k: "B",
    concept:
      "Dari pengamatan berulang yang selalu berpasangan, kesimpulan induktif yang aman memakai bahasa 'berpotensi', bukan sebab-mutlak atau keharusan. Tiga pengamatan belum cukup untuk klaim kepastian.",
    steps: [
      "Catat pengamatan yang berulang: hujan + angin timur bersamaan dengan air sungai naik",
      "Gunakan bahasa kemungkinan, bukan kepastian",
      "Tolak opsi yang menambah sebab atau urutan waktu yang tidak diamati",
    ],
  },
  {
    id: "qrio-tiu-ind-03",
    order: 32,
    submateri: "Penalaran Induktif",
    text: "Pada 10 transaksi terakhir di sebuah toko, setiap kali promo diberlakukan jumlah pembeli meningkat. Prediksi yang paling beralasan untuk promo berikutnya adalah...",
    options: {
      A: "Jumlah pembeli pasti meningkat dua kali lipat",
      B: "Jumlah pembeli kemungkinan besar meningkat, meski tidak harus dua kali lipat",
      C: "Promo selalu merugikan penjual",
      D: "Jumlah pembeli tidak akan berubah sama sekali",
      E: "Pembeli hanya datang saat promo berlaku, tanpa kecuali",
    },
    k: "B",
    concept:
      "Pola pada 10 transaksi memberi dasar ramalan berkecenderungan naik, tetapi besaran kenaikannya tidak dapat dipastikan. Hindari klaim berlebihan seperti 'pasti dua kali lipat'.",
    steps: [
      "Lihat pola pada 10 transaksi: promo diikuti kenaikan pembeli",
      "Ramal kecenderungan umum, bukan angka pasti",
      "Singkirkan opsi mutlak dan opsi yang bertentangan dengan pola data",
    ],
  },
  {
    id: "qrio-tiu-ind-04",
    order: 33,
    submateri: "Penalaran Induktif",
    text: "Seorang peneliti mengamati hampir semua partikel yang diuji memuai setelah dipanaskan, tetapi satu partikel justru menyusut. Kesimpulan yang paling tepat adalah...",
    options: {
      A: "Semua partikel memuai setelah dipanaskan",
      B: "Sebagian besar partikel memuai saat dipanaskan, dan satu pengecualian perlu diteliti lebih lanjut",
      C: "Partikel tertentu selalu menyusut saat dipanaskan",
      D: "Pemanasan tidak memengaruhi volume partikel sama sekali",
      E: "Penelitian harus dihentikan karena hasilnya bertentangan",
    },
    k: "B",
    concept:
      "Induksi mengizinkan kesimpulan umum dari banyak kasus selama pengecualian tetap diakui. Satu anomali tidak membatalkan pola, tetapi menuntut penelusuran lebih lanjut - bukan pengabaian atau penghentian.",
    steps: [
      "Ringkas pola: hampir semua memuai, ada satu anomali",
      "Buat kesimpulan umum yang tetap mengakui pengecualian",
      "Tolak opsi absolut dan opsi yang membuang salah satu data",
    ],
  },
  {
    id: "qrio-tiu-ind-05",
    order: 34,
    submateri: "Penalaran Induktif",
    text: "Sebuah kafe sepi pada pagi hari tetapi ramai pada sore hari. Data menunjukkan kafe itu berada di kawasan perkantoran. Penjelasan yang paling beralasan adalah...",
    options: {
      A: "Makanan di kafe tersebut kurang enak pada pagi hari",
      B: "Kawasan perkantoran ramai pada jam kerja dan lebih sepi sebelum jam kerja",
      C: "Kafe tersebut hanya buka pada sore hari",
      D: "Orang tidak menyukai kafe yang berada di kawasan perkantoran",
      E: "Pada pagi hari tidak ada orang yang makan atau minum",
    },
    k: "B",
    concept:
      "Kesimpulan induktif terbaik menghubungkan pola waktu (sepi pagi, ramai sore) dengan konteks lokasi kawasan perkantoran, tanpa menambah asumsi yang tidak didukung data.",
    steps: [
      "Gabungkan dua fakta: pola jam dan lokasi kawasan perkantoran",
      "Pilih penjelasan paling sederhana yang didukung data",
      "Tolak opsi yang menambah klaim tanpa bukti",
    ],
  },
  {
    id: "qrio-tiu-mtx-01",
    order: 63,
    submateri: "Penalaran Matriks",
    text: "Perhatikan matriks berikut (dibaca baris per baris):\nBentuk berulang dalam urutan: \u25e7 \u2192 \u25e8 \u2192 \u25e9 \u2192 \u25ea \u2192 \u25eb \u2192 \u25e7 \u2192 ...\nBaris 1: \u25e7 \u25e8 \u25e9\nBaris 2: \u25e8 \u25e9 \u25ea\nBaris 3: \u25e9 \u25ea ?\nBentuk yang tepat untuk tanda tanya adalah...",
    options: {
      A: "\u25e7",
      B: "\u25e8",
      C: "\u25e9",
      D: "\u25ea",
      E: "\u25eb",
    },
    k: "E",
    concept:
      "Setiap baris bergeser satu langkah ke kanan dalam siklus bentuk yang sama. Baris 3 berurutan \u25e9, \u25ea, lalu \u25eb karena \u25eb adalah bentuk berikutnya setelah \u25ea dalam siklus.",
    steps: [
      "Kenali siklus bentuk: \u25e7 \u2192 \u25e8 \u2192 \u25e9 \u2192 \u25ea \u2192 \u25eb",
      "Perhatikan tiap baris bergeser satu posisi ke kanan",
      "Lengkapi baris 3: \u25e9, \u25ea, lalu \u25eb",
    ],
  },
];

const q = (s) => (s === null || s === undefined ? "null" : `'${String(s).replace(/'/g, "''")}'`);
const json = (v) => (v === null || v === undefined ? "null" : `$json$${JSON.stringify(v)}$json$::jsonb`);

const materialBySlug = new Map(materials.map((m) => [m.slug, m]));

const lines = [
  "-- Gap kisi-kisi 674/2026 pada paket-skd-01 (hasil review GATE C1):",
  "--   buang 6 soal topik lama kisi-kisi 2024 (analogi verbal, figural",
  "--   ketidaksamaan) -> ganti 6 soal orisinal Qrio (penalaran induktif x5,",
  "--   penalaran matriks x1; source original-qrio, verified=false).",
  "-- Regenerasi: node --import ./scripts/test-setup.mjs scripts/import-paket01-gap.mjs",
  "",
  "delete from public.questions where id in (",
  DELETE_IDS.map((id) => `  ${q(id)}`).join(",\n"),
  ");",
  "",
  "insert into public.questions",
  "  (id, package_id, category, submateri, material_slug, text, options, correct_option_id, explanation, source, verified, order_index)",
  "values",
];

const rows = NEW_QUESTIONS.map((item) => {
  const { id, order, submateri, text, options, k, concept, steps } = item;

  const letters = Object.keys(options);
  if (letters.length !== 5) throw new Error(`${id}: opsi harus 5, dapat ${letters.length}`);
  if (!letters.includes(k)) throw new Error(`${id}: kunci ${k} tidak ada di opsi`);
  if (!materialBySlug.has(submateriToSlug(submateri))) throw new Error(`${id}: material tak ditemukan`);

  const opts = letters.map((letter) => ({ id: letter.toLowerCase(), text: options[letter] }));
  const explanation = { concept, steps, materialSlug: submateriToSlug(submateri) };

  return [
    `  (${q(id)}`,
    q(PACKAGE_ID),
    q("TIU"),
    q(submateri),
    q(submateriToSlug(submateri)),
    q(text),
    json(opts),
    q(k.toLowerCase()),
    json(explanation),
    q(SOURCE),
    "false",
    String(order),
  ].join(", ") + ")";
});

lines.push(rows.join(",\n"));
lines.push(
  "on conflict (id) do update set",
  "  package_id = excluded.package_id,",
  "  category = excluded.category,",
  "  submateri = excluded.submateri,",
  "  material_slug = excluded.material_slug,",
  "  text = excluded.text,",
  "  options = excluded.options,",
  "  correct_option_id = excluded.correct_option_id,",
  "  explanation = excluded.explanation,",
  "  source = excluded.source,",
  "  verified = excluded.verified,",
  "  order_index = excluded.order_index;",
  ""
);

fs.writeFileSync(OUT, lines.join("\n"), "utf8");
console.log(`OK: hapus ${DELETE_IDS.length} soal lama, tambah ${NEW_QUESTIONS.length} soal baru -> ${path.relative(root, OUT)}`);

// Nama submateri baru selalu sama dengan slug material (satu-satunya sumber).
function submateriToSlug(name) {
  const map = { "Penalaran Induktif": "penalaran-induktif", "Penalaran Matriks": "penalaran-matriks" };
  const slug = map[name];
  if (!slug) throw new Error(`submateri tak terpetakan: ${name}`);
  return slug;
}
