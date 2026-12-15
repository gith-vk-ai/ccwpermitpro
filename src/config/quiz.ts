/**
 * Quiz content: the visitor's state, then six questions mirroring the basic
 * qualification areas of the training partner we link to (Countrywide
 * Concealed). The questions restate those areas plainly and add no legal
 * interpretation; they are not a complete list of legal requirements, and the
 * result never determines whether someone is eligible for a permit.
 *
 * Answer `id`s are stable keys used by `src/lib/personalize.ts`. Answers to the
 * six qualification questions are sensitive: they are kept in memory only and
 * never sent to analytics or ad pixels (see `src/lib/quiz-state.ts` and
 * `analyticsAnswers`).
 */
import { stateNames } from "./geo";

export type Answer = {
  id: string;
  label: string;
  /** Short accent shown above the label in grid layouts. */
  badge?: string;
  /**
   * The answer may mean a permit eligibility condition isn't met: picking it
   * opens the "Are you sure?" dialog before it is saved. Any question that has
   * such an answer is also never stored beyond the page or sent to analytics /
   * ad pixels (for anyone), so the reason can't leak — see `analyticsAnswers`.
   */
  eligibilityCheck?: boolean;
};

export type Question = {
  id: QuestionId;
  prompt: string;
  helper?: string;
  /** "state" renders the state picker (with the geolocation suggestion). */
  layout?: "grid" | "list" | "state";
  answers: Answer[];
};

export type QuestionId = "state" | "age" | "mental" | "protective" | "felony" | "drugs" | "discharge";

export const OUTSIDE_US = "outside_us";

const yesNoUnsure: Answer[] = [
  { id: "yes", label: "Yes", eligibilityCheck: true },
  { id: "no", label: "No" },
  { id: "unsure", label: "I'm not sure" },
];

export const questions: Question[] = [
  {
    id: "state",
    prompt: "Which state do you live in?",
    helper: "Concealed carry rules vary by state.",
    layout: "state",
    answers: [
      ...Object.entries(stateNames)
        .map(([id, label]) => ({ id, label }))
        .sort((a, b) => a.label.localeCompare(b.label)),
      { id: OUTSIDE_US, label: "I don't live in the U.S." },
    ],
  },
  {
    id: "age",
    prompt: "How old are you?",
    layout: "list",
    answers: [
      { id: "yes", label: "21 or older" },
      { id: "no", label: "Under 21", eligibilityCheck: true },
    ],
  },
  {
    id: "mental",
    prompt: "Has a court ever ruled that you are mentally incompetent?",
    helper: "A few quick background questions. Your answers stay private in your browser.",
    layout: "list",
    answers: yesNoUnsure,
  },
  {
    id: "protective",
    prompt: "Are you currently under a court-issued protective or restraining order?",
    layout: "list",
    answers: yesNoUnsure,
  },
  {
    id: "felony",
    prompt: "Have you ever been convicted of a felony?",
    layout: "list",
    answers: yesNoUnsure,
  },
  {
    id: "drugs",
    prompt: "Do you use or distribute illegal drugs?",
    layout: "list",
    answers: yesNoUnsure,
  },
  {
    id: "discharge",
    prompt: "Were you ever dishonorably discharged from the U.S. Armed Forces?",
    layout: "list",
    answers: [
      { id: "yes", label: "Yes", eligibilityCheck: true },
      { id: "no", label: "No, or I never served" },
      { id: "unsure", label: "I'm not sure" },
    ],
  },
];

export type QuizAnswers = Partial<Record<QuestionId, string>>;

export function findAnswer(questionId: QuestionId, answerId: string | undefined) {
  const q = questions.find((x) => x.id === questionId);
  return q?.answers.find((a) => a.id === answerId);
}

export function renderPrompt(prompt: string): string {
  return prompt;
}

/** True when a question holds an answer that may signal an eligibility issue. */
export function isSensitiveQuestion(questionId: QuestionId): boolean {
  return Boolean(questions.find((q) => q.id === questionId)?.answers.some((a) => a.eligibilityCheck));
}

/**
 * Answers safe to send to analytics / ad pixels: sensitive questions are left
 * out for every visitor, so their absence reveals nothing either.
 */
export function analyticsAnswers(answers: QuizAnswers): QuizAnswers {
  const safe: QuizAnswers = {};
  for (const [id, value] of Object.entries(answers) as [QuestionId, string][]) {
    if (!isSensitiveQuestion(id)) safe[id] = value;
  }
  return safe;
}
