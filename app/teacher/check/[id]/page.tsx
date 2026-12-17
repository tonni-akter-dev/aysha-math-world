"use client";

import { use, useMemo } from "react";
import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import { Badge } from "@/components/dashboard/ui";
import CheckWorkspace, { type CheckAction, type CheckResult } from "@/components/marking/CheckWorkspace";
import { bn, fmtDateTime } from "@/lib/format";
import { checkQueue, getAssignment, getStudent } from "@/lib/mock/queries";
import { upsertSubmission, useSubmissions } from "@/lib/mock/store";

export default function CheckSubmission({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const subs = useSubmissions();
  const sub = subs.find((s) => s.id === id);
  const queue = useMemo(() => checkQueue(subs), [subs]);
  if (!sub) notFound();

  const a = getAssignment(sub.assignmentId)!;
  const student = getStudent(sub.studentId);
  const late = new Date(sub.submittedAt) > new Date(a.dueAt);
  const nextInQueue = queue.find((q) => q.submission.id !== sub.id);

  const onSave = (action: CheckAction, r: CheckResult) => {
    const status = action === "draft" ? "checking" : action === "publish" ? "returned" : "resubmit";
    upsertSubmission({
      ...sub,
      status,
      marks: r.marks,
      teacherComment: r.comment,
      annotations: r.annotations,
      checkedAt: action === "draft" ? sub.checkedAt : new Date().toISOString(),
    });
    if (action !== "draft") router.push(nextInQueue ? `/teacher/check/${nextInQueue.submission.id}` : "/teacher/check");
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/teacher/check" className="text-sm text-blue-600 hover:underline">
            ← খাতা দেখার তালিকা
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">{student.name}</h1>
          <p className="text-gray-500">
            {a.title} · জমা {fmtDateTime(sub.submittedAt)} {late && <Badge tone="red">দেরিতে</Badge>}
            {sub.version > 1 && <span className="ml-2 text-purple-600">আবার জমা (v{bn(sub.version)})</span>}
          </p>
        </div>
        {nextInQueue && (
          <span className="text-sm text-gray-500">আরও {bn(queue.length - (queue.some((q) => q.submission.id === sub.id) ? 1 : 0))}টা খাতা বাকি</span>
        )}
      </div>
      <CheckWorkspace
        key={sub.id}
        pages={sub.pages}
        annotations={sub.annotations}
        marks={sub.marks}
        comment={sub.teacherComment}
        onSave={onSave}
        hasNext={!!nextInQueue}
      />
    </>
  );
}
