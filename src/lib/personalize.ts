import { findAnswer, OUTSIDE_US, questions, type QuizAnswers } from "@/config/quiz";

/**
 * Deterministic result: the same answers always give the same outcome. It only
 * compares answers with the training program's basic requirements — it is not
 * legal advice and never determines whether someone is eligible for a permit.
 *
 * - fit:     every requirement answered as met
 * - check:   no requirement answered as unmet, but at least one "I'm not sure"
 * - notfit:  at least one (confirmed) answer that may mean a requirement isn't met
 * - outside: visitor doesn't live in the U.S.
 */
export type Outcome = "fit" | "check" | "notfit" | "outside";

export type Results = {
  outcome: Outcome;
  stateName: string | null;
};

export function buildResults(answers: QuizAnswers): Results {
  if (answers.state === OUTSIDE_US) return { outcome: "outside", stateName: null };
  const stateName = findAnswer("state", answers.state)?.label ?? null;
  const unmet = questions.some((q) => findAnswer(q.id, answers[q.id])?.eligibilityCheck);
  if (unmet) return { outcome: "notfit", stateName };
  const unsure = questions.some((q) => answers[q.id] === "unsure");
  return { outcome: unsure ? "check" : "fit", stateName };
}
