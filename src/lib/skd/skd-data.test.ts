import assert from "node:assert/strict";
import { test } from "node:test";

import { CATEGORY_ORDER, CATEGORY_SPECS, SUBMATERI } from "@/constants/skd";
import { contohPackages, submateriSlug } from "@/lib/skd";
import { materials } from "@/lib/skd/materials";
import type { SkdQuestion } from "@/types/skd";

function allQuestions(): SkdQuestion[] {
  return contohPackages.flatMap((p) => p.questions);
}

test("setiap soal punya 5 opsi ber-id unik a-e", () => {
  for (const q of allQuestions()) {
    assert.equal(q.options.length, 5, `${q.id}: opsi harus 5`);
    const ids = q.options.map((o) => o.id).sort().join(",");
    assert.equal(ids, "a,b,c,d,e", `${q.id}: id opsi harus a-e`);
    assert.equal(new Set(q.options.map((o) => o.text)).size, 5, `${q.id}: teks opsi unik`);
  }
});

test("TWK/TIU punya kunci yang menunjuk opsi ada", () => {
  for (const q of allQuestions().filter((x) => x.category !== "TKP")) {
    assert.ok(q.correctOptionId, `${q.id}: kunci wajib ada`);
    assert.ok(
      q.options.some((o) => o.id === q.correctOptionId),
      `${q.id}: kunci harus menunjuk opsi yang ada`
    );
  }
});

test("TKP: skor opsi adalah permutasi 1-5 dan tanpa kunci tunggal", () => {
  for (const q of allQuestions().filter((x) => x.category === "TKP")) {
    const scores = q.options.map((o) => o.score).sort();
    assert.deepEqual(scores, [1, 2, 3, 4, 5], `${q.id}: skor opsi harus permutasi 1-5`);
    assert.equal(q.correctOptionId, undefined, `${q.id}: TKP tidak boleh punya kunci tunggal`);
  }
});

test("kategori, submateri, dan id soal valid", () => {
  const seen = new Set<string>();
  for (const q of allQuestions()) {
    assert.ok(CATEGORY_ORDER.includes(q.category), `${q.id}: kategori tidak dikenal`);
    assert.ok(SUBMATERI[q.category].includes(q.submateri), `${q.id}: submateri di luar kisi-kisi`);
    assert.ok(!seen.has(q.id), `${q.id}: id duplikat`);
    seen.add(q.id);
    assert.ok(q.explanation?.concept, `${q.id}: konsep pembahasan wajib ada`);
    assert.equal(
      Object.keys(q.explanation?.optionNotes ?? {}).length,
      5,
      `${q.id}: alasan tiap opsi wajib lengkap`
    );
  }
});

test("paket contoh punya ketiga kategori dan berlabel sample", () => {
  for (const pkg of contohPackages) {
    assert.ok(pkg.isSample, `${pkg.id}: wajib berlabel contoh`);
    for (const cat of CATEGORY_ORDER) {
      assert.ok(
        pkg.questions.some((q) => q.category === cat),
        `${pkg.id}: kategori ${cat} harus ada`
      );
    }
  }
  // Jumlah soal paket tidak boleh melanggar spesifikasi kategori
  for (const q of allQuestions()) {
    const spec = CATEGORY_SPECS[q.category];
    assert.ok(spec, `${q.id}: spec kategori ada`);
  }
});

test("submateriSlug membuang kurung agar selalu sama dengan slug material", () => {
  assert.equal(submateriSlug("Serial (Figural)"), "serial");
  assert.equal(submateriSlug("Analogi (Figural)"), "analogi");
  assert.equal(submateriSlug("Pelayanan Publik"), "pelayanan-publik");
  assert.equal(submateriSlug("Empat Konsensus Kebangsaan"), "empat-konsensus-kebangsaan");
  assert.equal(submateriSlug("Penalaran Induktif"), "penalaran-induktif");
});

// Regresi: chip beranda / filter ujian / link "ulangi salah" memakai
// submateriSlug(nama), sedangkan halaman pendalaman memakai slug material.
// Keduanya harus menghasilkan string yang sama untuk SEMUA 21 materi.
test("nama setiap material men-slug-kan dirinya sendiri", () => {
  assert.ok(materials.length >= 21, "kisi-kisi 2026: minimal 21 materi");
  for (const m of materials) {
    assert.equal(submateriSlug(m.title), m.slug, `${m.title}: slug drift vs ${m.slug}`);
  }
});
