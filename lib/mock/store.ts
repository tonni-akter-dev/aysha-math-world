"use client";

/**
 * In-memory mock "database" for things the UI changes (homework submissions,
 * teacher marking). Resets on page reload. Phase 2 replaces it with API calls.
 */
import { useSyncExternalStore } from "react";
import type { Assignment, Exam, ExamAttempt, Payment, Question, Submission } from "@/lib/types";
import { assignments, exams, payments, submissions as seed } from "./data";
import { examAttempts, questions as questionSeed } from "./questions";

let submissions: Submission[] = seed;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useSubmissions() {
  return useSyncExternalStore(
    subscribe,
    () => submissions,
    () => submissions,
  );
}

export function upsertSubmission(sub: Submission) {
  const i = submissions.findIndex((s) => s.id === sub.id);
  submissions = i === -1 ? [...submissions, sub] : submissions.map((s, j) => (j === i ? sub : s));
  emit();
}

/* Assignments: kept in the shared mock array so student-side queries see new ones. */

let assignmentsVersion = 0;
export function addAssignment(a: Assignment) {
  assignments.push(a);
  assignmentsVersion++;
  emit();
}
export function useAssignmentsVersion() {
  return useSyncExternalStore(
    subscribe,
    () => assignmentsVersion,
    () => assignmentsVersion,
  );
}

/* Payments: admin verifies manual bKash/Nagad payments. */
let paymentsSnapshot: Payment[] = [...payments];
export function usePayments() {
  return useSyncExternalStore(
    subscribe,
    () => paymentsSnapshot,
    () => paymentsSnapshot,
  );
}
export function setPaymentStatus(id: string, status: Payment["status"]) {
  paymentsSnapshot = paymentsSnapshot.map((p) => (p.id === id ? { ...p, status } : p));
  emit();
}
export function addPayment(p: Payment) {
  paymentsSnapshot = [p, ...paymentsSnapshot];
  emit();
}

/* Question bank */
let questionsSnapshot: Question[] = [...questionSeed];
export function useQuestions() {
  return useSyncExternalStore(
    subscribe,
    () => questionsSnapshot,
    () => questionsSnapshot,
  );
}
export const getQuestion = (id: string) => questionsSnapshot.find((q) => q.id === id);
export function upsertQuestion(q: Question) {
  const i = questionsSnapshot.findIndex((x) => x.id === q.id);
  questionsSnapshot = i === -1 ? [q, ...questionsSnapshot] : questionsSnapshot.map((x, j) => (j === i ? q : x));
  emit();
}
export function deleteQuestion(id: string) {
  questionsSnapshot = questionsSnapshot.filter((q) => q.id !== id);
  emit();
}

/* Exams: like assignments, kept in the shared array so every query sees new ones. */
let examsVersion = 0;
export function upsertExam(e: Exam) {
  const i = exams.findIndex((x) => x.id === e.id);
  if (i === -1) exams.push(e);
  else exams[i] = e;
  examsVersion++;
  emit();
}
export function useExamsVersion() {
  return useSyncExternalStore(
    subscribe,
    () => examsVersion,
    () => examsVersion,
  );
}

/* Exam attempts */
let attemptsSnapshot: ExamAttempt[] = [...examAttempts];
export function useAttempts() {
  return useSyncExternalStore(
    subscribe,
    () => attemptsSnapshot,
    () => attemptsSnapshot,
  );
}
export function upsertAttempt(a: ExamAttempt) {
  const i = attemptsSnapshot.findIndex((x) => x.id === a.id);
  attemptsSnapshot = i === -1 ? [...attemptsSnapshot, a] : attemptsSnapshot.map((x, j) => (j === i ? a : x));
  emit();
}
