/**
 * Mock data for building and reviewing every screen before the backend exists.
 * Dates are relative to "now" so the dashboard always looks current.
 */
import type {
  Assignment,
  Batch,
  Chapter,
  ClassLevel,
  Course,
  Enrollment,
  Exam,
  ExamResult,
  Lesson,
  Notice,
  Payment,
  Student,
  Subject,
  Submission,
  Teacher,
} from "@/lib/types";

const DAY = 86_400_000;
/** ISO date `days` from today at the given local hour. */
export function at(days: number, hour = 10, minute = 0) {
  const d = new Date(Date.now() + days * DAY);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

/** A time a few minutes from now (negative = in the past), used for exams that are running now. */
export function minutesFromNow(min: number) {
  return new Date(Date.now() + min * 60_000).toISOString();
}

export const classes: ClassLevel[] = [
  { id: "c7", name: "শ্রেণী ৭" },
  { id: "c8", name: "শ্রেণী ৮" },
  { id: "c9", name: "শ্রেণী ৯" },
  { id: "c10", name: "শ্রেণী ১০" },
  { id: "c11", name: "শ্রেণী ১১" },
  { id: "c12", name: "শ্রেণী ১২" },
];

export const subjects: Subject[] = [
  { id: "s9-gm", classId: "c9", name: "সাধারণ গণিত" },
  { id: "s9-hm", classId: "c9", name: "উচ্চতর গণিত" },
  { id: "s8-m", classId: "c8", name: "গণিত" },
];

export const chapters: Chapter[] = [
  { id: "ch-alg", subjectId: "s9-gm", number: 3, name: "বীজগাণিতিক রাশি" },
  { id: "ch-eq", subjectId: "s9-gm", number: 6, name: "দ্বিঘাত সমীকরণ" },
  { id: "ch-tri", subjectId: "s9-gm", number: 7, name: "ত্রিভুজ" },
  { id: "ch-trig", subjectId: "s9-gm", number: 10, name: "ত্রিকোণমিতি" },
  { id: "ch-set", subjectId: "s9-hm", number: 1, name: "সেট ও ফাংশন" },
  { id: "ch-vec", subjectId: "s9-hm", number: 2, name: "বীজগাণিতিক রাশি" },
];

export const teachers: Teacher[] = [
  { id: "t1", name: "আয়শা সিদ্দিকা", subject: "গণিত", phone: "01700000001" },
  { id: "t2", name: "রাকিব হাসান", subject: "উচ্চতর গণিত", phone: "01700000002" },
];

export const courses: Course[] = [
  {
    id: "co-9gm",
    title: "নবম শ্রেণী সাধারণ গণিত — পূর্ণ কোর্স ২০২৭",
    classId: "c9",
    subjectId: "s9-gm",
    description: "বোর্ড বই ধরে প্রতিটি অধ্যায়, সাপ্তাহিক হোমওয়ার্ক ও মাসিক পরীক্ষা।",
    price: 800,
    oldPrice: 1000,
    billing: "monthly",
    cover: "from-blue-600 to-indigo-600",
  },
  {
    id: "co-9hm",
    title: "নবম শ্রেণী উচ্চতর গণিত",
    classId: "c9",
    subjectId: "s9-hm",
    description: "সেট, ফাংশন, বীজগাণিতিক রাশি থেকে ত্রিকোণমিতি — ধাপে ধাপে।",
    price: 900,
    billing: "monthly",
    cover: "from-orange-500 to-pink-500",
  },
  {
    id: "co-8m",
    title: "অষ্টম শ্রেণী গণিত",
    classId: "c8",
    subjectId: "s8-m",
    description: "অষ্টম শ্রেণীর পুরো সিলেবাস, সহজ ভাষায়।",
    price: 3500,
    billing: "one_time",
    cover: "from-emerald-500 to-teal-600",
  },
];

export const batches: Batch[] = [
  {
    id: "b-9gm-a",
    courseId: "co-9gm",
    name: "ব্যাচ ক — সন্ধ্যা ৭টা",
    teacherId: "t1",
    schedule: "শনি, সোম, বুধ · সন্ধ্যা ৭:০০",
    startDate: at(-60),
    endDate: at(300),
  },
  {
    id: "b-9hm-a",
    courseId: "co-9hm",
    name: "ব্যাচ ক — বিকাল ৫টা",
    teacherId: "t2",
    schedule: "রবি, মঙ্গল · বিকাল ৫:০০",
    startDate: at(-30),
    endDate: at(330),
  },
];

export const me: Student = {
  id: "st1",
  name: "নুসরাত জাহান",
  phone: "01811111111",
  guardianPhone: "01911111111",
  classId: "c9",
  institution: "মতিঝিল সরকারি বালিকা উচ্চ বিদ্যালয়",
};

export const enrollments: Enrollment[] = [
  { id: "e1", studentId: "st1", batchId: "b-9gm-a", status: "active", validUntil: at(15), progress: 46 },
  { id: "e2", studentId: "st1", batchId: "b-9hm-a", status: "active", validUntil: at(15), progress: 22 },
];

export const lessons: Lesson[] = [
  { id: "l1", batchId: "b-9gm-a", chapterId: "ch-alg", title: "বর্গের সূত্র ও প্রয়োগ", kind: "video", url: "", durationMin: 48, completed: true },
  { id: "l2", batchId: "b-9gm-a", chapterId: "ch-alg", title: "উৎপাদকে বিশ্লেষণ", kind: "video", url: "", durationMin: 52, completed: true },
  { id: "l3", batchId: "b-9gm-a", chapterId: "ch-alg", title: "অধ্যায় ৩ নোট (PDF)", kind: "pdf", url: "#", completed: true },
  { id: "l4", batchId: "b-9gm-a", chapterId: "ch-eq", title: "দ্বিঘাত সমীকরণ: মধ্যপদ বিভাজন", kind: "video", url: "", durationMin: 45, completed: true },
  { id: "l5", batchId: "b-9gm-a", chapterId: "ch-eq", title: "সূত্র প্রয়োগে সমাধান", kind: "video", url: "", durationMin: 50 },
  { id: "l6", batchId: "b-9gm-a", chapterId: "ch-eq", title: "মূলদ্বয়ের যোগফল ও গুণফল — লাইভ", kind: "live", url: "https://meet.google.com/", startsAt: at(0, 19), durationMin: 60 },
  { id: "l7", batchId: "b-9gm-a", chapterId: "ch-tri", title: "ত্রিভুজের সর্বসমতা — লাইভ", kind: "live", url: "https://meet.google.com/", startsAt: at(2, 19), durationMin: 60 },
  { id: "l8", batchId: "b-9hm-a", chapterId: "ch-set", title: "সেট প্রকাশের পদ্ধতি", kind: "video", url: "", durationMin: 40, completed: true },
  { id: "l9", batchId: "b-9hm-a", chapterId: "ch-set", title: "ফাংশনের ডোমেন ও রেঞ্জ — লাইভ", kind: "live", url: "https://meet.google.com/", startsAt: at(1, 17), durationMin: 60 },
];

export const assignments: Assignment[] = [
  {
    id: "a1",
    batchId: "b-9gm-a",
    title: "দ্বিঘাত সমীকরণ — অনুশীলনী ৬.১",
    instructions: "১ নম্বর প্রশ্নের (ক), (খ), (গ) আর ২ নম্বর প্রশ্ন খাতায় সমাধান করে ছবি তুলে জমা দাও।",
    chapterId: "ch-eq",
    parts: [
      { label: "১(ক)", max: 2 },
      { label: "১(খ)", max: 4 },
      { label: "১(গ)", max: 4 },
      { label: "২", max: 5 },
    ],
    dueAt: at(-3, 23, 59),
    createdAt: at(-8),
  },
  {
    id: "a2",
    batchId: "b-9gm-a",
    title: "ত্রিভুজ — উপপাদ্য ১",
    instructions: "সমদ্বিবাহু ত্রিভুজের ভূমি সংলগ্ন কোণদ্বয় সমান — প্রমাণ করো। চিত্র অবশ্যই আঁকবে।",
    chapterId: "ch-tri",
    parts: [{ label: "প্রমাণ", max: 5 }],
    dueAt: at(-1, 23, 59),
    createdAt: at(-5),
  },
  {
    id: "a3",
    batchId: "b-9gm-a",
    title: "সূত্র প্রয়োগে দ্বিঘাত সমীকরণ",
    instructions: "অনুশীলনী ৬.২ এর ৩, ৫, ৭ নম্বর সমাধান করো।",
    chapterId: "ch-eq",
    parts: [
      { label: "৩", max: 3 },
      { label: "৫", max: 3 },
      { label: "৭", max: 4 },
    ],
    dueAt: at(2, 23, 59),
    createdAt: at(-1),
  },
  {
    id: "a4",
    batchId: "b-9hm-a",
    title: "সেট — ভেনচিত্র",
    instructions: "A = {1,2,3}, B = {2,3,4} হলে A ∪ B, A ∩ B ভেনচিত্রে দেখাও।",
    chapterId: "ch-set",
    parts: [{ label: "১", max: 5 }],
    dueAt: at(4, 23, 59),
    createdAt: at(0),
  },
];

export const submissions: Submission[] = [
  {
    id: "sub1",
    assignmentId: "a1",
    studentId: "st1",
    version: 1,
    pages: [
      { url: "/mock/hw-1-p1.svg", width: 800, height: 1100 },
      { url: "/mock/hw-1-p2.svg", width: 800, height: 1100 },
    ],
    submittedAt: at(-4, 21),
    status: "returned",
    checkedAt: at(-2, 11),
    teacherComment: "খুব সুন্দর হাতের লেখা! শুধু ১(খ)-তে চিহ্নের দিকে খেয়াল রাখবে।",
    annotations: [
      {
        pageIndex: 0,
        strokes: [
          { kind: "tick", color: "#16a34a", x: 470, y: 320, size: 34 },
          { kind: "text", color: "#16a34a", x: 520, y: 330, text: "২/২", size: 30 },
          { kind: "circle", color: "#dc2626", x: 186, y: 588, r: 20, width: 3 },
          { kind: "cross", color: "#dc2626", x: 470, y: 584, size: 30 },
          { kind: "text", color: "#dc2626", x: 300, y: 640, text: "x = −2 হবে, চিহ্ন ভুল", size: 26 },
          { kind: "pen", color: "#dc2626", width: 3, points: [130, 528, 200, 530, 270, 527, 340, 529, 410, 528] },
          { kind: "text", color: "#dc2626", x: 520, y: 600, text: "২/৪", size: 30 },
          { kind: "tick", color: "#16a34a", x: 470, y: 820, size: 34 },
          { kind: "text", color: "#16a34a", x: 520, y: 830, text: "৪/৪", size: 30 },
        ],
      },
      {
        pageIndex: 1,
        strokes: [
          { kind: "tick", color: "#16a34a", x: 470, y: 420, size: 34 },
          { kind: "text", color: "#16a34a", x: 520, y: 430, text: "৫/৫ চমৎকার!", size: 30 },
        ],
      },
    ],
    marks: [
      { label: "১(ক)", max: 2, got: 2 },
      { label: "১(খ)", max: 4, got: 2, comment: "শেষ ধাপে x + 2 = 0 থেকে x = −2 হবে।" },
      { label: "১(গ)", max: 4, got: 4 },
      { label: "২", max: 5, got: 5 },
    ],
  },
  {
    id: "sub2",
    assignmentId: "a2",
    studentId: "st1",
    version: 1,
    pages: [{ url: "/mock/hw-2-p1.svg", width: 800, height: 1100 }],
    submittedAt: at(-1, 20),
    status: "checking",
    annotations: [],
    marks: [{ label: "প্রমাণ", max: 5, got: null }],
  },
];

export const exams: Exam[] = [
  {
    id: "ex1",
    batchId: "b-9gm-a",
    title: "সাপ্তাহিক MCQ — বীজগাণিতিক রাশি",
    type: "mcq",
    chapterIds: ["ch-alg"],
    startsAt: at(-12, 20),
    durationMin: 20,
    totalMarks: 25,
    negativeMark: 0.25,
  },
  {
    id: "ex2",
    batchId: "b-9gm-a",
    title: "মাসিক পরীক্ষা — অধ্যায় ৩ ও ৬",
    type: "mixed",
    chapterIds: ["ch-alg", "ch-eq"],
    startsAt: at(-6, 10),
    durationMin: 90,
    totalMarks: 50,
  },
  {
    id: "ex3",
    batchId: "b-9gm-a",
    title: "সাপ্তাহিক MCQ — দ্বিঘাত সমীকরণ",
    type: "mcq",
    chapterIds: ["ch-eq"],
    startsAt: at(3, 20),
    durationMin: 8,
    totalMarks: 6,
    negativeMark: 0.25,
    questionIds: ["q7", "q8", "q9", "q10", "q11", "q12"],
  },
  {
    id: "ex4",
    batchId: "b-9hm-a",
    title: "সৃজনশীল — সেট ও ফাংশন",
    type: "cq",
    chapterIds: ["ch-set"],
    startsAt: at(5, 17),
    durationMin: 60,
    totalMarks: 30,
  },
  {
    id: "ex5",
    batchId: "b-9gm-a",
    title: "অনুশীলনী MCQ — অধ্যায় ৩ ও ৬",
    type: "mcq",
    chapterIds: ["ch-alg", "ch-eq"],
    startsAt: minutesFromNow(-3),
    durationMin: 15,
    totalMarks: 12,
    negativeMark: 0.25,
    questionIds: ["q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8", "q9", "q10", "q11", "q12"],
    shuffle: true,
  },
  {
    id: "ex6",
    batchId: "b-9gm-a",
    title: "সৃজনশীল অনুশীলনী — অধ্যায় ৩ ও ৬",
    type: "cq",
    chapterIds: ["ch-alg", "ch-eq"],
    startsAt: minutesFromNow(-10),
    durationMin: 60,
    totalMarks: 20,
    questionIds: ["q13", "q14", "q15", "q16"],
    cqAnswerCount: 2,
  },
  {
    id: "ex7",
    batchId: "b-9gm-a",
    title: "সৃজনশীল — বীজগাণিতিক রাশি ও সমীকরণ",
    type: "cq",
    chapterIds: ["ch-alg", "ch-eq"],
    startsAt: at(-2, 17),
    durationMin: 60,
    totalMarks: 20,
    questionIds: ["q13", "q15"],
    cqAnswerCount: 2,
  },
];

export const examResults: ExamResult[] = [
  {
    examId: "ex1",
    studentId: "st1",
    obtained: 21.5,
    total: 25,
    rank: 4,
    outOf: 38,
    byChapter: [{ chapterId: "ch-alg", obtained: 21.5, total: 25 }],
    publishedAt: at(-12, 21),
  },
  {
    examId: "ex2",
    studentId: "st1",
    obtained: 36,
    total: 50,
    rank: 9,
    outOf: 36,
    byChapter: [
      { chapterId: "ch-alg", obtained: 22, total: 25 },
      { chapterId: "ch-eq", obtained: 14, total: 25 },
    ],
    publishedAt: at(-3, 18),
  },
];

export const payments: Payment[] = [
  { id: "p1", studentId: "st1", courseId: "co-9gm", amount: 800, method: "bkash", trxId: "BK7Q2X9LMA", status: "paid", paidAt: at(-45), period: "নভেম্বর" },
  { id: "p2", studentId: "st1", courseId: "co-9hm", amount: 900, method: "nagad", trxId: "NG4T8Z1QWE", status: "paid", paidAt: at(-30), period: "নভেম্বর" },
  { id: "p3", studentId: "st1", courseId: "co-9gm", amount: 800, method: "bkash", trxId: "BK9P3R2KDL", status: "paid", paidAt: at(-15), period: "ডিসেম্বর" },
  { id: "p4", studentId: "st1", courseId: "co-9hm", amount: 900, method: "bkash", trxId: "BK1M5N7VCX", status: "pending", paidAt: at(0, 9), period: "ডিসেম্বর" },
];

export const notices: Notice[] = [
  { id: "n1", title: "মাসিক পরীক্ষার রেজাল্ট প্রকাশিত", body: "অধ্যায় ৩ ও ৬ এর মাসিক পরীক্ষার রেজাল্ট এখন দেখা যাচ্ছে।", createdAt: at(-3, 18) },
  { id: "n2", title: "শনিবার অতিরিক্ত ক্লাস", body: "এই শনিবার সকাল ১০টায় দ্বিঘাত সমীকরণের অতিরিক্ত ক্লাস হবে।", createdAt: at(-1, 12), batchId: "b-9gm-a" },
];

/* ---------- Teacher-side mock data (teacher t1 teaches batch b-9gm-a) ---------- */

export const teacherMe = teachers[0];

export const students: Student[] = [
  me,
  { id: "st2", name: "আরিফ হোসেন", phone: "01822222222", classId: "c9" },
  { id: "st3", name: "তাসনিম আক্তার", phone: "01833333333", classId: "c9" },
  { id: "st4", name: "সাকিব আল মামুন", phone: "01844444444", classId: "c9" },
  { id: "st5", name: "মারিয়া ইসলাম", phone: "01855555555", classId: "c9" },
  { id: "st6", name: "রাফি আহমেদ", phone: "01866666666", classId: "c9" },
  { id: "st7", name: "ফারহানা ইয়াসমিন", phone: "01877777777", classId: "c9" },
];

/** Which students sit in which batch (besides `me`, who has real enrollments above). */
export const batchStudents: Record<string, string[]> = {
  "b-9gm-a": ["st1", "st2", "st3", "st4", "st5", "st6", "st7"],
  "b-9hm-a": ["st1", "st3", "st5"],
};

const p1 = { url: "/mock/hw-1-p1.svg", width: 800, height: 1100 };
const p2 = { url: "/mock/hw-1-p2.svg", width: 800, height: 1100 };
const t1 = { url: "/mock/hw-2-p1.svg", width: 800, height: 1100 };

submissions.push(
  // a1: two more checked, one still waiting
  {
    id: "sub-a1-st2", assignmentId: "a1", studentId: "st2", version: 1, pages: [p1, p2],
    submittedAt: at(-4, 18), status: "returned", checkedAt: at(-2, 12), annotations: [],
    marks: [{ label: "১(ক)", max: 2, got: 2 }, { label: "১(খ)", max: 4, got: 4 }, { label: "১(গ)", max: 4, got: 3 }, { label: "২", max: 5, got: 4 }],
  },
  {
    id: "sub-a1-st3", assignmentId: "a1", studentId: "st3", version: 1, pages: [p1, p2],
    submittedAt: at(-3, 22), status: "returned", checkedAt: at(-2, 13), annotations: [],
    marks: [{ label: "১(ক)", max: 2, got: 1 }, { label: "১(খ)", max: 4, got: 2 }, { label: "১(গ)", max: 4, got: 2 }, { label: "২", max: 5, got: 3 }],
  },
  {
    id: "sub-a1-st4", assignmentId: "a1", studentId: "st4", version: 1, pages: [p1, p2],
    submittedAt: at(-2, 9), status: "submitted", annotations: [],
    marks: [{ label: "১(ক)", max: 2, got: null }, { label: "১(খ)", max: 4, got: null }, { label: "১(গ)", max: 4, got: null }, { label: "২", max: 5, got: null }],
  },
  // a2: several waiting for the teacher
  ...["st2", "st3", "st5", "st6"].map((sid, i) => ({
    id: `sub-a2-${sid}`, assignmentId: "a2", studentId: sid, version: 1, pages: [t1],
    submittedAt: at(-2 + i * 0.3, 19 + i), status: "submitted" as const, annotations: [],
    marks: [{ label: "প্রমাণ", max: 5, got: null }],
  })),
);

/** Saved remarks a teacher can drop onto a page or a part with one click. */
export const commentBank = [
  "চিহ্ন ভুল",
  "সূত্র ভুল",
  "হিসাবে ভুল",
  "ধাপ বাদ পড়েছে",
  "চিত্র আঁকা হয়নি",
  "একক লেখা হয়নি",
  "চমৎকার!",
  "আরও পরিষ্কার করে লেখো",
];

/* ---------- Admin-side mock data ---------- */

/** Payments from other students over the last six months, for revenue reports. */
const methods: Payment["method"][] = ["bkash", "bkash", "nagad", "bkash", "rocket", "cash"];
for (let m = 5; m >= 0; m--) {
  students.slice(1).forEach((s, i) => {
    if ((m + i) % 4 === 3) return; // some months missing, so the chart isn't flat
    const courseId = i % 3 === 0 ? "co-9hm" : "co-9gm";
    payments.push({
      id: `pa-${m}-${s.id}`,
      studentId: s.id,
      courseId,
      amount: courseId === "co-9hm" ? 900 : 800,
      method: methods[(i + m) % methods.length],
      trxId: `${["BK", "NG", "RK"][i % 3]}${(m * 7919 + i * 104729).toString(36).toUpperCase().padStart(8, "X")}`,
      status: "paid",
      paidAt: at(-m * 30 - i, 11),
    });
  });
}
payments.push(
  { id: "pa-pend-1", studentId: "st6", courseId: "co-9gm", amount: 800, method: "bkash", trxId: "BK8H2J4K6L", status: "pending", paidAt: at(0, 8), period: "ডিসেম্বর" },
  { id: "pa-pend-2", studentId: "st7", courseId: "co-8m", amount: 3500, method: "nagad", trxId: "NG3F5G7H9J", status: "pending", paidAt: at(-1, 21) },
);

/** Number the admin's manual-payment instructions show to students. */
export const paymentAccounts = [
  { method: "bKash (Personal)", number: "01XXXXXXXXX" },
  { method: "Nagad (Personal)", number: "01XXXXXXXXX" },
];
