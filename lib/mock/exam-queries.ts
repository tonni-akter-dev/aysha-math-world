/**
 * Exam queries that need the live mock stores (attempts and the question bank).
 */
import { attemptScore, examWindow, paper } from "@/lib/exam";
import type { Exam, ExamAttempt, Question } from "@/lib/types";
import { batchStudents, exams } from "./data";
import { getStudent } from "./queries";

export function examRows(e: Exam, attempts: ExamAttempt[], bank: Question[]) {
  const qs = paper(e, (id) => bank.find((q) => q.id === id));
  const mine = attempts.filter((a) => a.examId === e.id);
  const rows = (batchStudents[e.batchId] ?? []).map((sid) => {
    const a = mine.find((x) => x.studentId === sid);
    return { student: getStudent(sid), attempt: a, score: a && a.status !== "in_progress" ? attemptScore(e, a, qs) : null };
  });
  const ranked = rows
    .filter((r) => r.score && !r.score.pending)
    .sort((x, y) => y.score!.total - x.score!.total);
  const rankOf = (sid: string) => {
    const i = ranked.findIndex((r) => r.student.id === sid);
    return i === -1 ? null : ranked.findIndex((r) => r.score!.total === ranked[i].score!.total) + 1;
  };
  return { qs, rows, rankOf, ranked: ranked.length };
}

export function checkQueueFor(examId: string, attempts: ExamAttempt[]) {
  return attempts
    .filter((a) => a.examId === examId && (a.status === "submitted" || a.status === "checking"))
    .sort((a, b) => (a.submittedAt ?? "").localeCompare(b.submittedAt ?? ""));
}

export function examsForBatches(batchIds: string[]) {
  return exams.filter((e) => batchIds.includes(e.batchId));
}

export { examWindow };
