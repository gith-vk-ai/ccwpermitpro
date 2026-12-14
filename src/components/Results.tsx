"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { buildResults, type Results as ResultsData } from "@/lib/personalize";
import { track } from "@/lib/analytics";
import { isComplete, loadQuiz, resetQuiz } from "@/lib/quiz-state";
import { AffiliateCta } from "./AffiliateCta";
import { StarField } from "./HeroFlag";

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
      track("ResultsViewed", { ...answers });
    }
  }, [router]);

  if (!data) {
    return <div className="mx-auto min-h-[60vh] max-w-2xl" aria-busy="true" />;
  }

  const retake = () => {
    resetQuiz();
    router.push("/quiz/");
  };

  return (
    <div className="mx-auto w-full max-w-2xl">
      <section className="animate-rise">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-accent"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />Your results</p>
        <h1 className="mt-3 text-balance text-[2rem] font-extrabold leading-[1.1] tracking-tight text-navy sm:text-[2.6rem]">
          Your Path to Carrying Responsibly.
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">
          Getting a concealed carry permit can feel complicated — different state rules, training
          requirements, and the legal responsibility that comes with carrying.
        </p>
        <p className="mt-3 text-lg leading-relaxed text-muted">
          Based on your answers, you may benefit from training that covers safe handling, the legal
          basics of self-defense, and what your state expects from permit holders.
        </p>
      </section>

      <dl className="mt-8 grid animate-rise grid-cols-1 gap-3 [animation-delay:80ms] sm:grid-cols-3">
        {data.snapshot.map((s) => (
          <div key={s.label} className="rounded-xl border border-line border-t-4 border-t-royal bg-surface px-4 py-3 shadow-card">
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{s.label}</dt>
            <dd className="mt-1 font-bold leading-snug text-navy">{s.value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-8 animate-rise rounded-2xl border border-line bg-surface p-6 shadow-card [animation-delay:160ms] sm:p-8">
        <div className="stripe-rule mb-4" aria-hidden="true" />
        <h2 className="text-xl font-extrabold text-navy">What your answers tell us</h2>
        <p className="mt-3 text-[1.05rem] leading-relaxed text-ink">{data.intro}</p>
        <div className="mt-6 space-y-5">
          {data.insights.map((i) => (
            <div key={i.title} className="flex gap-4">
              <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-royal-soft text-royal"><svg viewBox="0 0 16 16" className="h-3.5 w-3.5"><path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
              <div>
                <h3 className="font-bold text-navy">{i.title}</h3>
                <p className="mt-1 leading-relaxed text-muted">{i.body}</p>
              </div>
            </div>
          ))}
        </div>
        {data.goalLine && (
          <p className="mt-6 border-l-4 border-accent pl-4 font-semibold leading-snug text-navy">{data.goalLine}</p>
        )}
      </section>

      <section className="on-dark bg-hero relative isolate mt-8 animate-rise overflow-hidden rounded-2xl p-6 text-white shadow-lift [animation-delay:240ms] sm:p-8">
        <StarField className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-[0.08]" />
        <div className="stripe-rule mb-4" aria-hidden="true" />
        <h2 className="text-balance text-2xl font-extrabold tracking-tight sm:text-3xl">
          Ready to Take the Next Step?
        </h2>
        <p className="mt-3 leading-relaxed text-white/80">
          Explore a concealed carry training program and see whether it fits your goals, your
          schedule, and your state&apos;s requirements. {data.nextStep}
        </p>
        <div className="mt-6">
          <AffiliateCta placement="results" tone="dark" />
        </div>
        <p className="mt-4 text-xs text-white/65">
          You&apos;ll be taken to an independent third-party website that is not operated by CCWPermitPro. Always confirm a course is accepted for your state&apos;s permit before you buy.
        </p>
      </section>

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
