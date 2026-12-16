"use client";

import { Badge, Card, PageHeader } from "@/components/dashboard/ui";
import { bn, fmtDateTime, relDay } from "@/lib/format";
import { exams } from "@/lib/mock/data";
import { courseOfBatch, examTypeLabel, teacherBatches } from "@/lib/mock/queries";

export default function TeacherExams() {
  const ids = teacherBatches().map((b) => b.id);
  const list = exams.filter((e) => ids.includes(e.batchId)).sort((a, b) => b.startsAt.localeCompare(a.startsAt));
  return (
    <>
      <PageHeader title="পরীক্ষা" subtitle="প্রশ্ন ব্যাংক থেকে পরীক্ষা বানানো আর CQ খাতা দেখা ধাপ ১ঘ-তে যোগ হবে" />
      <Card>
        <ul className="divide-y">
          {list.map((e) => (
            <li key={e.id} className="flex flex-wrap items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-gray-900">{e.title}</p>
                <p className="text-sm text-gray-500">
                  {courseOfBatch(e.batchId).title} · {fmtDateTime(e.startsAt)} · {bn(e.durationMin)} মিনিট · {bn(e.totalMarks)} নম্বর
                </p>
              </div>
              <Badge tone="purple">{examTypeLabel[e.type]}</Badge>
              <Badge>{relDay(e.startsAt)}</Badge>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
