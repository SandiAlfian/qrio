import assert from "node:assert/strict";
import { test } from "node:test";

import { formatClock } from "@/lib/utils/format";

test("formatClock: jam penuh, menit, detik, dan nol", () => {
  assert.equal(formatClock(6000), "1:40:00"); // 100 menit penuh SKD
  assert.equal(formatClock(3599), "59:59");
  assert.equal(formatClock(599), "9:59");
  assert.equal(formatClock(59), "0:59");
  assert.equal(formatClock(0), "0:00");
});

test("formatClock: nilai negatif di-clamp ke nol (aman dari timer mundur)", () => {
  assert.equal(formatClock(-5), "0:00");
  assert.equal(formatClock(12.7), "0:12"); // pecahan detik dibuang
});
