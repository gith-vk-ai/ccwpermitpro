import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { HeroFlag, StarField } from "@/components/HeroFlag";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

function QuizCta({ className = "", tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  return (
    <div className={className}>
      <Link
        href="/quiz/"
        className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-7 py-4 text-lg font-bold text-white shadow-cta transition hover:-translate-y-0.5 hover:bg-accent-dark active:translate-y-0 sm:w-auto"
      >
        See Where I Stand
        <svg viewBox="0 0 20 20" aria-hidden="true" className="h-5 w-5 transition group-hover:translate-x-0.5">
          <path d="M4 10h11m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Link>
      <p className={`mt-3 text-center text-sm sm:text-left ${tone === "dark" ? "text-white/70" : "text-muted"}`}>
        Free 60-second quiz • No signup required • 18+ only
      </p>
    </div>
  );
}

const steps = [
  { label: "Check your state's rules", done: true },
  { label: "Complete approved training", done: false },
  { label: "Submit your application", done: false },
  { label: "Carry with confidence", done: false },
];

function ChecklistIllustration() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-sm animate-rise [animation-delay:150ms]">
      <div className="rounded-2xl border border-white/10 bg-surface p-5 shadow-[0_24px_60px_rgb(0_0_0/0.35)]">
        <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
          <span className="h-2 w-2 rounded-full bg-accent" /> Your permit roadmap
        </div>
        <ol className="space-y-2.5">
          {steps.map((s, i) => (
            <li
              key={s.label}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 ${s.done ? "bg-royal-soft" : "bg-canvas"}`}
            >
              <span
                className={[
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                  s.done ? "bg-royal text-white" : "border-2 border-line bg-white text-muted",
                ].join(" ")}
              >
                {s.done ? "✓" : i + 1}
              </span>
              <span className={`font-semibold ${s.done ? "text-royal" : "text-ink"}`}>{s.label}</span>
            </li>
          ))}
        </ol>
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-dashed border-line px-4 py-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-lg font-extrabold text-accent">
            ?
          </span>
          <p className="text-sm text-muted">“Where do I even start — and which class actually counts?”</p>
        </div>
      </div>
    </div>
  );
}

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  className: "h-6 w-6",
};

const familiar: { icon: ReactNode; title: string; body: string }[] = [
  {
    // Document with folded corner and lines
    icon: (
      <svg {...iconProps}>
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5M9 13h6M9 17h4" />
      </svg>
    ),
    title: "The rulebook maze",
    body: "Every state has different rules — and the official websites don't always make them easy to understand.",
  },
  {
    // Calendar
    icon: (
      <svg {...iconProps}>
        <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
        <path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M14 14h2M8 17.5h2" />
      </svg>
    ),
    title: "The class you keep postponing",
    body: "You meant to sign up for a course, but the dates never seemed to line up with your schedule.",
  },
  {
    // Balance scale
    icon: (
      <svg {...iconProps}>
        <path d="M12 3.5v17M7 20.5h10M5 7h14M12 5.5 5 7M12 5.5 19 7" />
        <path d="m5 7-3 6.5a3.2 3.2 0 0 0 6 0zM19 7l-3 6.5a3.2 3.2 0 0 0 6 0z" />
      </svg>
    ),
    title: "The “what if” question",
    body: "You want to protect your family, but you're not sure what the law expects of you if you ever had to.",
  },
];

export default function Home() {
  return (
    <>
      <div className="relative">
        <div className="absolute inset-x-0 top-0 z-10">
          <SiteHeader tone="dark" />
        </div>
      </div>

      <main id="main">
        <section className="on-dark bg-hero relative isolate overflow-hidden text-white">
          {/* Decorative background: waving flag on the right, faint stars on the left */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <HeroFlag className="flag-fade absolute -right-[30%] top-[6%] w-[150%] max-w-none rotate-[-4deg] opacity-[0.09] sm:-right-[12%] sm:w-[95%] md:-right-[6%] md:w-[70%] md:opacity-[0.13] lg:top-1/2 lg:w-[62%] lg:-translate-y-1/2" />
            <StarField className="absolute inset-y-0 left-0 h-full w-1/2 opacity-[0.07]" />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-navy/60" />
          </div>

          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pb-16 pt-24 sm:px-6 md:grid-cols-[1.3fr_1fr] md:pb-24 md:pt-32">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-white/85">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
                Concealed carry, made clear
              </p>
              <h1 className="mt-5 text-balance text-[2.15rem] font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.25rem]">
                Thinking About Getting Your Concealed Carry Permit?
              </h1>
              <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-white/75">
                Maybe you&apos;ve looked up the requirements once or twice. But between state laws,
                training rules, and paperwork, it&apos;s hard to know what the right first step is.
              </p>
              <p className="mt-6 max-w-xl border-l-4 border-accent pl-4 text-lg font-semibold leading-snug text-white">
                Being a responsible carrier starts with the right knowledge — not just a permit card.
              </p>
              <QuizCta className="mt-8" tone="dark" />
            </div>
            <ChecklistIllustration />
          </div>
        </section>

        <section className="bg-surface">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 md:py-20">
            <div className="stripe-rule" aria-hidden="true" />
            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">Sound familiar?</h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-3">
              {familiar.map((f) => (
                <div
                  key={f.title}
                  className="group rounded-2xl border border-line bg-surface p-6 shadow-card transition hover:-translate-y-0.5 hover:border-royal/25 hover:shadow-lift"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-royal-soft text-royal transition group-hover:bg-royal group-hover:text-white">
                    {f.icon}
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-navy">{f.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-muted">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-line bg-canvas">
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1fr_auto] md:items-center md:py-20">
            <div className="max-w-2xl space-y-4 text-lg leading-relaxed text-ink">
              <p>
                Plenty of people who want to carry responsibly put it off — not because they
                aren&apos;t serious, but because the process looks more complicated than it is.
              </p>
              <p>
                Quality training can cover safe handling, the legal basics of self-defense, and
                what your state expects from permit holders.
              </p>
              <p className="border-l-4 border-royal pl-4 font-semibold text-navy">
                Answer seven quick questions to see whether you appear to meet the basic
                requirements of the training program we work with. Your answers about those
                requirements stay in your browser.
              </p>
            </div>
            <QuizCta className="md:w-80" />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
