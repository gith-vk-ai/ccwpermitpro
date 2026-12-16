"use client";

import Link from "next/link";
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
    title: "Good news — you appear to meet the program's basic requirements.",
    body: [],
  },
  check: {
    title: "Almost there — worth a quick double-check.",
    body: [
      "You weren't sure about one or more questions. It's worth confirming those points with your state or local permit office before you sign up.",
    ],
  },
  notfit: {
    title: "Additional Information Needed",
    body: [
      "Concealed carry requirements vary by state and individual circumstances. Some of your answers may require additional clarification.",
    ],
  },
  outside: {
    title: "This quiz is for U.S. residents.",
    body: ["Concealed carry permits are issued by individual U.S. states, so we don't have a next step to suggest outside the U.S."],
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
            Your state:&nbsp;<strong className="font-semibold text-navy">{data.stateName}</strong>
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
          <h2 className="text-balance text-2xl font-extrabold tracking-tight sm:text-3xl">Discover Your Next Step</h2>
          <p className="mt-3 text-[18px] leading-relaxed text-white/80">
            Ready to take the next step toward your concealed carry permit?
          </p>
          <p className="mt-3 text-[18px] leading-relaxed text-white/80">
            Discover how Countrywide Concealed&apos;s online training program works, what you need to get started,
            and how it can help you move forward with your concealed carry permit application.
          </p>
          <p className="mt-3 text-[18px] leading-relaxed text-white/80">It all starts with a free video.</p>
          <div className="mt-6 text-center">
            <AffiliateCta placement="results" />
          </div>
          <div className="mt-4 space-y-1 text-center text-[11px] font-normal leading-relaxed text-[#b8bec8]">
            <p>
              We may earn a commission at no extra cost to you.{" "}
              <Link href="/affiliate-disclosure/" className="whitespace-nowrap underline underline-offset-2 hover:text-white">
                Learn more.
              </Link>
            </p>
            <p>You&apos;ll continue to Countrywide Concealed&apos;s website.</p>
          </div>
        </section>
      )}

      {(data.outcome === "fit" || data.outcome === "check") && (
        <p className="mt-8 animate-rise border-l-4 border-royal pl-4 text-sm leading-relaxed text-muted [animation-delay:200ms]">
          This quiz covers only the training program&apos;s basic requirements. It isn&apos;t legal advice — only
          your state can decide whether you&apos;re eligible for a permit.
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
