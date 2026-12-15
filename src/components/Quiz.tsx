"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { analyticsAnswers, isSensitiveQuestion, OUTSIDE_US, questions, renderPrompt, type QuizAnswers } from "@/config/quiz";
import { track } from "@/lib/analytics";
import { fetchGeoSuggestion, type GeoSuggestion } from "@/lib/geo";
import { firstOpenStep, loadQuiz, resetQuiz, saveQuiz, type QuizState } from "@/lib/quiz-state";
import { ConfirmAnswerDialog } from "./ConfirmAnswerDialog";

const ADVANCE_DELAY_MS = 260;
const total = questions.length;

function parseStep(raw: string | null): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 && n <= total ? n : null;
}

export function Quiz() {
  const router = useRouter();
  const params = useSearchParams();
  const [state, setState] = useState<QuizState | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const pushedSteps = useRef(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const advanceTimer = useRef<number | undefined>(undefined);
  // Approximate-location suggestion for the state question (never stored).
  // undefined = still asking the Worker, null = no usable answer.
  const [geo, setGeo] = useState<GeoSuggestion | null | undefined>(undefined);
  const [geoDismissed, setGeoDismissed] = useState(false);
  const [stateChoice, setStateChoice] = useState<string | null>(null);
  // Answer waiting for "Are you sure?" confirmation; nothing is saved meanwhile.
  const [pending, setPending] = useState<string | null>(null);
  const needsState = state !== null && !state.answers.state;

  // Load the saved session once on mount (storage isn't available during prerender).
  useEffect(() => {
    const saved = loadQuiz();
    if (!saved.started) {
      saved.started = true;
      saveQuiz(saved);
      track("QuizStart");
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(saved);
    return () => window.clearTimeout(advanceTimer.current);
  }, []);

  // Ask the Worker once for a state suggestion while the state is unanswered.
  useEffect(() => {
    if (!needsState) return;
    let alive = true;
    fetchGeoSuggestion().then((g) => {
      if (alive) setGeo(g);
    });
    return () => {
      alive = false;
    };
  }, [needsState]);

  // Never let the URL skip past the first unanswered question.
  const requested = parseStep(params.get("q"));
  const maxStep = state ? firstOpenStep(state.answers) : 1;
  const step = state ? Math.min(requested ?? (state.completed ? 1 : maxStep), maxStep) : null;

  useEffect(() => {
    if (step === null) return;
    if (requested !== step) window.history.replaceState(null, "", `?q=${step}`);
  }, [step, requested]);

  useEffect(() => {
    if (step === null) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPicked(null);
    track("QuizStepViewed", { step, question_id: questions[step - 1].id });
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  useEffect(() => {
    const onPop = () => {
      if (pushedSteps.current > 0) pushedSteps.current -= 1;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const choose = useCallback(
    (answerId: string, confirmed = false) => {
      if (!state || step === null || picked) return;
      const question = questions[step - 1];
      if (!confirmed && question.answers.find((a) => a.id === answerId)?.eligibilityCheck) {
        setPending(answerId);
        return;
      }
      const answers: QuizAnswers = { ...state.answers, [question.id]: answerId };
      const isLast = step === total;
      const next: QuizState = { ...state, answers, completed: isLast || state.completed };
      setPicked(answerId);
      setState(next);
      saveQuiz(next);
      // Answers that could reveal an eligibility issue never reach analytics / ad pixels.
      track("QuizAnswered", {
        step,
        question_id: question.id,
        ...(isSensitiveQuestion(question.id) ? {} : { answer_id: answerId }),
      });

      advanceTimer.current = window.setTimeout(() => {
        if (isLast) {
          track("QuizCompleted", { ...analyticsAnswers(answers) });
          router.push("/results/");
        } else {
          pushedSteps.current += 1;
          window.history.pushState(null, "", `?q=${step + 1}`);
        }
      }, ADVANCE_DELAY_MS);
    },
    [state, step, picked, router],
  );

  const goBack = () => {
    if (step === null || step <= 1) return;
    if (pushedSteps.current > 0) window.history.back();
    else window.history.replaceState(null, "", `?q=${step - 1}`);
  };

  const restart = () => {
    window.clearTimeout(advanceTimer.current);
    resetQuiz();
    const fresh: QuizState = { answers: {}, started: true, completed: false };
    saveQuiz(fresh);
    setState(fresh);
    track("QuizStart", { restart: true });
    window.history.replaceState(null, "", "?q=1");
  };

  // Number keys pick answers: a small speed-up for keyboard users.
  useEffect(() => {
    if (step === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || pending) return;
      // The state picker has its own controls; number keys would pick "Alabama".
      if (questions[step - 1].layout === "state") return;
      const n = Number(e.key);
      const answer = questions[step - 1].answers[n - 1];
      if (answer) choose(answer.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, choose, pending]);

  // A pending confirmation belongs to the question it was asked on.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPending(null);
  }, [step]);

  if (!state || step === null) return <QuizSkeleton />;

  const question = questions[step - 1];
  const selected = picked ?? state.answers[question.id];
  const progress = ((step - 1) / total) * 100;
  const isGrid = question.layout === "grid";
  const isStateStep = question.layout === "state";
  const geoLoading = isStateStep && !state.answers.state && geo === undefined;
  const confirmGeo = isStateStep && geo && !geoDismissed && !state.answers.state ? geo : null;
  const heading = confirmGeo ? `Do you live in ${confirmGeo.stateName}?` : renderPrompt(question.prompt);
  const helper = confirmGeo
    ? "We pre-selected this from your approximate location. Please confirm it or choose your state."
    : question.helper;
  const storedState = state.answers.state && state.answers.state !== OUTSIDE_US ? state.answers.state : "";
  const stateValue = stateChoice ?? storedState;


  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="flex items-center justify-between text-sm font-semibold text-muted">
        <button
          type="button"
          onClick={goBack}
          disabled={step === 1}
          className="-ml-2 inline-flex items-center gap-1 rounded-lg px-2 py-1.5 transition hover:text-navy disabled:invisible"
        >
          <svg viewBox="0 0 20 20" aria-hidden="true" className="h-4 w-4">
            <path d="M16 10H5m4-4-4 4 4 4" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back
        </button>
        <span aria-live="polite">
          {step} of {total}
        </span>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-label="Quiz progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={step - 1}
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-500 ease-out"
          style={{ width: `${Math.max(progress, 4)}%` }}
        />
      </div>

      <div key={step} className="mt-8 animate-enter">
        {geoLoading ? (
          <div aria-busy="true" aria-label="Loading question">
            <div className="h-9 w-3/4 rounded-lg bg-line/70" />
            <div className="mt-3 h-5 w-1/2 rounded bg-line/50" />
            <div className="mt-6 h-16 rounded-xl bg-surface shadow-card" />
          </div>
        ) : (
          <>
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="text-balance text-2xl font-extrabold leading-tight tracking-tight text-navy outline-none sm:text-3xl"
            >
              {heading}
            </h1>
            {helper && <p className="mt-2 text-muted">{helper}</p>}

            {!isStateStep && (
              <ul className={`mt-6 grid gap-3 ${isGrid ? "grid-cols-2" : "grid-cols-1"}`} role="list">
                {question.answers.map((a) => (
                  <AnswerOption key={a.id} label={a.label} badge={a.badge} grid={isGrid} isSelected={selected === a.id} onClick={() => choose(a.id)} />
                ))}
              </ul>
            )}

            {confirmGeo && (
              <ul className="mt-6 grid grid-cols-1 gap-3" role="list">
                <AnswerOption
                  label={`Yes, I live in ${confirmGeo.stateName}`}
                  isSelected={selected === confirmGeo.stateCode}
                  onClick={() => choose(confirmGeo.stateCode)}
                />
                <AnswerOption label="No, choose a different state" isSelected={false} onClick={() => setGeoDismissed(true)} />
              </ul>
            )}

            {isStateStep && !confirmGeo && (
              <>
                <form
                  className="mt-6"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (stateValue) choose(stateValue);
                  }}
                >
                  <label htmlFor="state-select" className="sr-only">
                    Your state
                  </label>
                  <div className="relative">
                    <select
                      id="state-select"
                      value={stateValue}
                      onChange={(e) => setStateChoice(e.target.value)}
                      className="w-full appearance-none rounded-xl border-2 border-line bg-surface px-4 py-3.5 pr-11 text-[1.05rem] font-medium text-ink shadow-card transition hover:border-royal/40 focus:border-royal"
                    >
                      <option value="">Select your state…</option>
                      {question.answers
                        .filter((a) => a.id !== OUTSIDE_US)
                        .map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.label}
                          </option>
                        ))}
                    </select>
                    <svg
                      viewBox="0 0 20 20"
                      aria-hidden="true"
                      className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
                    >
                      <path d="m5 8 5 5 5-5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <button
                    type="submit"
                    disabled={!stateValue || Boolean(picked)}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3.5 font-bold text-white shadow-cta transition hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none sm:w-auto"
                  >
                    Continue
                    <svg viewBox="0 0 20 20" aria-hidden="true" className="h-5 w-5">
                      <path d="M4 10h11m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </form>
                <button
                  type="button"
                  aria-pressed={selected === OUTSIDE_US}
                  onClick={() => choose(OUTSIDE_US)}
                  className="mt-5 rounded-lg px-1 py-1 text-sm font-semibold text-royal underline-offset-2 hover:underline"
                >
                  I don&apos;t live in the U.S.
                </button>
              </>
            )}
          </>
        )}
      </div>

      {(step > 1 || Object.keys(state.answers).length > 0) && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={restart}
            className="rounded-lg px-2 py-1 text-sm text-muted underline-offset-2 hover:text-navy hover:underline"
          >
            Start over
          </button>
        </div>
      )}

      <ConfirmAnswerDialog
        open={pending !== null}
        onReview={() => setPending(null)}
        onConfirm={() => {
          const answerId = pending;
          setPending(null);
          if (answerId) choose(answerId, true);
        }}
      />
    </div>
  );
}

function AnswerOption({
  label,
  isSelected,
  onClick,
  grid = false,
  badge,
}: {
  label: string;
  isSelected: boolean;
  onClick: () => void;
  grid?: boolean;
  badge?: string;
}) {
  return (
    <li>
      <button
        type="button"
        aria-pressed={isSelected}
        onClick={onClick}
        className={[
          "group relative flex w-full items-center gap-3 rounded-xl border-2 bg-surface text-left shadow-card transition duration-150",
          "hover:-translate-y-0.5 hover:border-accent/60 hover:shadow-lift active:translate-y-0 active:scale-[0.99]",
          grid ? "min-h-24 flex-col justify-center px-3 py-4 text-center" : "min-h-16 px-4 py-3.5",
          isSelected ? "border-accent bg-accent-soft" : "border-transparent",
        ].join(" ")}
      >
        {grid ? (
          <>
            <span className="text-lg font-bold text-royal">{badge}</span>
            <span className="font-semibold text-navy">{label}</span>
          </>
        ) : (
          <>
            <span
              aria-hidden="true"
              className={[
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition",
                isSelected ? "border-accent bg-accent" : "border-line group-hover:border-accent/60",
              ].join(" ")}
            >
              {isSelected && (
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 text-white">
                  <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </span>
            <span className="text-[1.05rem] font-medium leading-snug text-ink">{label}</span>
          </>
        )}
      </button>
    </li>
  );
}

export function QuizSkeleton() {
  return (
    <div className="mx-auto w-full max-w-xl" aria-busy="true" aria-label="Loading quiz">
      <div className="h-6" />
      <div className="mt-2 h-2 rounded-full bg-line" />
      <div className="mt-8 h-9 w-4/5 rounded-lg bg-line/70" />
      <div className="mt-6 grid grid-cols-2 gap-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="min-h-24 rounded-xl bg-surface shadow-card" />
        ))}
      </div>
    </div>
  );
}
