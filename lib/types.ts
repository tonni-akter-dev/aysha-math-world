/**
 * Domain types shared by the UI. They mirror the planned database tables so the
 * mock data in lib/mock can later be swapped for API responses one by one.
 */

export type ID = string;

export type ClassLevel = { id: ID; name: string }; // "শ্রেণী ৯"
export type Subject = { id: ID; classId: ID; name: string };
export type Chapter = { id: ID; subjectId: ID; number: number; name: string };

export type Teacher = { id: ID; name: string; subject: string; phone: string; avatar?: string };

export type Course = {
  id: ID;
  title: string;
  classId: ID;
  subjectId: ID;
  description: string;
  price: number;
  oldPrice?: number;
  billing: "one_time" | "monthly";
  cover: string; // tailwind gradient classes used as cover art in the mock
};

export type Batch = {
  id: ID;
  courseId: ID;
  name: string; // "ব্যাচ ক — সন্ধ্যা ৭টা"
  teacherId: ID;
  schedule: string; // "শনি, সোম, বুধ · সন্ধ্যা ৭:০০"
  startDate: string;
  endDate: string;
};

export type LessonKind = "video" | "pdf" | "live";
export type Lesson = {
  id: ID;
  batchId: ID;
  chapterId: ID;
  title: string;
  kind: LessonKind;
  url: string;
  durationMin?: number;
  startsAt?: string; // live classes
  completed?: boolean;
};

export type Enrollment = {
  id: ID;
  studentId: ID;
  batchId: ID;
  status: "active" | "expired" | "pending_payment";
  validUntil: string;
  progress: number; // 0-100
};

/* ---------- Homework, annotation and marking ---------- */

/** One uploaded page. Annotation coordinates are in this page's pixel space. */
export type Page = { url: string; width: number; height: number };

export type Stroke =
  | { kind: "pen"; color: string; width: number; points: number[] } // x1,y1,x2,y2,...
  | { kind: "tick" | "cross"; color: string; x: number; y: number; size: number }
  | { kind: "circle"; color: string; x: number; y: number; r: number; width: number }
  | { kind: "text"; color: string; x: number; y: number; text: string; size: number };

export type PageAnnotation = { pageIndex: number; strokes: Stroke[] };

/** A marked part of a question, e.g. "১(খ)" out of 4. */
export type PartMark = { label: string; max: number; got: number | null; comment?: string };

export type Assignment = {
  id: ID;
  batchId: ID;
  title: string;
  instructions: string;
  chapterId: ID;
  questionImage?: string;
  parts: { label: string; max: number }[];
  dueAt: string;
  createdAt: string;
};

export type SubmissionStatus = "submitted" | "checking" | "returned" | "resubmit";

export type Submission = {
  id: ID;
  assignmentId: ID;
  studentId: ID;
  version: number;
  pages: Page[];
  submittedAt: string;
  status: SubmissionStatus;
  annotations: PageAnnotation[];
  marks: PartMark[];
  teacherComment?: string;
  checkedAt?: string;
};

/* ---------- Exams ---------- */

export type ExamType = "mcq" | "cq" | "mixed";
export type Exam = {
  id: ID;
  batchId: ID;
  title: string;
  type: ExamType;
  chapterIds: ID[];
  startsAt: string;
  durationMin: number;
  totalMarks: number;
  negativeMark?: number;
  /** Questions from the bank, in paper order. */
  questionIds?: ID[];
  /** CQ papers: answer any N of the questions (e.g. any 5 of 8). */
  cqAnswerCount?: number;
  shuffle?: boolean;
};

/** A student's sitting of one exam: MCQ answers and, for CQ, the photographed answer script. */
export type ExamAttempt = {
  id: ID;
  examId: ID;
  studentId: ID;
  startedAt: string;
  submittedAt?: string;
  /** question id → chosen option index (null = skipped) */
  mcqAnswers: Record<ID, number | null>;
  pages: Page[];
  status: "in_progress" | "submitted" | "checking" | "returned";
  annotations: PageAnnotation[];
  marks: PartMark[];
  teacherComment?: string;
  checkedAt?: string;
};

/* ---------- Question bank ---------- */

/** সাধারণ, বহুপদী সমাপ্তিসূচক, অভিন্ন তথ্যভিত্তিক */
export type McqKind = "single" | "multi" | "common";
export type Difficulty = "easy" | "medium" | "hard";

type QuestionBase = {
  id: ID;
  subjectId: ID;
  chapterId: ID;
  difficulty: Difficulty;
  /** "ঢাকা বোর্ড ২০২৩", "নিজস্ব" ... */
  source?: string;
  createdBy: ID;
  createdAt: string;
};

/**
 * Text fields may hold math as LaTeX between $…$ (inline) or $$…$$ (display).
 */
export type McqQuestion = QuestionBase & {
  type: "mcq";
  mcqKind: McqKind;
  /** অভিন্ন তথ্যভিত্তিক: the shared passage, and a group id tying its questions together */
  passage?: string;
  groupId?: ID;
  stem: string;
  /** বহুপদী: the numbered statements i, ii, iii */
  statements?: string[];
  options: string[];
  answer: number;
  marks: number;
  explanation?: string;
};

export type CqPart = { label: string; text: string; marks: number; rubric?: string };

export type CqQuestion = QuestionBase & {
  type: "cq";
  /** উদ্দীপক */
  stimulus: string;
  image?: string;
  parts: CqPart[];
};

export type ShortQuestion = QuestionBase & {
  type: "short";
  text: string;
  marks: number;
  answer?: string;
};

export type Question = McqQuestion | CqQuestion | ShortQuestion;

export type ExamResult = {
  examId: ID;
  studentId: ID;
  obtained: number;
  total: number;
  rank: number;
  outOf: number;
  byChapter: { chapterId: ID; obtained: number; total: number }[];
  publishedAt: string;
};

/* ---------- Payments and notices ---------- */

export type Payment = {
  id: ID;
  studentId: ID;
  courseId: ID;
  amount: number;
  method: "bkash" | "nagad" | "rocket" | "card" | "cash";
  trxId: string;
  status: "pending" | "paid" | "failed" | "refunded";
  paidAt: string;
  period?: string; // monthly courses: "ডিসেম্বর ২০২৬"
};

export type Notice = { id: ID; title: string; body: string; createdAt: string; batchId?: ID };

export type Student = {
  id: ID;
  name: string;
  phone: string;
  guardianPhone?: string;
  classId: ID;
  institution?: string;
};
