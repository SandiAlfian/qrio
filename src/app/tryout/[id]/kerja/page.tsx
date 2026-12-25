"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";

import { ExamTimer } from "@/components/features/exam/ExamTimer";
import { FlagButton } from "@/components/features/exam/FlagButton";
import { OptionList } from "@/components/features/exam/OptionList";
import { QuestionCard } from "@/components/features/exam/QuestionCard";
import { QuestionMap } from "@/components/features/exam/QuestionMap";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { AppShell } from "@/components/layout/AppShell";
import { CATEGORY_ORDER } from "@/constants/skd";
import { useExamSession } from "@/hooks/useExamSession";
import { useI18n } from "@/lib/i18n";
import { filterQuestions } from "@/lib/skd";
import { scoreExam } from "@/lib/scoring";
import {
  addAttempt,
  clearActiveAttempt,
  getAttempt,
  loadActiveAttempt,
  type ActiveAttempt,
  type AttemptRecord,
} from "@/lib/exam/storage";
import { fetchExamQuestions, fetchExamQuestionsFull, fetchPackage, type PackageRow } from "@/lib/supabase/api";
import type { Category, SkdQuestion } from "@/types/skd";

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "notfound" }
  | { status: "done"; attemptId: string }
  | {
      status: "ready";
      pkg: PackageRow;
      attempt: ActiveAttempt;
      questions: SkdQuestion[];
    };

function KerjaContent() {
  const { t } = useI18n();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const packageId = params.id;
  const attemptId = search.get("attempt");

  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  // Tanpa attempt di URL -> kembali ke pra-ujian (mulai/resume di sana).
  useEffect(() => {
    if (!attemptId) router.replace(`/tryout/${packageId}`);
  }, [attemptId, packageId, router]);

  useEffect(() => {
    if (!attemptId) return;
    let mounted = true;
    setState({ status: "loading" });
    (async () => {
      try {
        // sudah pernah dikirim? -> halaman selesai
        const record = getAttempt(attemptId);
        if (record) {
          if (mounted) setState({ status: "done", attemptId: record.id });
          return;
        }
        const active = loadActiveAttempt();
        if (!active || active.id !== attemptId || active.packageId !== packageId) {
          if (mounted) setState({ status: "notfound" });
          return;
        }
        const pkg = await fetchPackage(packageId);
        const all = await fetchExamQuestions(packageId);
        if (!mounted) return;
        if (!pkg) {
          setState({ status: "notfound" });
          return;
        }
        const questions = filterQuestions(all, active.filter?.kategori, active.filter?.submateri);
        if (questions.length === 0) {
          setState({ status: "notfound" });
          return;
        }
        setState({ status: "ready", pkg, attempt: active, questions });
      } catch {
        if (mounted) setState({ status: "error" });
      }
    })();
    return () => {
      mounted = false;
    };
  }, [attemptId, packageId, reloadKey]);

  if (state.status === "loading") {
    return (
      <p className="py-16 text-center font-bold" role="status">
        {t.common.loading}
      </p>
    );
  }

  if (state.status === "error") {
    return (
      <Alert variant="error">
        {t.common.error}{" "}
        <button className="underline" onClick={() => setReloadKey((k) => k + 1)}>
          {t.common.retry}
        </button>
      </Alert>
    );
  }

  if (state.status === "notfound") {
    return (
      <div className="nb-card mx-auto max-w-lg p-8 text-center">
        <h1 className="mb-2 font-display text-2xl font-bold">{t.kerja.sesiTidakAda}</h1>
        <Link href={`/tryout/${packageId}`}>
          <Button>{t.hasil.keBeranda}</Button>
        </Link>
      </div>
    );
  }

  if (state.status === "done") {
    return (
      <div className="nb-card mx-auto max-w-lg p-8 text-center">
        <h1 className="mb-2 font-display text-2xl font-bold">{t.kerja.sudahSelesai}</h1>
        <div className="mt-4 flex justify-center gap-3">
          <Link href={`/hasil/${state.attemptId}`}>
            <Button>{t.hasil.lihatPembahasan}</Button>
          </Link>
          <Link href={`/tryout/${packageId}`}>
            <Button variant="white">{t.hasil.keBeranda}</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <ExamContent packageId={packageId} pkg={state.pkg} attempt={state.attempt} questions={state.questions} />
  );
}

function ExamContent({
  packageId,
  pkg,
  attempt,
  questions,
}: {
  packageId: string;
  pkg: PackageRow;
  attempt: ActiveAttempt;
  questions: SkdQuestion[];
}) {
  const { t } = useI18n();
  const router = useRouter();
  const session = useExamSession({ attempt, questions });

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const submittingRef = useRef(false);

  // Kirim: ambil soal ber-kunci (view penuh) -> scoreExam klien -> simpan
  // attempt ke localStorage -> buang sesi aktif -> pindah ke /hasil.
  const doSubmit = useCallback(async () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError(false);
    try {
      const full = await fetchExamQuestionsFull(packageId);
      const answers = session.getAnswers();
      const flags = session.getFlags();
      const filtered = filterQuestions(full, attempt.filter?.kategori, attempt.filter?.submateri);
      const result = scoreExam(filtered, answers);
      const submittedAt = Date.now();
      const elapsedMs = Math.min(
        Math.max(0, submittedAt - attempt.startedAt),
        pkg.duration_seconds * 1000
      );
      const record: AttemptRecord = {
        id: attempt.id,
        packageId,
        filter: attempt.filter,
        answers,
        flags,
        startedAt: attempt.startedAt,
        submittedAt,
        durationSeconds: pkg.duration_seconds,
        elapsedSeconds: Math.round(elapsedMs / 1000),
        result,
      };
      session.markSubmitted();
      addAttempt(record);
      clearActiveAttempt(attempt.id);
      router.push(`/hasil/${record.id}`);
    } catch {
      setSubmitError(true);
      setSubmitting(false);
      submittingRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [packageId, attempt, pkg, router]);

  // Kirim otomatis saat waktu habis.
  useEffect(() => {
    if (session.ready && session.remainingSeconds <= 0) void doSubmit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.ready, session.remainingSeconds]);

  const saveAndExit = () => {
    session.save();
    router.push(`/tryout/${packageId}`);
  };

  const question = questions[session.currentIndex];
  const answeredCount = questions.filter((q) => session.answers[q.id] != null).length;
  const cells = questions.map((q, i) => ({
    id: q.id,
    number: i + 1,
    state: session.flags[q.id]
      ? ("flagged" as const)
      : session.answers[q.id]
        ? ("answered" as const)
        : ("unanswered" as const),
  }));
  const categoriesPresent = CATEGORY_ORDER.filter((c) => questions.some((q) => q.category === c));

  const jumpCategory = (c: Category) => {
    const idx = questions.findIndex((q) => q.category === c);
    if (idx >= 0) session.jump(questions[idx].id);
  };

  return (
    <div className="space-y-4">
      <header className="nb-card flex flex-wrap items-center gap-3 p-3 sm:p-4">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wide opacity-70">{t.kerja.judul}</p>
          <p className="truncate font-display text-lg font-bold">{pkg.title}</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden rounded-lg border-2 border-nb-ink bg-white px-3 py-1 text-sm font-bold sm:inline-block">
            {t.kerja.terjawabLabel}: {answeredCount}/{questions.length}
          </span>
          <ExamTimer remainingSeconds={session.remainingSeconds} />
        </div>
      </header>

      {session.saveError && <Alert variant="error">{t.kerja.gagalSimpan}</Alert>}
      {submitError && <Alert variant="error">{t.kerja.gagalKirim}</Alert>}

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label={t.bahas.labelKategori}>
            {categoriesPresent.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => jumpCategory(c)}
                aria-pressed={question.category === c}
                className={`rounded-lg border-2 border-nb-ink px-3 py-1.5 text-sm font-bold ${
                  question.category === c ? "bg-nb-purple" : "bg-white"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <QuestionCard question={question} number={session.currentIndex + 1} total={questions.length} />

          <OptionList
            question={question}
            selectedOptionId={session.answers[question.id] ?? null}
            onSelect={session.select}
          />

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="white"
              disabled={session.currentIndex === 0}
              onClick={() => session.move(-1)}
            >
              ← {t.kerja.sebelumnya}
            </Button>
            <FlagButton flagged={Boolean(session.flags[question.id])} onToggle={session.toggleFlag} />
            <Button
              variant="white"
              disabled={session.currentIndex === questions.length - 1}
              onClick={() => session.move(1)}
            >
              {t.kerja.berikutnya} →
            </Button>
            <div className="ml-auto flex gap-2">
              <Button variant="secondary" onClick={saveAndExit}>
                {t.kerja.simpanKeluar}
              </Button>
              <Button variant="primary" disabled={submitting} onClick={() => setConfirmOpen(true)}>
                {t.kerja.kirim}
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <QuestionMap cells={cells} currentId={question.id} onJump={session.jump} />
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        danger
        title={t.kerja.konfirmasiJudul}
        description={t.kerja.konfirmasiDesk}
        confirmLabel={t.kerja.kirim}
        cancelLabel={t.common.cancel}
        onConfirm={() => {
          setConfirmOpen(false);
          void doSubmit();
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}

function KerjaFallback() {
  const { t } = useI18n();
  return <p className="py-16 text-center font-bold">{t.common.loading}</p>;
}

export default function KerjaPage() {
  return (
    <AppShell>
      <Suspense fallback={<KerjaFallback />}>
        <KerjaContent />
      </Suspense>
    </AppShell>
  );
}
