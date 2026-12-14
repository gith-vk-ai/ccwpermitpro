import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "./SiteChrome";

export function InfoPage({ title, updated, children }: { title: string; updated?: string; children: ReactNode }) {
  return (
    <>
      <SiteHeader width="max-w-2xl" />
      <main id="main" className="mx-auto w-full max-w-2xl flex-1 px-4 pb-20 pt-10 sm:px-6">
        <div className="stripe-rule" aria-hidden="true" />
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">{title}</h1>
        {updated && <p className="mt-2 text-sm text-muted">Last updated: {updated}</p>}
        <div className="prose-site mt-8 rounded-2xl border border-line bg-surface p-6 text-ink shadow-card sm:p-8">{children}</div>
      </main>
      <SiteFooter />
    </>
  );
}
