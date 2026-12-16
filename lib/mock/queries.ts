import type { Assignment, Submission } from "@/lib/types";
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

const myBatchIds = () => enrollments.filter((e) => e.studentId === me.id).map((e) => e.batchId);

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
