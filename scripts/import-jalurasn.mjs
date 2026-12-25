// Konversi data mentah jalurasn (MIT) -> migration seed Supabase.
// Sumber: supabase/import/jalurasn/paket-02.json .. paket-10.json (lihat NOTICE.md).
//
// PENTING - paket-01 HISTORIS: seed (20261221000002) + gap (20261221000004)
// sudah terpasang di production dan tidak diregenerasi script ini.
//
// Kebijakan Fase D (kisi-kisi KepmenPANRB 674/2026):
//   - Soal topik lama kisi-kisi 2024 (sub "Analogi" verbal + "Figural
//     Ketidaksamaan") Dibuang saat generate, diganti soal orisinal Qrio dari
//     supabase/import/jalurasn/gap-2026/paket-0N.json (penalaran induktif /
//     penalaran matriks) pada order_index yang sama -> paket tetap 110 soal.
//   - Sub "Sejarah Kebangsaan" dipetakan ke material Nasionalisme (sejarah
//     perjuangan bangsa termuat di materi Nasionalisme).
// Idempoten (upsert on conflict) - aman dijalankan berulang.
// Jalankan: node --import ./scripts/test-setup.mjs scripts/import-jalurasn.mjs
// Output  : supabase/migrations/2026122200000N_seed_paket_skd_0N.sql (02..10)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { materials } from "../src/lib/skd/materials";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC_DIR = path.join(root, "supabase", "import", "jalurasn");
const GAP_DIR = path.join(SRC_DIR, "gap-2026");
const OUT_DIR = path.join(root, "supabase", "migrations");
const SOURCE = "https://github.com/RokiFauziErenJaegar/jalurasn";

/** Paket yang digenerate script ini (01 historis, lihat header). */
const PACKAGES = ["02", "03", "04", "05", "06", "07", "08", "09", "10"];

/** Sub kisi-kisi 2024 yang harus dibuang dari paket. */
const OBSOLETE_SUBS = new Set(["Analogi", "Figural Ketidaksamaan"]);

/** Satu-satunya topik yang boleh dipakai soal pengganti gap-2026. */
const GAP_SUBS = new Set(["Penalaran Induktif", "Penalaran Matriks"]);

// Nama submateri jalurasn -> slug material Qrio (kisi-kisi KepmenPANRB 674/2026).
const SUB_TO_SLUG = {
  Nasionalisme: "nasionalisme",
  Integritas: "integritas",
  "Bela Negara": "bela-negara",
  "Pilar Negara": "empat-konsensus-kebangsaan",
  "Bahasa Indonesia": "bahasa-indonesia",
  "Sejarah Kebangsaan": "nasionalisme", // di luar daftar 21 sub; sejarah perjuangan bangsa -> materi Nasionalisme
  Analogi: "analogi",
  Silogisme: "silogisme",
  Analitis: "analitis",
  "Deret Angka": "deret-angka",
  Berhitung: "berhitung",
  "Soal Cerita": "soal-cerita",
  "Perbandingan Kuantitatif": "perbandingan-kuantitatif",
  "Figural Serial": "serial",
  "Figural Analogi": "analogi",
  "Figural Ketidaksamaan": "penalaran-matriks",
  "Penalaran Induktif": "penalaran-induktif",
  "Penalaran Matriks": "penalaran-matriks",
  "Pelayanan Publik": "pelayanan-publik",
  "Jejaring Kerja": "jejaring-kerja",
  "Sosial Budaya": "sosial-budaya",
  "Teknologi Informasi": "adaptasi-tik",
  Profesionalisme: "profesionalisme",
  "Anti Radikalisme": "antiradikalisme",
};

const materialBySlug = new Map(materials.map((m) => [m.slug, m]));

const q = (s) => (s === null || s === undefined ? "null" : `'${String(s).replace(/'/g, "''")}'`);
const json = (v) => (v === null || v === undefined ? "null" : `$json$${JSON.stringify(v)}$json$::jsonb`);

/** Baca JSON; gagal keras bila tidak ada / bukan array. */
function readJsonArray(file, label) {
  if (!fs.existsSync(file)) throw new Error(`${label}: file tidak ada - ${file}`);
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!Array.isArray(data)) throw new Error(`${label}: harus array`);
  return data;
}

/** Validasi satu soal mentah jalurasn. Return slug material. */
function validateRaw(item, label) {
  const { id, kat, sub, q: text, o, k, s, p } = item;
  if (!id) throw new Error(`${label}: id kosong`);
  if (!["TWK", "TIU", "TKP"].includes(kat)) throw new Error(`${label}: kategori tak dikenal: ${kat}`);
  if (!text) throw new Error(`${label}: teks kosong`);
  if (!p) throw new Error(`${label}: pembahasan kosong`);
  const slug = SUB_TO_SLUG[sub];
  if (!slug) throw new Error(`${label}: submateri tak terpetakan: ${sub}`);
  if (!materialBySlug.has(slug)) throw new Error(`${label}: material slug tak ditemukan: ${slug}`);

  const letters = Object.keys(o ?? {});
  if (letters.length !== 5) throw new Error(`${label}: opsi harus 5, dapat ${letters.length}`);

  if (kat === "TKP") {
    if (k) throw new Error(`${label}: TKP tidak boleh punya kunci tunggal`);
    const scores = Object.values(s ?? {});
    if (scores.length !== 5 || new Set(scores).size !== 5 || !scores.every((v) => v >= 1 && v <= 5)) {
      throw new Error(`${label}: skor TKP harus permutasi 1-5, dapat ${JSON.stringify(s)}`);
    }
  } else {
    if (!k || !letters.includes(k)) throw new Error(`${label}: kunci tak valid: ${k}`);
    if (s) throw new Error(`${label}: TWK/TIU tidak boleh punya skor opsi`);
  }
  return slug;
}

/** Validasi satu soal pengganti gap-2026. Return slug material. */
function validateGap(entry, label) {
  const { replaces, id, kat, sub, q: text, o, k, p, steps } = entry;
  if (!replaces) throw new Error(`${label}: "replaces" kosong`);
  if (!id) throw new Error(`${label}: id kosong`);
  if (kat !== "TIU") throw new Error(`${label}: soal pengganti harus TIU, dapat ${kat}`);
  if (!GAP_SUBS.has(sub)) throw new Error(`${label}: sub di luar topik gap: ${sub}`);
  if (!text) throw new Error(`${label}: teks kosong`);
  if (!p) throw new Error(`${label}: pembahasan kosong`);
  if (!Array.isArray(steps) || steps.length === 0 || !steps.every((x) => typeof x === "string" && x)) {
    throw new Error(`${label}: steps harus array teks non-kosong`);
  }
  const slug = SUB_TO_SLUG[sub];
  if (!materialBySlug.has(slug)) throw new Error(`${label}: material slug tak ditemukan: ${slug}`);

  const letters = Object.keys(o ?? {});
  if (letters.length !== 5) throw new Error(`${label}: opsi harus 5, dapat ${letters.length}`);
  if (!k || !letters.includes(k)) throw new Error(`${label}: kunci tak valid: ${k}`);
  return slug;
}

/** Bangun satu baris SQL questions. */
function questionRow({ id, packageId, category, submateri, slug, text, options, correct, explanation, source, order }) {
  return (
    [
      `  (${q(id)}`,
      q(packageId),
      q(category),
      q(submateri),
      q(slug),
      q(text),
      json(options),
      q(correct),
      json(explanation),
      q(source),
      "false",
      String(order),
    ].join(", ") + ")"
  );
}

// --- Kumpulkan semua id yang sudah dipakai (tabrakan id global = PK) -------
// Id soal mentah semua paket (01-10) + id gap paket-01 yang sudah terpasang
// di production. Id pengganti gap-2026 ditambahkan saat generate per paket
// (mencegah tabrakan antar file gap sekaligus).
const usedIds = new Set();
for (const file of fs.readdirSync(SRC_DIR).filter((f) => /^paket-\d{2}\.json$/.test(f))) {
  for (const item of readJsonArray(path.join(SRC_DIR, file), file)) usedIds.add(item.id);
}
for (const id of ["qrio-tiu-ind-01", "qrio-tiu-ind-02", "qrio-tiu-ind-03", "qrio-tiu-ind-04", "qrio-tiu-ind-05", "qrio-tiu-mtx-01"]) {
  usedIds.add(id);
}

// --- Generate per paket ----------------------------------------------------
PACKAGES.forEach((num, index) => {
  const packageId = `paket-skd-${num}`;
  const rawFile = path.join(SRC_DIR, `paket-${num}.json`);
  const gapFile = path.join(GAP_DIR, `paket-${num}.json`);
  const outFile = path.join(OUT_DIR, `2026122200000${index + 1}_seed_paket_skd_${num}.sql`);

  const raw = readJsonArray(rawFile, `paket-${num}.json`);
  if (raw.length !== 110) throw new Error(`paket-${num}: ekspektasi 110 soal, dapat ${raw.length}`);

  // Validasi semua soal mentah + deteksi id duplikat.
  const seen = new Set();
  for (const item of raw) {
    if (seen.has(item.id)) throw new Error(`paket-${num}: duplikat id ${item.id}`);
    seen.add(item.id);
    validateRaw(item, item.id);
  }
  const counts = { TWK: 0, TIU: 0, TKP: 0 };
  raw.forEach((item) => (counts[item.kat] += 1));
  if (counts.TWK !== 30 || counts.TIU !== 35 || counts.TKP !== 45) {
    throw new Error(`paket-${num}: komposisi ${counts.TWK}/${counts.TIU}/${counts.TKP}, ekspektasi 30/35/45`);
  }

  // Soal usang yang harus diganti + pasangan penggantinya.
  const removed = raw.filter((item) => OBSOLETE_SUBS.has(item.sub));
  const gap = readJsonArray(gapFile, `gap-2026/paket-${num}.json`);
  if (gap.length !== removed.length) {
    throw new Error(`paket-${num}: ${gap.length} pengganti untuk ${removed.length} soal usang`);
  }
  const removedIds = new Set(removed.map((item) => item.id));
  const gapByReplaces = new Map();
  for (const entry of gap) {
    if (gapByReplaces.has(entry.replaces)) throw new Error(`paket-${num}: ${entry.replaces} diganti 2x`);
    if (!removedIds.has(entry.replaces)) throw new Error(`paket-${num}: ${entry.replaces} bukan soal usang`);
    validateGap(entry, `${num}/${entry.id ?? "?"}`);
    gapByReplaces.set(entry.replaces, entry);
  }
  for (const id of removedIds) {
    if (!gapByReplaces.has(id)) throw new Error(`paket-${num}: soal usang ${id} tanpa pengganti`);
  }

  // Susun 110 baris final: soal mentah yang lolos + pengganti pada posisi sama.
  const rows = [];
  const gapCounts = { "Penalaran Induktif": 0, "Penalaran Matriks": 0 };
  let sjkCount = 0;
  raw.forEach((item, index2) => {
    const replacement = OBSOLETE_SUBS.has(item.sub) ? gapByReplaces.get(item.id) : null;
    const source = replacement ? "original-qrio" : SOURCE;

    if (replacement) {
      const slug = validateGap(replacement, replacement.id);
      gapCounts[replacement.sub] += 1;
      const letters = Object.keys(replacement.o);
      rows.push(
        questionRow({
          id: replacement.id,
          packageId,
          category: "TIU",
          submateri: replacement.sub,
          slug,
          text: replacement.pre ? `${replacement.pre}\n${replacement.q}` : replacement.q,
          options: letters.map((letter) => ({ id: letter.toLowerCase(), text: replacement.o[letter] })),
          correct: replacement.k.toLowerCase(),
          explanation: { concept: replacement.p, steps: replacement.steps, materialSlug: slug },
          source,
          order: index2,
        })
      );
      return;
    }

    const slug = validateRaw(item, item.id);
    if (item.sub === "Sejarah Kebangsaan") sjkCount += 1;
    const letters = Object.keys(item.o ?? {});
    rows.push(
      questionRow({
        id: item.id,
        packageId,
        category: item.kat,
        submateri: materialBySlug.get(slug).title,
        slug,
        text: item.pre ? `${item.pre}\n${item.q}` : item.q,
        options: letters.map((letter) => ({
          id: letter.toLowerCase(),
          text: item.o[letter],
          ...(item.kat === "TKP" ? { score: item.s[letter] } : {}),
        })),
        correct: item.kat === "TKP" ? null : item.k.toLowerCase(),
        explanation: { concept: item.p, materialSlug: slug },
        source,
        order: index2,
      })
    );
  });

  if (rows.length !== 110) throw new Error(`paket-${num}: baris final ${rows.length}, ekspektasi 110`);

  // Id pengganti tidak boleh tabrakan dengan id mana pun (PK global).
  for (const entry of gap) {
    if (usedIds.has(entry.id)) throw new Error(`paket-${num}: id pengganti ${entry.id} sudah dipakai`);
    usedIds.add(entry.id);
  }

  const title = `Paket SKD Penuh ${num}`;
  const description =
    "Try out 110 soal sesuai komposisi resmi SKD: TWK 30, TIU 35, TKP 45. Sumber: repo jalurasn (MIT).";
  const gapNote =
    removed.length > 0
      ? `-- Gap kisi-kisi 674/2026: buang ${removed.length} soal topik lama (analogi verbal + figural\n` +
        `-- ketidaksamaan) -> ${gapCounts["Penalaran Induktif"]} penalaran induktif + ${gapCounts["Penalaran Matriks"]} penalaran matriks orisinal Qrio\n` +
        `-- (source original-qrio, verified=false); ${sjkCount} soal Sejarah Kebangsaan -> materi Nasionalisme.\n`
      : "";

  const lines = [
    `-- Seed Paket SKD Penuh ${num} - hasil konversi data jalurasn (MIT).`,
    `-- Sumber: ${SOURCE} (Copyright (c) 2026 Roki Fauzi, MIT License - lihat supabase/import/jalurasn/NOTICE.md).`,
    "-- Regenerasi: node --import ./scripts/test-setup.mjs scripts/import-jalurasn.mjs",
    `-- Isi: ${counts.TWK} TWK / ${counts.TIU} TIU / ${counts.TKP} TKP (komposisi resmi KepmenPANRB 674/2026).`,
    "-- Semua soal verified=false sampai diverifikasi manual.",
    gapNote,
    "insert into public.packages (id, title, description, is_sample, duration_seconds) values",
    `  (${q(packageId)}, ${q(title)}, ${q(description)}, false, 6000)`,
    "on conflict (id) do update set",
    "  title = excluded.title,",
    "  description = excluded.description,",
    "  is_sample = excluded.is_sample,",
    "  duration_seconds = excluded.duration_seconds;",
    "",
    "insert into public.questions",
    "  (id, package_id, category, submateri, material_slug, text, options, correct_option_id, explanation, source, verified, order_index)",
    "values",
    rows.join(",\n"),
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
    "",
  ];

  fs.writeFileSync(outFile, lines.join("\n"), "utf8");
  console.log(
    `OK paket-${num}: 110 soal (hapus ${removed.length}, +${gapCounts["Penalaran Induktif"]} induktif, ` +
      `+${gapCounts["Penalaran Matriks"]} matriks, sjk->nasionalisme ${sjkCount}) -> ${path.relative(root, outFile)}`
  );
});

console.log(`Selesai: ${PACKAGES.length} migration di ${path.relative(root, OUT_DIR)}`);
