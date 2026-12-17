"use client";

import Link from "next/link";
import { PenLine } from "lucide-react";
import { Badge, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { bn, fmtDateTime } from "@/lib/format";
import { checkQueue, courseOfBatch } from "@/lib/mock/queries";
import { useSubmissions } from "@/lib/mock/store";

export default function CheckQueue() {
  const subs = useSubmissions();
  const queue = checkQueue(subs);
  return (
    <>
      <PageHeader title="খাতা দেখা" subtitle="আগে জমা দেওয়া খাতা আগে — একটা শেষ করলে পরেরটা নিজে থেকে খুলবে" />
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
