"use client";

import { useEffect, useRef } from "react";

/**
 * Neutral "Are you sure?" check for answers that may affect permit
 * eligibility. It never suggests which answer to give: "Review" returns to the
 * question with the previous answer untouched, "Confirm" keeps the new one.
 * Uses the native <dialog> (focus trap, Esc, inert page) — no dependencies.
 */
export function ConfirmAnswerDialog({
  open,
  onReview,
  onConfirm,
}: {
  open: boolean;
  onReview: () => void;
  onConfirm: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const reviewRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      reviewRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-answer-title"
      aria-describedby="confirm-answer-text"
      // Esc behaves like the close button: back to the question.
      onCancel={(e) => {
        e.preventDefault();
        onReview();
      }}
      // A click on the backdrop (the dialog element itself) does the same.
      onClick={(e) => {
        if (e.target === e.currentTarget) onReview();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg overflow-hidden rounded-2xl border border-line bg-surface p-0 text-ink shadow-lift backdrop:bg-navy/60 backdrop:backdrop-blur-[2px] open:animate-enter"
    >
      <div aria-hidden="true" className="flex h-1 w-full">
        <span className="flex-[3] bg-accent" />
        <span className="flex-1 bg-white" />
        <span className="flex-[3] bg-royal" />
      </div>
      <div className="relative p-6 sm:p-7">
        <button
          type="button"
          onClick={onReview}
          aria-label="Close and return to the question"
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:bg-canvas hover:text-navy"
        >
          <svg viewBox="0 0 20 20" aria-hidden="true" className="h-5 w-5">
            <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>

        <div className="stripe-rule" aria-hidden="true" />
        <h2 id="confirm-answer-title" className="mt-4 pr-8 text-2xl font-extrabold tracking-tight text-navy">
          Are you sure?
        </h2>
        <p id="confirm-answer-text" className="mt-3 leading-relaxed text-muted">
          Your answer may affect your eligibility for a concealed carry permit. Eligibility requirements vary by
          state.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            ref={reviewRef}
            type="button"
            onClick={onReview}
            className="flex-1 rounded-xl bg-accent px-5 py-3 font-bold text-white shadow-cta transition hover:bg-accent-dark"
          >
            Review my answer
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 rounded-xl border-2 border-royal/30 bg-surface px-5 py-3 font-bold text-royal transition hover:border-royal hover:bg-royal-soft"
          >
            Confirm my answer
          </button>
        </div>
      </div>
    </dialog>
  );
}
