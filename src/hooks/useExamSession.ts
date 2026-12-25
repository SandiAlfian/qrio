"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { saveActiveAttempt, type ActiveAttempt } from "@/lib/exam/storage";
import type { AnswerMap, SkdQuestion } from "@/types/skd";

// Sesi ujian MODE INTERNAL (localStorage):
//   * Jawaban/ragu/posisi -> langsung ditulis ke localStorage (autosave).
//   * Timer -> sisa waktu = expiresAt (epoch ms, jam lokal) - sekarang.
//     Karena disimpan di localStorage, reload/TAB pindah TIDAK mereset timer.
//   * Kirim -> diorkestrasi halaman kerja: ambil soal ber-kunci (pasca-submit)
//     -> scoreExam -> simpan AttemptRecord -> pindah ke /hasil.
type Params = {
  attempt: ActiveAttempt;
  /** Soal paket SUDAH difilter sesuai filter attempt (view tanpa kunci). */
  questions: SkdQuestion[];
};

export type ExamSessionApi = {
  ready: boolean;
  currentId: string;
  currentIndex: number;
  answers: AnswerMap;
  flags: Record<string, boolean>;
  remainingSeconds: number;
  /** true setelah ujian ditandai terkirim (autosave & auto-submit berhenti). */
  submitted: boolean;
  /** true bila tulis ke localStorage terakhir gagal (kuota penuh / mode privat). */
  saveError: boolean;
  select: (optionId: string) => void;
  toggleFlag: () => void;
  jump: (id: string) => void;
  move: (delta: number) => void;
  /** Nilai jawaban/ragu TERKINI (bukan snapshot render) — untuk proses kirim. */
  getAnswers: () => AnswerMap;
  getFlags: () => Record<string, boolean>;
  /** Paksa simpan jawaban/posisi terakhir ke localStorage. */
  save: () => void;
  /** Tandai ujian sudah dikirim (hentikan autosave; cegah kirim dobel). */
  markSubmitted: () => void;
};

export function useExamSession({ attempt, questions }: Params): ExamSessionApi {
  const [currentId, setCurrentId] = useState(() => attempt.currentId || questions[0]?.id || "");
  const [answers, setAnswers] = useState<AnswerMap>(() => attempt.answers ?? {});
  const [flags, setFlags] = useState<Record<string, boolean>>(() => attempt.flags ?? {});
  const [submitted, setSubmitted] = useState(false);
  const [saveError, setSaveError] = useState(false);

  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    Math.max(0, Math.round((attempt.expiresAt - Date.now()) / 1000))
  );

  // nilai terbaru untuk pembaca di luar render (proses kirim)
  const answersRef = useRef(answers);
  const flagsRef = useRef(flags);
  const currentIdRef = useRef(currentId);
  answersRef.current = answers;
  flagsRef.current = flags;
  currentIdRef.current = currentId;

  const submittedRef = useRef(false);

  // jam berjalan dari batas waktu tersimpan (bukan jam server)
  useEffect(() => {
    const tick = () => setRemainingSeconds(Math.max(0, Math.round((attempt.expiresAt - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [attempt.expiresAt]);

  const persist = useCallback(() => {
    if (submittedRef.current) return;
    const ok = saveActiveAttempt({
      ...attempt,
      answers: answersRef.current,
      flags: flagsRef.current,
      currentId: currentIdRef.current,
    });
    setSaveError(!ok);
  }, [attempt]);

  // autosave: setiap perubahan jawaban/ragu/posisi langsung tertulis
  useEffect(() => {
    persist();
  }, [answers, flags, currentId, persist]);

  // cadangan terakhir saat tab ditutup / pindah halaman (best effort)
  useEffect(() => {
    return () => {
      persist();
    };
  }, [persist]);

  const select = useCallback(
    (optionId: string) => {
      if (submittedRef.current) return;
      setAnswers((prev) => ({ ...prev, [currentId]: optionId }));
    },
    [currentId]
  );

  const toggleFlag = useCallback(() => {
    if (submittedRef.current) return;
    setFlags((prev) => ({ ...prev, [currentId]: !prev[currentId] }));
  }, [currentId]);

  const jump = useCallback((id: string) => {
    if (submittedRef.current) return;
    setCurrentId(id);
  }, []);

  const move = useCallback(
    (delta: number) => {
      if (submittedRef.current) return;
      setCurrentId((prev) => {
        const idx = questions.findIndex((q) => q.id === prev);
        const base = idx === -1 ? 0 : idx;
        const next = Math.min(questions.length - 1, Math.max(0, base + delta));
        return questions[next]?.id ?? prev;
      });
    },
    [questions]
  );

  const getAnswers = useCallback(() => answersRef.current, []);
  const getFlags = useCallback(() => flagsRef.current, []);

  const save = useCallback(() => {
    persist();
  }, [persist]);

  const markSubmitted = useCallback(() => {
    submittedRef.current = true;
    setSubmitted(true);
  }, []);

  const currentIndex = Math.max(
    0,
    questions.findIndex((q) => q.id === currentId)
  );

  return {
    ready: questions.length > 0 && currentId !== "",
    currentId,
    currentIndex,
    answers,
    flags,
    remainingSeconds,
    submitted,
    saveError,
    select,
    toggleFlag,
    jump,
    move,
    getAnswers,
    getFlags,
    save,
    markSubmitted,
  };
}
