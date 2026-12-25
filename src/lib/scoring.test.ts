import assert from "node:assert/strict";
import { test } from "node:test";

import { CATEGORY_SPECS } from "@/constants/skd";
import { filterResults, scoreExam, scoreQuestion } from "@/lib/scoring";
import type { AnswerMap, SkdQuestion } from "@/types/skd";

function binaryQuestion(id: string, category: "TWK" | "TIU" = "TWK"): SkdQuestion {
  return {
    id,
    category,
    submateri: "Nasionalisme",
    text: `Soal ${id}`,
    options: [
      { id: "a", text: "A" },
      { id: "b", text: "B" },
      { id: "c", text: "C" },
    ],
    correctOptionId: "b",
  };
}

function tkpQuestion(id: string): SkdQuestion {
  return {
    id,
    category: "TKP",
    submateri: "Pelayanan Publik",
    text: `Soal ${id}`,
    options: [
      { id: "a", text: "A", score: 3 },
      { id: "b", text: "B", score: 5 },
      { id: "c", text: "C", score: 1 },
    ],
  };
}

test("TWK/TIU: benar 5, salah 0, kosong 0", () => {
  const q = binaryQuestion("t1");
  assert.equal(scoreQuestion(q, "b").score, 5);
  assert.equal(scoreQuestion(q, "b").verdict, "correct");
  assert.equal(scoreQuestion(q, "a").score, 0);
  assert.equal(scoreQuestion(q, "a").verdict, "incorrect");
  assert.equal(scoreQuestion(q, null).score, 0);
  assert.equal(scoreQuestion(q, null).verdict, "unanswered");
});

test("TIU memakai aturan bobot yang sama dengan TWK", () => {
  const q = binaryQuestion("i1", "TIU");
  assert.equal(scoreQuestion(q, "b").score, 5);
  assert.equal(scoreQuestion(q, "c").score, 0);
});

test("TKP: skor opsi terpilih 1-5, kosong 0", () => {
  const q = tkpQuestion("k1");
  assert.equal(scoreQuestion(q, "b").score, 5);
  assert.equal(scoreQuestion(q, "b").verdict, "correct"); // optimal (5)
  assert.equal(scoreQuestion(q, "a").score, 3);
  assert.equal(scoreQuestion(q, "a").verdict, "incorrect"); // kurang optimal (1-4), untuk filter pembahasan
  assert.equal(scoreQuestion(q, "c").score, 1);
  assert.equal(scoreQuestion(q, null).score, 0);
  assert.equal(scoreQuestion(q, null).verdict, "unanswered");
});

test("Ambang batas: tepat di 65/80/166 dinyatakan lulus", () => {
  const questions: SkdQuestion[] = [
    ...Array.from({ length: 13 }, (_, i) => binaryQuestion(`twk-${i}`, "TWK")), // 13x5=65
    ...Array.from({ length: 16 }, (_, i) => binaryQuestion(`tiu-${i}`, "TIU")), // 16x5=80
    ...Array.from({ length: 33 }, (_, i) => ({ ...tkpQuestion(`tkp-${i}`), id: `tkp-${i}` })), // 33x5=165
    tkpQuestion("tkp-33"), // +1
  ];
  const answers: AnswerMap = {};
  for (const q of questions) answers[q.id] = q.category === "TKP" ? "b" : "b";
  answers["tkp-33"] = "c"; // skor 1

  const result = scoreExam(questions, answers);
  const by = Object.fromEntries(result.categories.map((c) => [c.category, c]));
  assert.equal(by.TWK.score, 65);
  assert.equal(by.TIU.score, 80);
  assert.equal(by.TKP.score, 166);
  assert.ok(result.passed);
});

test("Lulus hanya bila ketiga kategori lolos ambang batas", () => {
  const questions: SkdQuestion[] = [
    ...Array.from({ length: 30 }, (_, i) => binaryQuestion(`twk-${i}`, "TWK")), // 150
    ...Array.from({ length: 35 }, (_, i) => binaryQuestion(`tiu-${i}`, "TIU")), // 175
    ...Array.from({ length: 45 }, (_, i) => tkpQuestion(`tkp-${i}`)),
  ];
  const allCorrect: AnswerMap = {};
  for (const q of questions) allCorrect[q.id] = "b";

  // Semua benar: total 550, lulus
  const perfect = scoreExam(questions, allCorrect);
  assert.equal(perfect.totalScore, 550);
  assert.equal(perfect.passed, true);

  // TIU 75 (15 benar, 20 salah) -> gagal walau TWK/TKP sempurna
  const answers: AnswerMap = { ...allCorrect };
  for (let i = 15; i < 35; i++) answers[`tiu-${i}`] = "a";
  const result = scoreExam(questions, answers);
  const tiu = result.categories.find((c) => c.category === "TIU")!;
  assert.equal(tiu.score, 75);
  assert.equal(tiu.passed, false);
  assert.equal(result.passed, false);
});

test("Semua jawaban kosong: skor 0 dan tidak lulus", () => {
  const questions = [binaryQuestion("t1"), binaryQuestion("t2", "TIU"), tkpQuestion("k1")];
  const result = scoreExam(questions, {});
  assert.equal(result.totalScore, 0);
  assert.equal(result.passed, false);
  for (const c of result.categories) {
    assert.equal(c.score, 0);
    assert.equal(c.passed, false);
  }
});

test("Skor kategori maksimal mengikuti spesifikasi (150/175/225)", () => {
  const questions: SkdQuestion[] = [
    ...Array.from({ length: 30 }, (_, i) => binaryQuestion(`twk-${i}`, "TWK")),
    ...Array.from({ length: 35 }, (_, i) => binaryQuestion(`tiu-${i}`, "TIU")),
    ...Array.from({ length: 45 }, (_, i) => tkpQuestion(`tkp-${i}`)),
  ];
  const answers: AnswerMap = {};
  for (const q of questions) answers[q.id] = "b";
  const result = scoreExam(questions, answers);
  for (const c of result.categories) assert.equal(c.score, c.maxScore);
  assert.equal(CATEGORY_SPECS.TWK.maxScore, 150);
  assert.equal(CATEGORY_SPECS.TIU.maxScore, 175);
  assert.equal(CATEGORY_SPECS.TKP.maxScore, 225);
});

test("filterResults: semua / salah / kosong", () => {
  const questions = [binaryQuestion("t1"), binaryQuestion("t2"), tkpQuestion("k1")];
  const answers: AnswerMap = { t1: "b", t2: "a", k1: null };
  const { questions: results } = scoreExam(questions, answers);
  assert.equal(filterResults(results, "all").length, 3);
  assert.equal(filterResults(results, "incorrect").length, 1);
  assert.equal(filterResults(results, "unanswered").length, 1);
});
