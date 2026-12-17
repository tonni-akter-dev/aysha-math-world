"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ClipboardCheck, Library, Plus } from "lucide-react";
import { Badge, Card, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { examWindow } from "@/lib/exam";
import { bn, fmtDateTime, relDay } from "@/lib/format";
import { checkQueueFor, examsForBatches } from "@/lib/mock/exam-queries";
import { courseOfBatch, examTypeLabel, teacherBatches } from "@/lib/mock/queries";
import { useAttempts, useExamsVersion } from "@/lib/mock/store";

export default function TeacherExams() {
  useExamsVersion();
  const attempts = useAttempts();
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const t = setInterval(tick, 30_000);
    return () => clearInterval(t);
  }, []);
  const list = examsForBatches(teacherBatches().map((b) => b.id)).sort((a, b) => b.startsAt.localeCompare(a.startsAt));

  return (
    <>
      <PageHeader
        title="পরীক্ষা"
        subtitle="প্রশ্ন ব্যাংক থেকে পরীক্ষা বানাও, সৃজনশীলের খাতা দেখো"
        action={
          <div className="flex gap-2">
            <Link href="/teacher/questions" className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 font-medium text-gray-700 hover:bg-gray-50">
              <Library className="h-5 w-5" /> প্রশ্ন ব্যাংক
            </Link>
            <Link href="/teacher/exams/new" className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 font-medium text-white hover:bg-blue-700">
              <Plus className="h-5 w-5" /> নতুন পরীক্ষা
            </Link>
          </div>
        }
      />
      <Card>
        {list.length === 0 ? (
          <EmptyState icon={ClipboardCheck} text="এখনো কোনো পরীক্ষা নেই" />
        ) : (
          <ul className="divide-y">
            {list.map((e) => {
              const w = now ? examWindow(e, now) : "upcoming";
              const toCheck = checkQueueFor(e.id, attempts).length;
              const sat = attempts.filter((a) => a.examId === e.id && a.status !== "in_progress").length;
              return (
                <li key={e.id}>
                  <Link href={`/teacher/exams/${e.id}`} className="-mx-2 flex flex-wrap items-center gap-3 rounded-lg px-2 py-3 hover:bg-gray-50">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-gray-900">{e.title}</p>
                      <p className="text-sm text-gray-500">
                        {courseOfBatch(e.batchId).title} · {fmtDateTime(e.startsAt)} · {bn(e.durationMin)} মিনিট · {bn(e.totalMarks)} নম্বর
                      </p>
                    </div>
                    <Badge tone="purple">{examTypeLabel[e.type]}</Badge>
                    {w === "live" && <Badge tone="green">এখন চলছে</Badge>}
                    {w === "upcoming" && <Badge>{relDay(e.startsAt)}</Badge>}
                    {w === "ended" && sat > 0 && <Badge>{bn(sat)} জন দিয়েছে</Badge>}
                    {toCheck > 0 && <Badge tone="orange">{bn(toCheck)}টা খাতা বাকি</Badge>}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </>
  );
}
