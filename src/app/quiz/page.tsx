import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteChrome";
import { Quiz, QuizSkeleton } from "@/components/Quiz";

export const metadata: Metadata = {
  title: "Where Do You Stand on Your Concealed Carry Permit?",
  description: "A free 60-second quiz for adults thinking about getting a concealed carry permit.",
  alternates: { canonical: "/quiz/" },
};

export default function QuizPage() {
  return (
    <>
      <SiteHeader width="max-w-xl" />
      <main id="main" className="flex-1 px-4 pb-16 pt-8">
        <Suspense fallback={<QuizSkeleton />}>
          <Quiz />
        </Suspense>
      </main>
    </>
  );
}
