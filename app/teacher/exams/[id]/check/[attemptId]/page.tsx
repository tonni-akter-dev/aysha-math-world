"use client";

import { use } from "react";
import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import CheckWorkspace, { type CheckAction, type CheckResult } from "@/components/marking/CheckWorkspace";
import QuestionView from "@/components/exam/QuestionView";
import { cqScore, isWritten, paper, paperTotal } from "@/lib/exam";
import { bn, fmtDateTime } from "@/lib/format";
import { checkQueueFor } from "@/lib/mock/exam-queries";
import { getExam, getStudent } from "@/lib/mock/queries";
import { upsertAttempt, useAttempts, useQuestions } from "@/lib/mock/store";

export default function CheckExamScript({ params }: { params: Promise<{ id: string; attemptId: string }> }) {
  const { id, attemptId } = use(params);
  const router = useRouter();
  const attempts = useAttempts();
  const bank = useQuestions();
  const e = getExam(id);
  const a = attempts.find((x) => x.id === attemptId && x.examId === id);
  if (!e || !a) notFound();

  const written = paper(e, (q) => bank.find((x) => x.id === q)).filter(isWritten);
  const queue = checkQueueFor(e.id, attempts);
  const next = queue.find((x) => x.id !== a.id);
  const remaining = queue.filter((x) => x.id !== a.id).length;

  const onSave = (action: CheckAction, r: CheckResult) => {
    upsertAttempt({
      ...a,
      status: action === "publish" ? "returned" : "checking",
      marks: r.marks,
      teacherComment: r.comment,
      annotations: r.annotations,
      checkedAt: action === "publish" ? new Date().toISOString() : a.checkedAt,
    });
    if (action === "publish") router.push(next ? `/teacher/exams/${e.id}/check/${next.id}` : `/teacher/exams/${e.id}`);
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href={`/teacher/exams/${e.id}`} className="text-sm text-blue-600 hover:underline">
            ← {e.title}
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">{getStudent(a.studentId).name}</h1>
          <p className="text-gray-500">জমা {a.submittedAt ? fmtDateTime(a.submittedAt) : "—"} · {bn(a.pages.length)} পাতা</p>
        </div>
        {remaining > 0 && <span className="text-sm text-gray-500">আরও {bn(remaining)}টা খাতা বাকি</span>}
      </div>

      <details className="mb-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <summary className="cursor-pointer font-medium text-gray-900">প্রশ্ন আর নম্বর বণ্টন দেখো</summary>
        <ol className="mt-4 space-y-5">
          {written.map((q, i) => (
            <li key={q.id}>
              <QuestionView q={q} number={i + 1} reveal />
            </li>
          ))}
        </ol>
      </details>

      <CheckWorkspace
        key={a.id}
        pages={a.pages}
        annotations={a.annotations}
        marks={a.marks}
        comment={a.teacherComment}
        onSave={onSave}
        hasNext={!!next}
        allowResubmit={false}
        total={(m) => ({ got: cqScore(e, m), max: paperTotal(e, written) })}
        totalNote={e.cqAnswerCount ? `যেকোনো ${bn(e.cqAnswerCount)}টি সৃজনশীলের মধ্যে সবচেয়ে বেশি নম্বরের ${bn(e.cqAnswerCount)}টি গণনা হবে। যে প্রশ্নের উত্তর দেয়নি সেখানে ০ দাও।` : undefined}
      />
    </>
  );
}
