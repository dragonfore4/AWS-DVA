"use client";

import { useEffect, useState } from "react";
import { Check, X, RotateCcw } from "lucide-react";
import type { QuizQuestion } from "@/content/types";
import { rich } from "@/lib/richtext";

const LETTERS = ["A", "B", "C", "D", "E"];

type Mode = "basic" | "mid" | "exam";
const MODE_KEY = "quiz-mode";

const MODES: { key: Mode; label: string; hint: string }[] = [
  { key: "basic", label: "พื้นฐาน", hint: "ทบทวนความเข้าใจทีละ concept" },
  { key: "mid", label: "ระดับกลาง", hint: "scenario สั้น ๆ · ตัวเลือกหลอกพอประมาณ" },
  { key: "exam", label: "แนวข้อสอบจริง", hint: "scenario ยาว · ตัวเลือกหลอกใกล้เคียง · ยากที่สุด" },
];

export function Quiz({
  questions: basicQuestions,
  midQuestions,
  examQuestions,
}: {
  questions: QuizQuestion[];
  midQuestions?: QuizQuestion[];
  examQuestions?: QuizQuestion[];
}) {
  const sets: Record<Mode, QuizQuestion[]> = {
    basic: basicQuestions,
    mid: midQuestions ?? [],
    exam: examQuestions ?? [],
  };
  const availableModes = MODES.filter((m) => sets[m.key].length > 0);
  const hasExam = availableModes.length > 1;
  const [mode, setMode] = useState<Mode>("basic");
  // Answers are kept per mode, so switching does not lose progress.
  const [pickedByMode, setPickedByMode] = useState<Record<Mode, Record<number, number>>>({
    basic: {},
    mid: {},
    exam: {},
  });

  // Restore the reader's last choice (a per-viewer convenience only).
  useEffect(() => {
    if (!hasExam) return;
    try {
      const saved = localStorage.getItem(MODE_KEY);
      if (saved === "exam" || saved === "mid" || saved === "basic") setMode(saved);
    } catch {
      /* storage unavailable — keep the default */
    }
  }, [hasExam]);

  function chooseMode(next: Mode) {
    setMode(next);
    try {
      localStorage.setItem(MODE_KEY, next);
    } catch {
      /* ignore */
    }
  }

  const activeMode: Mode = availableModes.some((m) => m.key === mode) ? mode : "basic";
  const questions = sets[activeMode];
  const picked = pickedByMode[activeMode];
  const setPicked = (fn: (p: Record<number, number>) => Record<number, number>) =>
    setPickedByMode((all) => ({ ...all, [activeMode]: fn(all[activeMode]) }));

  const answered = Object.keys(picked).length;
  const score = Object.entries(picked).filter(
    ([qi, oi]) => questions[Number(qi)].answerIndex === oi,
  ).length;

  function reset() {
    setPicked(() => ({}));
  }

  return (
    <div>
      {hasExam && (
        <div
          role="tablist"
          aria-label="เลือกชุดคำถาม"
          className="mb-5 inline-flex rounded-lg border border-[var(--rule)] bg-[var(--bg-soft)] p-1"
        >
          {availableModes.map((m) => {
            const count = sets[m.key].length;
            const active = activeMode === m.key;
            return (
              <button
                key={m.key}
                role="tab"
                aria-selected={active}
                title={m.hint}
                onClick={() => chooseMode(m.key)}
                className={`rounded-md px-3.5 py-1.5 text-[0.85rem] transition-colors ${
                  active
                    ? "bg-[var(--bg-elev)] font-medium text-[var(--ink)] shadow-sm"
                    : "text-[var(--ink-faint)] hover:text-[var(--ink)]"
                }`}
              >
                {m.label} <span className="text-[var(--ink-faint)]">· {count}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[0.9rem] text-[var(--ink-faint)]">
          {questions.length} ข้อ ·{" "}
          {activeMode === "exam"
            ? "แนวข้อสอบจริง: อ่านเงื่อนไขในโจทย์ให้ครบก่อนเลือก"
            : activeMode === "mid"
              ? "ระดับกลาง: อ่านสถานการณ์แล้วเลือกวิธีที่เหมาะสมที่สุด"
              : "เลือกคำตอบเพื่อดูเฉลยและคำอธิบาย"}
        </p>
        <div className="flex items-center gap-3 text-[0.85rem]">
          <span className="text-[var(--ink-faint)]">
            ทำแล้ว <span className="font-medium text-[var(--ink)]">{answered}</span>/
            {questions.length}
          </span>
          <span className="rounded-full bg-[var(--bg-soft)] px-2.5 py-0.5 font-medium">
            คะแนน {score}
          </span>
          {answered > 0 && (
            <button
              onClick={reset}
              className="flex items-center gap-1 text-[var(--ink-faint)] transition-colors hover:text-[var(--ink-muted)]"
            >
              <RotateCcw size={13} /> รีเซ็ต
            </button>
          )}
        </div>
      </div>

      <ol className="space-y-6">
        {questions.map((q, qi) => {
          const chosen = picked[qi];
          const hasAnswered = chosen !== undefined;
          return (
            <li
              key={`${activeMode}-${qi}`}
              className="rounded-xl border border-[var(--rule)] bg-[var(--bg-elev)] p-5"
            >
              <p className="prose-rt mb-3.5 font-medium leading-7 text-[var(--ink)]">
                <span className="mr-2 text-[var(--ink-faint)]">{qi + 1}.</span>
                {rich(q.q)}
              </p>
              <div className="space-y-2">
                {q.options.map((opt, oi) => {
                  const isCorrect = oi === q.answerIndex;
                  const isChosen = oi === chosen;
                  let cls =
                    "border-[var(--rule)] hover:border-[var(--rule-strong)] hover:bg-[var(--bg-soft)]";
                  if (hasAnswered) {
                    if (isCorrect)
                      cls =
                        "border-[var(--tip-bd)] bg-[var(--tip-bg)] text-[var(--tip-fg)]";
                    else if (isChosen)
                      cls =
                        "border-[var(--warn-bd)] bg-[var(--warn-bg)] text-[var(--warn-fg)]";
                    else cls = "border-[var(--rule)] opacity-60";
                  }
                  return (
                    <button
                      key={oi}
                      disabled={hasAnswered}
                      onClick={() => setPicked((p) => ({ ...p, [qi]: oi }))}
                      className={`flex w-full items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-left text-[0.92rem] leading-6 transition-colors disabled:cursor-default ${cls}`}
                    >
                      <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-md border border-current/30 text-[0.72rem] font-medium">
                        {LETTERS[oi]}
                      </span>
                      <span className="prose-rt flex-1">{rich(opt)}</span>
                      {hasAnswered && isCorrect && (
                        <Check size={16} className="mt-0.5 flex-none" />
                      )}
                      {hasAnswered && isChosen && !isCorrect && (
                        <X size={16} className="mt-0.5 flex-none" />
                      )}
                    </button>
                  );
                })}
              </div>
              {hasAnswered && (
                <Explanation text={q.explanation} />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/**
 * Explanation box. Exam-style explanations separate "why the answer is right"
 * and "why each distractor is wrong" with " · "; those render as one bullet per
 * line. Text without the separator (the basic set) renders as a paragraph.
 */
function Explanation({ text }: { text: string }) {
  const parts = text
    .split(" · ")
    .map((p) => p.trim())
    .filter(Boolean);
  const box =
    "prose-rt mt-3.5 rounded-lg bg-[var(--bg-soft)] px-4 py-3 text-[0.88rem] leading-7 text-[var(--ink)]/85";
  const label = <span className="font-medium text-[var(--ink)]">เฉลย: </span>;

  if (parts.length < 2) {
    return (
      <div className={box}>
        {label}
        {rich(text)}
      </div>
    );
  }

  return (
    <div className={box}>
      {label}
      <ul className="mt-1.5 list-disc space-y-1.5 pl-5 marker:text-[var(--ink-faint)]">
        {parts.map((p, i) => (
          <li key={i}>{rich(p)}</li>
        ))}
      </ul>
    </div>
  );
}
