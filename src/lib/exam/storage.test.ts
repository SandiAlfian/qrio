// Tes lapisan localStorage MODE INTERNAL (C3): persistensi sesi, anti-zombie
// (tab lain sudah mengirim), batas riwayat, favorit, dan kegagalan kuota.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

// --- Mock window.localStorage (diakses fungsi modul, bukan saat load) ------
const mem = new Map<string, string>();
let failWrites = false;

const localStorageMock = {
  getItem: (key: string): string | null => (mem.has(key) ? (mem.get(key) as string) : null),
  setItem: (key: string, value: string): void => {
    if (failWrites) throw new Error("QuotaExceededError");
    mem.set(key, value);
  },
  removeItem: (key: string): void => {
    mem.delete(key);
  },
};

(globalThis as unknown as { window: { localStorage: typeof localStorageMock } }).window = {
  localStorage: localStorageMock,
};

import type { ExamResult } from "@/lib/scoring";
import type { ActiveAttempt, AttemptRecord } from "./storage";
import {
  addAttempt,
  clearActiveAttempt,
  getAttempt,
  loadActiveAttempt,
  loadAttempts,
  loadFavorites,
  saveActiveAttempt,
  saveFavorites,
} from "./storage";

const ACTIVE_KEY = "qrio.v2.exam.active";
const ATTEMPTS_KEY = "qrio.v2.exam.attempts";
const FAVORITES_KEY = "qrio.v2.exam.favorites";

const RESULT: ExamResult = {
  categories: [
    {
      category: "TWK",
      score: 65,
      maxScore: 150,
      threshold: 65,
      passed: true,
      correct: 13,
      incorrect: 0,
      unanswered: 0,
      count: 13,
    },
  ],
  totalScore: 65,
  maxScore: 150,
  passed: false,
  questions: [],
};

function record(id: string, submittedAt = Date.now()): AttemptRecord {
  return {
    id,
    packageId: "paket-skd-01",
    filter: null,
    answers: { q1: "a" },
    flags: { q2: true },
    startedAt: submittedAt - 60_000,
    submittedAt,
    durationSeconds: 6000,
    elapsedSeconds: 60,
    result: RESULT,
  };
}

function activeAttempt(id: string): ActiveAttempt {
  const now = Date.now();
  return {
    id,
    packageId: "paket-skd-01",
    filter: { kategori: "TWK" },
    answers: { q1: "a", q3: "c" },
    flags: { q2: true },
    currentId: "q3",
    startedAt: now - 1000,
    expiresAt: now + 59_000,
  };
}

beforeEach(() => {
  mem.clear();
  failWrites = false;
});

test("sesi aktif bertahan 'reload': dipulihkan identik dengan expiresAt utuh", () => {
  const a = activeAttempt("sesi-1");
  assert.equal(saveActiveAttempt(a), true);

  // reload = baca ulang dari localStorage (state React baru, storage sama)
  const restored = loadActiveAttempt();
  assert.deepEqual(restored, a);
  assert.ok(restored);
  assert.ok(restored.expiresAt > Date.now(), "timer berjalan dari expiresAt, bukan reset");
});

test("sesi aktif rusak/korup -> null (tidak crash)", () => {
  mem.set(ACTIVE_KEY, "{oops");
  assert.equal(loadActiveAttempt(), null);

  mem.set(ACTIVE_KEY, JSON.stringify({ nonsense: true }));
  assert.equal(loadActiveAttempt(), null);
});

test("anti-zombie: sesi yang sudah jadi riwayat tidak dipulihkan / ditulis ulang", () => {
  const a = activeAttempt("sesi-1");
  saveActiveAttempt(a);

  // tab lain mengirim ujian -> masuk riwayat + sesi aktif dibuang
  addAttempt(record("sesi-1"));
  clearActiveAttempt("sesi-1");

  // tab lama masih menyimpan state lama dan mencoba autosave
  assert.equal(saveActiveAttempt(a), true, "penyimpanan dianggap sukses (bukan error)");
  assert.equal(mem.has(ACTIVE_KEY), false, "tidak ada zombie yang ditulis ulang");
  assert.equal(loadActiveAttempt(), null);
  assert.ok(getAttempt("sesi-1"), "riwayat tetap ada");
});

test("clearActiveAttempt hanya menghapus bila id cocok (anti tab lain menimpa)", () => {
  const a = activeAttempt("sesi-1");
  saveActiveAttempt(a);

  clearActiveAttempt("sesi-lain");
  assert.ok(loadActiveAttempt(), "id tidak cocok -> sesi tidak dihapus");

  clearActiveAttempt("sesi-1");
  assert.equal(loadActiveAttempt(), null);

  saveActiveAttempt(a);
  clearActiveAttempt(); // tanpa id -> hapus paksa
  assert.equal(loadActiveAttempt(), null);
});

test("riwayat: terbaru didahulukan, id sama ditimpa, dibatasi 50", () => {
  for (let i = 0; i < 55; i++) {
    addAttempt(record(`r-${i}`, 1_000_000 + i));
  }
  const all = loadAttempts();
  assert.equal(all.length, 50, "cap MAX_ATTEMPTS");
  assert.equal(all[0].id, "r-54", "terbaru di urutan pertama");
  assert.equal(all[49].id, "r-5", "terlama tersisa di ekor");

  addAttempt(record("r-54", 9_999_999));
  assert.equal(loadAttempts().length, 50, "id sama ditimpa, tidak menambah");
  assert.equal(loadAttempts()[0].submittedAt, 9_999_999);
  assert.equal(getAttempt("r-5")?.id, "r-5", "yang masih muat bisa diambil");
  assert.equal(getAttempt("r-3"), null, "yang kebuang cap tidak ada");
});

test("riwayat korup -> daftar kosong (tidak crash)", () => {
  mem.set(ATTEMPTS_KEY, "not-json");
  assert.deepEqual(loadAttempts(), []);
  mem.set(ATTEMPTS_KEY, JSON.stringify({ bukan: "array" }));
  assert.deepEqual(loadAttempts(), []);
});

test("favorit: deduplikasi dan toleran data rusak", () => {
  assert.equal(saveFavorites(["q1", "q1", "q2"]), true);
  assert.deepEqual(loadFavorites(), ["q1", "q2"]);

  mem.set(FAVORITES_KEY, "{bad");
  assert.deepEqual(loadFavorites(), []);
  mem.set(FAVORITES_KEY, JSON.stringify([1, "q1", null]));
  assert.deepEqual(loadFavorites(), ["q1"], "non-string dibuang");
});

test("kuota penuh / mode privat: saveActiveAttempt -> false (dilaporkan ke UI)", () => {
  failWrites = true;
  const a = activeAttempt("sesi-1");
  assert.equal(saveActiveAttempt(a), false, "kegagalan tulis harus terlihat");
  assert.equal(loadActiveAttempt(), null);

  failWrites = false;
  assert.equal(saveActiveAttempt(a), true, "pulih setelah bisa menulis");
  assert.equal(loadActiveAttempt()?.id, "sesi-1");
});
