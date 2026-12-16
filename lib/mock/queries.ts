import type { Assignment, Submission } from "@/lib/types";
import { examWindow } from "@/lib/exam";
import {
  assignments,
  batches,
  chapters,
  courses,
  enrollments,
  examResults,
  exams,
  lessons,
  me,
  teachers,
  batchStudents,
  students,
  teacherMe,
  payments,
} from "./data";

export const getBatch = (id: string) => batches.find((b) => b.id === id)!;
export const getCourse = (id: string) => courses.find((c) => c.id === id)!;
export const getTeacher = (id: string) => teachers.find((t) => t.id === id)!;
export const getChapter = (id: string) => chapters.find((c) => c.id === id)!;
export const getExam = (id: string) => exams.find((e) => e.id === id)!;
export const getAssignment = (id: string) => assignments.find((a) => a.id === id);

export const courseOfBatch = (batchId: string) => getCourse(getBatch(batchId).courseId);

export function myEnrollments() {
  return enrollments
    .filter((e) => e.studentId === me.id)
    .map((e) => {
      const batch = getBatch(e.batchId);
      return { ...e, batch, course: getCourse(batch.courseId), teacher: getTeacher(batch.teacherId) };
    });
}

export const myBatchIds = () => enrollments.filter((e) => e.studentId === me.id).map((e) => e.batchId);

export function myLessons() {
  const ids = myBatchIds();
  return lessons.filter((l) => ids.includes(l.batchId));
}

export function upcomingLive(now = Date.now()) {
  return myLessons()
    .filter((l) => l.kind === "live" && l.startsAt && new Date(l.startsAt).getTime() + (l.durationMin ?? 60) * 60_000 > now)
    .sort((a, b) => a.startsAt!.localeCompare(b.startsAt!));
}

export type HomeworkState = "todo" | "late" | "checking" | "returned" | "resubmit";

export function homeworkState(a: Assignment, sub: Submission | undefined, now = Date.now()): HomeworkState {
  if (!sub) return new Date(a.dueAt).getTime() < now ? "late" : "todo";
  if (sub.status === "returned") return "returned";
  if (sub.status === "resubmit") return "resubmit";
  return "checking";
}

export const homeworkStateLabel: Record<HomeworkState, string> = {
  todo: "জমা বাকি",
  late: "সময় পেরিয়ে গেছে",
  checking: "চেক হচ্ছে",
  returned: "ফলাফল এসেছে",
  resubmit: "আবার জমা দাও",
};

export function myAssignments(subs: Submission[]) {
  const ids = myBatchIds();
  return assignments
    .filter((a) => ids.includes(a.batchId))
    .map((a) => {
      const sub = subs
        .filter((s) => s.assignmentId === a.id && s.studentId === me.id)
        .sort((x, y) => y.version - x.version)[0];
      return { assignment: a, submission: sub, state: homeworkState(a, sub), course: courseOfBatch(a.batchId) };
    })
    .sort((x, y) => x.assignment.dueAt.localeCompare(y.assignment.dueAt));
}

export function totalMarks(sub: Submission) {
  const max = sub.marks.reduce((t, m) => t + m.max, 0);
  const got = sub.marks.reduce((t, m) => t + (m.got ?? 0), 0);
  return { got, max };
}

export function myExams(now = Date.now()) {
  const ids = myBatchIds();
  return exams
    .filter((e) => ids.includes(e.batchId))
    .map((e) => ({
      exam: e,
      course: courseOfBatch(e.batchId),
      result: examResults.find((r) => r.examId === e.id && r.studentId === me.id),
      upcoming: new Date(e.startsAt).getTime() > now,
      window: examWindow(e, now),
    }))
    .sort((a, b) => a.exam.startsAt.localeCompare(b.exam.startsAt));
}

/** Percent per chapter across all published exam results. */
export function chapterStrength() {
  const acc = new Map<string, { got: number; max: number }>();
  for (const r of examResults.filter((r) => r.studentId === me.id)) {
    for (const c of r.byChapter) {
      const cur = acc.get(c.chapterId) ?? { got: 0, max: 0 };
      acc.set(c.chapterId, { got: cur.got + c.obtained, max: cur.max + c.total });
    }
  }
  return [...acc.entries()]
    .map(([id, v]) => ({ chapter: getChapter(id), pct: Math.round((v.got / v.max) * 100) }))
    .sort((a, b) => b.pct - a.pct);
}

export const examTypeLabel = { mcq: "MCQ", cq: "সৃজনশীল", mixed: "MCQ + সৃজনশীল" } as const;

/* ---------- Teacher side ---------- */

export const getStudent = (id: string) => students.find((s) => s.id === id)!;

export function teacherBatches() {
  return batches.filter((b) => b.teacherId === teacherMe.id).map((b) => ({ ...b, course: getCourse(b.courseId) }));
}

export function teacherAssignments(subs: Submission[]) {
  const ids = teacherBatches().map((b) => b.id);
  return assignments
    .filter((a) => ids.includes(a.batchId))
    .map((a) => {
      const latest = latestSubmissions(subs, a.id);
      return {
        assignment: a,
        total: (batchStudents[a.batchId] ?? []).length,
        submitted: latest.length,
        toCheck: latest.filter((s) => s.status === "submitted" || s.status === "checking").length,
        checked: latest.filter((s) => s.status === "returned").length,
      };
    })
    .sort((x, y) => y.assignment.dueAt.localeCompare(x.assignment.dueAt));
}

/** Latest version of each student's submission for one assignment. */
export function latestSubmissions(subs: Submission[], assignmentId: string) {
  const byStudent = new Map<string, Submission>();
  for (const s of subs.filter((s) => s.assignmentId === assignmentId)) {
    const cur = byStudent.get(s.studentId);
    if (!cur || s.version > cur.version) byStudent.set(s.studentId, s);
  }
  return [...byStudent.values()];
}

export function checkQueue(subs: Submission[]) {
  const ids = teacherBatches().map((b) => b.id);
  return assignments
    .filter((a) => ids.includes(a.batchId))
    .flatMap((a) =>
      latestSubmissions(subs, a.id)
        .filter((s) => s.status === "submitted" || s.status === "checking")
        .map((s) => ({ submission: s, assignment: a, student: getStudent(s.studentId) })),
    )
    .sort((x, y) => x.submission.submittedAt.localeCompare(y.submission.submittedAt));
}

/* ---------- Admin side ---------- */

/** Paid revenue per calendar month, oldest first, for the last `n` months. */
export function monthlyRevenue(n = 6) {
  const now = new Date();
  const out: { key: string; label: string; total: number }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: new Intl.DateTimeFormat("bn-BD", { month: "short" }).format(d),
      total: 0,
    });
  }
  for (const p of payments.filter((p) => p.status === "paid")) {
    const d = new Date(p.paidAt);
    const row = out.find((r) => r.key === `${d.getFullYear()}-${d.getMonth()}`);
    if (row) row.total += p.amount;
  }
  return out;
}
