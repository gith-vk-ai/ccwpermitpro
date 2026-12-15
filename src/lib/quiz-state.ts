import { isSensitiveQuestion, questions, type QuestionId, type QuizAnswers } from "@/config/quiz";
import { readJson, remove, writeJson } from "./storage";

const KEY = "cpp_quiz_v2";

export type QuizState = {
  answers: QuizAnswers;
  started: boolean;
  completed: boolean;
};

/**
 * Answers to the qualification questions live only in this page's memory:
 * never in session/local storage, cookies or URLs. They survive client-side
 * navigation (quiz → results) but disappear on reload or when the tab closes.
 */
let sensitiveAnswers: QuizAnswers = {};

function split(answers: QuizAnswers) {
  const stored: QuizAnswers = {};
  const memory: QuizAnswers = {};
  for (const [id, value] of Object.entries(answers) as [QuestionId, string][]) {
    (isSensitiveQuestion(id) ? memory : stored)[id] = value;
  }
  return { stored, memory };
}

export function loadQuiz(): QuizState {
  const saved = readJson<QuizState>("session", KEY);
  const merged: QuizAnswers = { ...(saved && typeof saved.answers === "object" ? saved.answers : {}), ...sensitiveAnswers };
  // Drop answers whose ids no longer exist in the config.
  const answers: QuizAnswers = {};
  for (const q of questions) {
    const id = merged[q.id];
    if (id && q.answers.some((a) => a.id === id)) answers[q.id] = id;
  }
  return {
    answers,
    started: Boolean(saved?.started),
    completed: Boolean(saved?.completed) && isComplete(answers),
  };
}

export function saveQuiz(state: QuizState): void {
  const { stored, memory } = split(state.answers);
  sensitiveAnswers = memory;
  writeJson("session", KEY, { ...state, answers: stored });
}

export function resetQuiz(): void {
  sensitiveAnswers = {};
  remove("session", KEY);
}

export function isComplete(answers: QuizAnswers): boolean {
  return questions.every((q) => Boolean(answers[q.id]));
}

/** 1-based index of the first unanswered question (or the last one). */
export function firstOpenStep(answers: QuizAnswers): number {
  const i = questions.findIndex((q) => !answers[q.id as QuestionId]);
  return i === -1 ? questions.length : i + 1;
}
