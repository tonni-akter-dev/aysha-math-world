/**
 * Exam rules shared by the student and teacher screens: timing, paper order,
 * MCQ auto-marking and CQ totals. The backend will run the same rules on submit.
 */
import { bn } from "@/lib/format";
import type { CqQuestion, Exam, ExamAttempt, McqQuestion, PartMark, Question, ShortQuestion } from "@/lib/types";

export type ExamWindow = "upcoming" | "live" | "ended";

export function examWindow(e: Exam, now: number): ExamWindow {
  const start = new Date(e.startsAt).getTime();
  if (now < start) return "upcoming";
  return now < start + e.durationMin * 60_000 ? "live" : "ended";
}

/** Seconds left for this attempt: the exam's own end time, never later. */
export function secondsLeft(e: Exam, now: number) {
  const end = new Date(e.startsAt).getTime() + e.durationMin * 60_000;
  return Math.max(0, Math.floor((end - now) / 1000));
}

export function paper(e: Exam, lookup: (id: string) => Question | undefined) {
  return (e.questionIds ?? []).map(lookup).filter((q): q is Question => !!q);
}

/** Deterministic shuffle so a student sees the same order after a reload. Common-passage groups stay together. */
export function shuffledMcqs(qs: McqQuestion[], seed: string) {
  const groups: McqQuestion[][] = [];
  for (const q of qs) {
    const last = groups[groups.length - 1];
    if (q.groupId && last?.[0].groupId === q.groupId) last.push(q);
    else groups.push([q]);
  }
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const rand = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
  for (let i = groups.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [groups[i], groups[j]] = [groups[j], groups[i]];
  }
  return groups.flat();
}

export function mcqScore(e: Exam, qs: McqQuestion[], answers: Record<string, number | null>) {
  let correct = 0,
    wrong = 0,
    skipped = 0,
    score = 0;
  for (const q of qs) {
    const a = answers[q.id];
    if (a === null || a === undefined) skipped++;
    else if (a === q.answer) {
      correct++;
      score += q.marks;
    } else {
      wrong++;
      score -= e.negativeMark ?? 0;
    }
  }
  return { correct, wrong, skipped, score: Math.max(0, Math.round(score * 100) / 100) };
}

export type WrittenQuestion = CqQuestion | ShortQuestion;
export const isWritten = (q: Question): q is WrittenQuestion => q.type !== "mcq";

/** One mark box per CQ part, labelled like the printed paper: ১(ক), ১(খ) … Short questions get one box each. */
export function cqMarkTemplate(qs: WrittenQuestion[]): PartMark[] {
  return qs.flatMap((q, i) =>
    q.type === "cq"
      ? q.parts.map((p) => ({ label: `${bn(i + 1)}(${p.label})`, max: p.marks, got: null }))
      : [{ label: `${bn(i + 1)}`, max: q.marks, got: null }],
  );
}

/** Written total: when the paper says "answer any N", only the best N creative questions count. */
export function cqScore(e: Exam, marks: PartMark[]) {
  const byQ = new Map<string, number>();
  let short = 0;
  for (const m of marks) {
    if (!m.label.includes("(")) {
      short += m.got ?? 0;
      continue;
    }
    const q = m.label.split("(")[0];
    byQ.set(q, (byQ.get(q) ?? 0) + (m.got ?? 0));
  }
  const totals = [...byQ.values()].sort((a, b) => b - a);
  const n = e.cqAnswerCount ?? totals.length;
  return totals.slice(0, n).reduce((t, x) => t + x, short);
}

/** Full marks of a paper: MCQ and short marks plus the N biggest creative questions. */
export function paperTotal(e: Pick<Exam, "cqAnswerCount">, qs: Question[]) {
  let t = 0;
  const cqs: number[] = [];
  for (const q of qs) {
    if (q.type === "cq") cqs.push(q.parts.reduce((s, p) => s + p.marks, 0));
    else t += q.marks;
  }
  cqs.sort((a, b) => b - a);
  return t + cqs.slice(0, e.cqAnswerCount ?? cqs.length).reduce((s, x) => s + x, 0);
}

export function attemptScore(e: Exam, a: ExamAttempt, qs: Question[]) {
  const mcqs = qs.filter((q): q is McqQuestion => q.type === "mcq");
  const mcq = mcqs.length ? mcqScore(e, mcqs, a.mcqAnswers) : null;
  const hasCq = qs.some(isWritten);
  const cq = hasCq && a.status === "returned" ? cqScore(e, a.marks) : null;
  return { mcq, cq, total: (mcq?.score ?? 0) + (cq ?? 0), pending: hasCq && a.status !== "returned" };
}

export const mcqKindLabel = { single: "সাধারণ", multi: "বহুপদী সমাপ্তিসূচক", common: "অভিন্ন তথ্যভিত্তিক" } as const;
export const questionTypeLabel = { mcq: "MCQ", cq: "সৃজনশীল", short: "সংক্ষিপ্ত" } as const;
export const difficultyLabel = { easy: "সহজ", medium: "মাঝারি", hard: "কঠিন" } as const;
export const optionLetters = ["ক", "খ", "গ", "ঘ"];
export const romans = ["i", "ii", "iii", "iv"];
