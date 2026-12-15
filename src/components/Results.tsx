"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { analyticsAnswers } from "@/config/quiz";
import { buildResults, type Outcome, type Results as ResultsData } from "@/lib/personalize";
import { track } from "@/lib/analytics";
import { isComplete, loadQuiz, resetQuiz } from "@/lib/quiz-state";
import { AffiliateCta } from "./AffiliateCta";
import { StarField } from "./HeroFlag";

const copy: Record<Outcome, { title: string; body: string[] }> = {
  fit: {
    title: "You appear to meet the training program's basic requirements.",
    body: [],
  },
  check: {
    title: "A few things are worth checking first.",
    body: [
      "You weren't sure about at least one of the program's basic requirements. Please confirm it with your state's permit authority or a licensed attorney before you enroll.",
    ],
  },
  notfit: {
    title: "You may not meet this program's requirements.",
    body: [
      "Based on your answers, you may not meet at least one of the basic requirements of the training program we work with, so we're not recommending it to you.",
      "Requirements vary by state. Your state's permit authority or a licensed attorney can tell you how they apply to your situation.",
    ],
  },
  outside: {
    title: "This quiz is for U.S. residents.",
    body: ["Concealed carry permits are issued by U.S. states, so we can't suggest a next step for your location."],
  },
};

export function Results() {
  const router = useRouter();
  const [data, setData] = useState<ResultsData | null>(null);
  const tracked = useRef(false);

  useEffect(() => {
    const { answers } = loadQuiz();
    if (!isComplete(answers)) {
      router.replace("/quiz/");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setData(buildResults(answers));
    if (!tracked.current) {
      tracked.current = true;
      // Only non-sensitive answers (the state); the outcome is never sent either.
      track("ResultsViewed", { ...analyticsAnswers(answers) });
    }
  }, [router]);

  if (!data) {
    return <div className="mx-auto min-h-[60vh] max-w-2xl" aria-busy="true" />;
  }

  const retake = () => {
    resetQuiz();
    router.push("/quiz/");
  };

  const { title, body } = copy[data.outcome];
  const showOffer = data.outcome === "fit" || data.outcome === "check";

  return (
    <div className="mx-auto w-full max-w-2xl">
      <section className="animate-rise">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-accent">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
          Your results
        </p>
        {data.stateName && (
          <p className="mt-4 inline-flex rounded-full border border-line bg-surface px-3 py-1 text-sm text-muted shadow-card">
            State of residence:&nbsp;<strong className="font-semibold text-navy">{data.stateName}</strong>
          </p>
        )}
        <h1 className="mt-4 text-balance text-[2rem] font-extrabold leading-[1.1] tracking-tight text-navy sm:text-[2.4rem]">
          {title}
        </h1>
        {body.map((p) => (
          <p key={p} className="mt-4 text-lg leading-relaxed text-muted">
            {p}
          </p>
        ))}
      </section>

      {showOffer && (
        <section className="on-dark bg-hero relative isolate mt-8 animate-rise overflow-hidden rounded-2xl p-6 text-white shadow-lift [animation-delay:120ms] sm:p-8">
          <StarField className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-[0.08]" />
          <div className="stripe-rule mb-4" aria-hidden="true" />
          <h2 className="text-balance text-2xl font-extrabold tracking-tight sm:text-3xl">About the training</h2>
          <p className="mt-3 leading-relaxed text-white/80">
            Countrywide Concealed offers an online firearm safety course: a short video and a 10-question test,
            followed by a certificate of completion. The certificate is not a permit — you still apply to your
            state, which may have additional requirements.
          </p>
          <div className="mt-6">
            <AffiliateCta placement="results" tone="dark" />
          </div>
          <p className="mt-4 text-xs text-white/65">
            You&apos;ll be taken to an independent third-party website that is not operated by CCWPermitPro.
          </p>
        </section>
      )}

      {data.outcome !== "outside" && (
        <p className="mt-8 animate-rise border-l-4 border-royal pl-4 text-sm leading-relaxed text-muted [animation-delay:200ms]">
          This quiz reflects the basic requirements of the training program we link to. It isn&apos;t a complete list
          of legal requirements or legal advice, and it doesn&apos;t determine whether you&apos;re eligible for a
          permit — only your state&apos;s issuing authority can.
        </p>
      )}

      <div className="mt-8 text-center">
        <button
          type="button"
          onClick={retake}
          className="rounded-lg px-2 py-1 text-sm text-muted underline-offset-2 hover:text-navy hover:underline"
        >
          Retake the quiz
        </button>
      </div>
    </div>
  );
}
