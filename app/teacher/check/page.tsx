"use client";

import Link from "next/link";
import { PenLine } from "lucide-react";
import { Badge, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { bn, fmtDateTime } from "@/lib/format";
import { checkQueueFor, examsForBatches } from "@/lib/mock/exam-queries";
import { checkQueue, courseOfBatch, teacherBatches } from "@/lib/mock/queries";
import { useAttempts, useSubmissions } from "@/lib/mock/store";

export default function CheckQueue() {
  const subs = useSubmissions();
  const queue = checkQueue(subs);
  const attempts = useAttempts();
  const examScripts = examsForBatches(teacherBatches().map((b) => b.id))
    .map((e) => ({ exam: e, queue: checkQueueFor(e.id, attempts) }))
    .filter((x) => x.queue.length);
  return (
    <>
      <PageHeader title="খাতা দেখা" subtitle="আগে জমা দেওয়া খাতা আগে — একটা শেষ করলে পরেরটা নিজে থেকে খুলবে" />
      {examScripts.length > 0 && (
        <div className="mb-6 space-y-2">
          <h2 className="font-semibold text-gray-900">পরীক্ষার খাতা</h2>
          {examScripts.map(({ exam: e, queue: q }) => (
            <Link
              key={e.id}
              href={`/teacher/exams/${e.id}/check/${q[0].id}`}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-orange-100 bg-orange-50 px-5 py-4 hover:bg-orange-100"
            >
              <span className="min-w-0 flex-1 font-medium text-gray-900">{e.title}</span>
              <Badge tone="orange">{bn(q.length)}টা খাতা বাকি</Badge>
              <span className="rounded-lg bg-orange-600 px-3 py-1.5 text-sm font-medium text-white">দেখা শুরু করো</span>
            </Link>
          ))}
          <h2 className="pt-4 font-semibold text-gray-900">হোমওয়ার্ক</h2>
        </div>
      )}
      <div className="overflow-hidden rounded-2xl border bg-white">
        {queue.length === 0 ? (
          <EmptyState icon={PenLine} text="সব খাতা দেখা হয়ে গেছে" />
        ) : (
          <ul className="divide-y">
            {queue.map(({ submission: s, assignment: a, student }) => {
              const late = new Date(s.submittedAt) > new Date(a.dueAt);
              return (
                <li key={s.id}>
                  <Link href={`/teacher/check/${s.id}`} className="flex flex-wrap items-center gap-3 px-5 py-4 hover:bg-gray-50">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-gray-900">
                        {student.name}
                        {s.version > 1 && <span className="ml-2 text-xs text-purple-600">আবার জমা (v{bn(s.version)})</span>}
                      </p>
                      <p className="text-sm text-gray-500">
                        {a.title} · {courseOfBatch(a.batchId).title}
                      </p>
                    </div>
                    <span className="text-sm text-gray-500">{fmtDateTime(s.submittedAt)}</span>
                    {late && <Badge tone="red">দেরিতে</Badge>}
                    <span className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white">দেখো</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
