"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Badge, PageHeader, ProgressBar } from "@/components/dashboard/ui";
import { bn, fmtDateTime, relDay } from "@/lib/format";
import { courseOfBatch, teacherAssignments } from "@/lib/mock/queries";
import { useAssignmentsVersion, useSubmissions } from "@/lib/mock/store";

export default function TeacherHomework() {
  const subs = useSubmissions();
  useAssignmentsVersion();
  const list = teacherAssignments(subs);
  return (
    <>
      <PageHeader
        title="হোমওয়ার্ক"
        subtitle="দেওয়া হোমওয়ার্ক, কতজন জমা দিয়েছে আর কতগুলো দেখা বাকি"
        action={
          <Link href="/teacher/homework/new" className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
            <Plus className="h-4 w-4" /> নতুন হোমওয়ার্ক
          </Link>
        }
      />
      <div className="grid gap-4 md:grid-cols-2">
        {list.map((h) => (
          <Link
            key={h.assignment.id}
            href={`/teacher/homework/${h.assignment.id}`}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-gray-900">{h.assignment.title}</p>
                <p className="text-sm text-gray-500">{courseOfBatch(h.assignment.batchId).title}</p>
              </div>
              {h.toCheck > 0 ? <Badge tone="orange">{bn(h.toCheck)}টা দেখা বাকি</Badge> : <Badge tone="green">সব দেখা হয়েছে</Badge>}
            </div>
            <div className="mt-4">
              <div className="mb-1 flex justify-between text-sm text-gray-600">
                <span>
                  জমা দিয়েছে {bn(h.submitted)}/{bn(h.total)} জন
                </span>
                <span>শেষ সময় {relDay(h.assignment.dueAt)}</span>
              </div>
              <ProgressBar value={(h.submitted / Math.max(1, h.total)) * 100} />
            </div>
            <p className="mt-3 text-xs text-gray-400">{fmtDateTime(h.assignment.dueAt)}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
