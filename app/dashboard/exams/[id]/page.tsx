"use client";

import { use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, CalendarClock, CheckCircle2, Clock, FileText, ListChecks, Send, Timer, Trophy } from "lucide-react";
import { Badge, Card, Modal, PageHeader } from "@/components/dashboard/ui";
import QuestionView from "@/components/exam/QuestionView";
import MarkedWork from "@/components/homework/MarkedWork";
import PageUploader, { type UploadPage } from "@/components/homework/PageUploader";
import {
  attemptScore,
  cqMarkTemplate,
  cqScore,
  examWindow,
  isWritten,
  paper,
  paperTotal,
  secondsLeft,
  shuffledMcqs,
} from "@/lib/exam";
import { bn, fmtDateTime, relDay } from "@/lib/format";
import { me } from "@/lib/mock/data";
import { examRows } from "@/lib/mock/exam-queries";
import { courseOfBatch, examTypeLabel, getExam, myBatchIds } from "@/lib/mock/queries";
import { upsertAttempt, useAttempts, useExamsVersion, useQuestions } from "@/lib/mock/store";
import type { Exam, ExamAttempt, McqQuestion, Question } from "@/lib/types";


const storeKey = (examId: string) => `amw.attempt.${examId}`;

function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

export default function TakeExam({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  useExamsVersion();
  const bank = useQuestions();
  const attempts = useAttempts();
  const now = useNow();
  const e = getExam(id);

  // Bring back an exam in progress after a reload (the mock store lives in memory).
  useEffect(() => {
    if (!e || attempts.some((a) => a.examId === e.id && a.studentId === me.id)) return;
    try {
      const saved = localStorage.getItem(storeKey(e.id));
      if (saved) upsertAttempt(JSON.parse(saved));
    } catch {}
  }, [e, attempts]);

  if (!e || !myBatchIds().includes(e.batchId)) notFound();
  const qs = paper(e, (q) => bank.find((x) => x.id === q));
  const attempt = attempts.find((a) => a.examId === e.id && a.studentId === me.id);
  const w = examWindow(e, now);

  if (attempt?.status === "in_progress" && w === "live") return <Sitting exam={e} qs={qs} attempt={attempt} now={now} />;
  if (attempt) return <Result exam={e} qs={qs} attempt={attempt} attempts={attempts} bank={bank} />;
  return <Lobby exam={e} qs={qs} window={w} now={now} />;
}

/* ---------- Before the exam ---------- */

function Lobby({ exam: e, qs, window: w, now }: { exam: Exam; qs: Question[]; window: ReturnType<typeof examWindow>; now: number }) {
  const mcqs = qs.filter((q) => q.type === "mcq").length;
  const written = qs.filter(isWritten).length;
  const start = () => {
    const a: ExamAttempt = {
      id: `att-${e.id}-${me.id}`,
      examId: e.id,
      studentId: me.id,
      startedAt: new Date().toISOString(),
      mcqAnswers: {},
      pages: [],
      status: "in_progress",
      annotations: [],
      marks: cqMarkTemplate(qs.filter(isWritten)),
    };
    upsertAttempt(a);
  };
  const toStart = Math.max(0, Math.floor((new Date(e.startsAt).getTime() - now) / 1000));

  return (
    <>
      <PageHeader back={{ href: "/dashboard/exams", label: "পরীক্ষা" }} title={e.title} subtitle={courseOfBatch(e.batchId).title} />
      <div className="mx-auto max-w-2xl">
        <Card>
          <div className="grid grid-cols-3 gap-3 text-center">
            <Info icon={Timer} label="সময়" value={`${bn(e.durationMin)} মিনিট`} />
            <Info icon={Trophy} label="পূর্ণমান" value={bn(e.totalMarks)} />
            <Info icon={ListChecks} label="ধরন" value={examTypeLabel[e.type]} />
          </div>
          <ul className="mt-6 space-y-2 text-gray-700">
            {mcqs > 0 && <Rule>{bn(mcqs)}টি MCQ। উত্তর বেছে নিলেই সেভ হয়ে যায়, সময় শেষের আগে বদলাতে পারবে।</Rule>}
            {e.negativeMark && <Rule>প্রতিটি ভুল উত্তরে {bn(e.negativeMark)} নম্বর কাটা যাবে। না জানলে ফাঁকা রাখো।</Rule>}
            {written > 0 && (
              <Rule>
                {bn(written)}টি লিখিত প্রশ্ন{e.cqAnswerCount ? `, যেকোনো ${bn(e.cqAnswerCount)}টির উত্তর দাও` : ""}। খাতায় লিখে প্রতিটি পাতার ছবি তুলে জমা দেবে।
              </Rule>
            )}
            <Rule>সময় শেষ হলে যা দিয়েছো তা নিজে থেকেই জমা হয়ে যাবে।</Rule>
            <Rule>পেজ রিলোড হলেও উত্তর হারাবে না।</Rule>
          </ul>
          {w === "live" ? (
            <button onClick={start} className="mt-6 w-full rounded-xl bg-blue-600 py-3.5 text-lg font-semibold text-white hover:bg-blue-700">
              পরীক্ষা শুরু করো
            </button>
          ) : w === "upcoming" ? (
            <div className="mt-6 rounded-xl bg-purple-50 p-4 text-center text-purple-800">
              <CalendarClock className="mx-auto mb-1 h-6 w-6" />
              পরীক্ষা শুরু হবে {fmtDateTime(e.startsAt)} ({relDay(e.startsAt)})
              {toStart < 3600 && <p className="mt-1 text-2xl font-bold">{clock(toStart)}</p>}
            </div>
          ) : (
            <div className="mt-6 rounded-xl bg-gray-100 p-4 text-center text-gray-700">
              পরীক্ষার সময় শেষ। তুমি এই পরীক্ষায় অংশ নাওনি।
              {qs.length > 0 && <p className="mt-1 text-sm">নিচে প্রশ্ন আর সঠিক উত্তর দেখে নাও।</p>}
            </div>
          )}
        </Card>
        {w === "ended" && qs.length > 0 && (
          <Card title="প্রশ্ন ও সমাধান" className="mt-6">
            <Paper qs={qs} reveal />
          </Card>
        )}
      </div>
    </>
  );
}

/* ---------- During the exam ---------- */

function Sitting({ exam: e, qs, attempt, now }: { exam: Exam; qs: Question[]; attempt: ExamAttempt; now: number }) {
  const mcqs = useMemo(() => {
    const list = qs.filter((q): q is McqQuestion => q.type === "mcq");
    return e.shuffle ? shuffledMcqs(list, attempt.id) : list;
  }, [qs, e.shuffle, attempt.id]);
  const written = qs.filter(isWritten);
  const [pages, setPages] = useState<UploadPage[]>(attempt.pages.map((p) => ({ ...p, bytes: 0 })));
  const [confirm, setConfirm] = useState(false);
  const left = secondsLeft(e, now);
  const answered = mcqs.filter((q) => attempt.mcqAnswers[q.id] !== undefined && attempt.mcqAnswers[q.id] !== null).length;
  const submitted = useRef(false);

  const save = useCallback(
    (a: ExamAttempt) => {
      upsertAttempt(a);
      try {
        if (a.status === "in_progress") localStorage.setItem(storeKey(e.id), JSON.stringify(a));
        else localStorage.removeItem(storeKey(e.id));
      } catch {
        // Large photos can overflow localStorage; the answers stay in memory.
      }
    },
    [e.id],
  );

  const choose = (qid: string, i: number) => save({ ...attempt, mcqAnswers: { ...attempt.mcqAnswers, [qid]: attempt.mcqAnswers[qid] === i ? null : i } });
  const setScript = (p: UploadPage[]) => {
    setPages(p);
    save({ ...attempt, pages: p.map(({ url, width, height }) => ({ url, width, height })) });
  };
  const submit = useCallback(() => {
    if (submitted.current) return;
    submitted.current = true;
    save({ ...attempt, status: "submitted", submittedAt: new Date().toISOString() });
  }, [attempt, save]);

  useEffect(() => {
    if (left === 0) submit();
  }, [left, submit]);

  const urgent = left < 300;

  return (
    <>
      <div className="sticky top-16 z-20 -mx-4 mb-6 border-b bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <p className="min-w-0 flex-1 truncate font-semibold text-gray-900">{e.title}</p>
          {mcqs.length > 0 && (
            <span className="text-sm text-gray-500">
              উত্তর {bn(answered)}/{bn(mcqs.length)}
            </span>
          )}
          <span className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-lg font-bold ${urgent ? "animate-pulse bg-red-50 text-red-600" : "bg-blue-50 text-blue-700"}`}>
            <Clock className="h-5 w-5" /> {clock(left)}
          </span>
          <button onClick={() => setConfirm(true)} className="flex items-center gap-1.5 rounded-lg bg-green-600 px-4 py-2 font-medium text-white hover:bg-green-700">
            <Send className="h-4 w-4" /> জমা দাও
          </button>
        </div>
        {mcqs.length > 0 && (
          <div className="mt-2 flex gap-1 overflow-x-auto pb-1">
            {mcqs.map((q, i) => {
              const done = attempt.mcqAnswers[q.id] !== undefined && attempt.mcqAnswers[q.id] !== null;
              return (
                <a
                  key={q.id}
                  href={`#q-${q.id}`}
                  className={`flex h-7 min-w-7 items-center justify-center rounded-md text-xs font-semibold ${done ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"}`}
                >
                  {bn(i + 1)}
                </a>
              );
            })}
          </div>
        )}
      </div>

      <div className="mx-auto max-w-3xl space-y-4">
        {mcqs.length > 0 && (
          <>
            <h2 className="text-lg font-semibold text-gray-900">বহুনির্বাচনী (MCQ)</h2>
            {mcqs.map((q, i) => {
              const showPassage = !q.groupId || mcqs[i - 1]?.groupId !== q.groupId;
              return (
                <Card key={q.id}>
                  <div id={`q-${q.id}`} className="scroll-mt-40">
                    <QuestionView q={q} number={i + 1} selected={attempt.mcqAnswers[q.id]} onSelect={(o) => choose(q.id, o)} showPassage={showPassage} />
                  </div>
                </Card>
              );
            })}
          </>
        )}

        {written.length > 0 && (
          <>
            <h2 className="pt-4 text-lg font-semibold text-gray-900">
              সৃজনশীল ও লিখিত {e.cqAnswerCount && <span className="text-base font-normal text-gray-500">(যেকোনো {bn(e.cqAnswerCount)}টির উত্তর দাও)</span>}
            </h2>
            {written.map((q, i) => (
              <Card key={q.id}>
                <QuestionView q={q} number={i + 1} />
              </Card>
            ))}
            <Card title="উত্তরপত্রের ছবি">
              <p className="mb-3 text-sm text-gray-600">খাতার প্রতিটি পাতা আলাদা করে, ভালো আলোয় সোজা করে ছবি তোলো। প্রতিটা উত্তরের উপর প্রশ্ন নম্বর লিখো, যেমন ১(ক)।</p>
              <PageUploader pages={pages} onChange={setScript} />
            </Card>
          </>
        )}

        <button onClick={() => setConfirm(true)} className="w-full rounded-xl bg-green-600 py-3.5 text-lg font-semibold text-white hover:bg-green-700">
          পরীক্ষা জমা দাও
        </button>
      </div>

      <Modal title="জমা দেবে?" open={confirm} onClose={() => setConfirm(false)}>
        <div className="space-y-2 text-gray-700">
          {mcqs.length > 0 && (
            <p>
              MCQ: {bn(answered)}টির উত্তর দিয়েছো, {bn(mcqs.length - answered)}টি ফাঁকা।
            </p>
          )}
          {written.length > 0 && (
            <p className={pages.length ? "" : "flex items-center gap-1.5 text-red-600"}>
              {!pages.length && <AlertTriangle className="h-4 w-4" />}
              উত্তরপত্র: {bn(pages.length)} পাতা {pages.length ? "যোগ হয়েছে" : "— কোনো ছবি দাওনি!"}
            </p>
          )}
          <p className="text-sm text-gray-500">জমা দেওয়ার পর আর বদলানো যাবে না। সময় বাকি {clock(left)}।</p>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={() => setConfirm(false)} className="rounded-lg px-4 py-2 text-gray-600 hover:bg-gray-100">
            ফিরে যাও
          </button>
          <button onClick={submit} className="rounded-lg bg-green-600 px-4 py-2 font-medium text-white hover:bg-green-700">
            হ্যাঁ, জমা দাও
          </button>
        </div>
      </Modal>
    </>
  );
}

/* ---------- After the exam ---------- */

function Result({
  exam: e,
  qs,
  attempt: a,
  attempts,
  bank,
}: {
  exam: Exam;
  qs: Question[];
  attempt: ExamAttempt;
  attempts: ExamAttempt[];
  bank: Question[];
}) {
  const score = attemptScore(e, a, qs);
  const { rankOf, ranked } = examRows(e, attempts, bank);
  const rank = rankOf(me.id);
  const mcqs = qs.filter((q): q is McqQuestion => q.type === "mcq");
  const ordered = e.shuffle ? shuffledMcqs(mcqs, a.id) : mcqs;
  const written = qs.filter(isWritten);
  const [tab, setTab] = useState<"mcq" | "cq">(mcqs.length ? "mcq" : "cq");

  return (
    <>
      <PageHeader back={{ href: "/dashboard/exams", label: "পরীক্ষা" }} title={e.title} subtitle={`জমা দিয়েছো ${a.submittedAt ? fmtDateTime(a.submittedAt) : ""}`} />

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-linear-to-br from-blue-600 to-indigo-600 p-6 text-white md:col-span-1">
          <p className="text-blue-100">{score.pending ? "এখন পর্যন্ত নম্বর" : "তোমার নম্বর"}</p>
          <p className="mt-1 text-5xl font-bold">
            {bn(score.total)}
            <span className="text-2xl font-medium text-blue-200">/{bn(e.totalMarks)}</span>
          </p>
          {rank && <p className="mt-2 text-blue-100">মেধাক্রম {bn(rank)} ({bn(ranked)} জনের মধ্যে)</p>}
          {score.pending && <p className="mt-2 text-sm text-blue-100">সৃজনশীলের খাতা দেখা হলে পুরো নম্বর আসবে</p>}
        </div>
        {score.mcq && (
          <div className="grid grid-cols-3 gap-3 md:col-span-2">
            <Info icon={CheckCircle2} label="সঠিক" value={bn(score.mcq.correct)} tone="text-green-600" />
            <Info icon={AlertTriangle} label="ভুল" value={bn(score.mcq.wrong)} tone="text-red-600" />
            <Info icon={FileText} label="ফাঁকা" value={bn(score.mcq.skipped)} tone="text-gray-500" />
            <p className="col-span-3 text-sm text-gray-500">
              MCQ-তে পেয়েছো {bn(score.mcq.score)}
              {e.negativeMark ? ` (ভুলের জন্য ${bn(score.mcq.wrong * e.negativeMark)} কাটা)` : ""}
            </p>
          </div>
        )}
      </div>

      {mcqs.length > 0 && written.length > 0 && (
        <div className="mb-4 flex gap-2">
          <TabBtn on={tab === "mcq"} onClick={() => setTab("mcq")}>
            MCQ সমাধান
          </TabBtn>
          <TabBtn on={tab === "cq"} onClick={() => setTab("cq")}>
            সৃজনশীল খাতা
          </TabBtn>
        </div>
      )}

      {tab === "mcq" && mcqs.length > 0 && (
        <div className="space-y-4">
          {ordered.map((q, i) => (
            <Card key={q.id}>
              <QuestionView q={q} number={i + 1} selected={a.mcqAnswers[q.id]} reveal />
              {(a.mcqAnswers[q.id] === undefined || a.mcqAnswers[q.id] === null) && <Badge>উত্তর দাওনি</Badge>}
            </Card>
          ))}
        </div>
      )}

      {tab === "cq" && written.length > 0 && (
        <>
          {a.status === "returned" ? (
            <MarkedWork
              sub={a}
              total={{ got: cqScore(e, a.marks), max: paperTotal(e, written) }}
              note={e.cqAnswerCount ? `সবচেয়ে বেশি নম্বরের ${bn(e.cqAnswerCount)}টি প্রশ্ন গণনা হয়েছে` : undefined}
            />
          ) : (
            <Card>
              <div className="py-6 text-center">
                <Clock className="mx-auto h-10 w-10 text-blue-500" />
                <p className="mt-2 font-medium text-gray-900">শিক্ষক তোমার খাতা দেখছেন</p>
                <p className="text-sm text-gray-500">{bn(a.pages.length)} পাতা জমা হয়েছে। নম্বর দিলে এখানে দাগসহ খাতা দেখতে পাবে।</p>
              </div>
            </Card>
          )}
        </>
      )}

      <p className="mt-6 text-center text-sm text-gray-500">
        <Link href="/dashboard/exams" className="text-blue-600 hover:underline">
          সব পরীক্ষা
        </Link>
      </p>
    </>
  );
}

/* ---------- Bits ---------- */

function Paper({ qs, reveal }: { qs: Question[]; reveal?: boolean }) {
  let m = 0;
  let w = 0;
  return (
    <ol className="space-y-6">
      {qs.map((q) => (
        <li key={q.id}>
          <QuestionView q={q} number={q.type === "mcq" ? ++m : ++w} reveal={reveal} selected={reveal && q.type === "mcq" ? q.answer : undefined} />
        </li>
      ))}
    </ol>
  );
}

function Info({ icon: Icon, label, value, tone = "text-blue-600" }: { icon: typeof Timer; label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-xl bg-gray-50 p-3 text-center">
      <Icon className={`mx-auto h-5 w-5 ${tone}`} />
      <p className="mt-1 text-xs text-gray-500">{label}</p>
      <p className="font-semibold text-gray-900">{value}</p>
    </div>
  );
}

function Rule({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2">
      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-blue-500" />
      <span>{children}</span>
    </li>
  );
}

function TabBtn({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`rounded-lg px-4 py-2 text-sm font-medium ${on ? "bg-blue-600 text-white" : "bg-white text-gray-700 hover:bg-gray-100"}`}>
      {children}
    </button>
  );
}

function clock(s: number) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const two = (n: number) => bn(String(n).padStart(2, "0"));
  return h ? `${bn(h)}:${two(m)}:${two(sec)}` : `${two(m)}:${two(sec)}`;
}
