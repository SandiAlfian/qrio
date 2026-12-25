// Generator seed SQL dari bank soal contoh (src/lib/skd) ke Supabase.
// Idempoten (upsert on conflict) - aman dijalankan berulang.
// Jalankan: node --import ./scripts/test-setup.mjs scripts/export-bank-seed.mjs
// Output  : supabase/migrations/<ts>_seed_contoh.sql
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { contohPackages, submateriSlug } from "../src/lib/skd/index";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(root, "supabase", "migrations", "20261221000001_seed_contoh.sql");
const SOURCE = "original-qrio";

const q = (s) => (s === null || s === undefined ? "null" : `'${String(s).replace(/'/g, "''")}'`);
const json = (v) => (v === null || v === undefined ? "null" : `$json$${JSON.stringify(v)}$json$::jsonb`);

const lines = [
  "-- Seed paket & soal CONTOH (di-generate dari src/lib/skd - JANGAN diedit manual).",
  "-- Regenerasi: node --import ./scripts/test-setup.mjs scripts/export-bank-seed.mjs",
  `-- Sumber: ${SOURCE} (soal orisinal Qrio, berlabel contoh, verified=false).`,
  "",
  "insert into public.packages (id, title, description, is_sample) values",
];

const pkgValues = contohPackages.map(
  (p) => `  (${q(p.id)}, ${q(p.title)}, ${q(p.description)}, ${p.isSample ? "true" : "false"})`
);
lines.push(pkgValues.join(",\n"));
lines.push(`on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  is_sample = excluded.is_sample;`);
lines.push("");

lines.push("insert into public.questions");
lines.push("  (id, package_id, category, submateri, material_slug, text, options, correct_option_id, explanation, source, verified, order_index)");
lines.push("values");

const rows = [];
let total = 0;
for (const pkg of contohPackages) {
  pkg.questions.forEach((question, index) => {
    total += 1;
    rows.push(
      [
        `  (${q(question.id)}`,
        q(pkg.id),
        q(question.category),
        q(question.submateri),
        q(submateriSlug(question.submateri)),
        q(question.text),
        json(question.options),
        q(question.correctOptionId ?? null),
        json(question.explanation ?? null),
        q(SOURCE),
        "false",
        String(index),
      ]
        .join(", ") + ")"
    );
  });
}
lines.push(rows.join(",\n"));
lines.push(`on conflict (id) do update set
  package_id = excluded.package_id,
  category = excluded.category,
  submateri = excluded.submateri,
  material_slug = excluded.material_slug,
  text = excluded.text,
  options = excluded.options,
  correct_option_id = excluded.correct_option_id,
  explanation = excluded.explanation,
  source = excluded.source,
  verified = excluded.verified,
  order_index = excluded.order_index;`);
lines.push("");

fs.writeFileSync(OUT, lines.join("\n"), "utf8");
console.log(`OK: ${contohPackages.length} paket, ${total} soal -> ${path.relative(root, OUT)}`);
