"use client";

import Link from "next/link";
import { CalendarDays, ClipboardCheck, PenLine, Radio, Users } from "lucide-react";
import { Badge, Card, EmptyState, PageHeader, StatCard } from "@/components/dashboard/ui";
import { bn, daysUntil, fmtDateTime, fmtTime, relDay } from "@/lib/format";
import { batchStudents, exams, lessons, teacherMe } from "@/lib/mock/data";
import { checkQueue, teacherAssignments, teacherBatches } from "@/lib/mock/queries";
import { useSubmissions } from "@/lib/mock/store";

export default function TeacherHome() {
  const subs = useSubmissions();
  const batches = teacherBatches();
  const ids = batches.map((b) => b.id);
  const queue = checkQueue(subs);
  const studentsCount = new Set(ids.flatMap((id) => batchStudents[id] ?? [])).size;
  const upcomingLive = lessons
    .filter((l) => ids.includes(l.batchId) && l.kind === "live" && l.startsAt && daysUntil(l.startsAt) > -0.1)
    .sort((a, b) => a.startsAt!.localeCompare(b.startsAt!));
  const nextExams = exams.filter((e) => ids.includes(e.batchId) && daysUntil(e.startsAt) > 0);
  const hw = teacherAssignments(subs).slice(0, 4);

  return (
    <>
      <PageHeader title={`স্বাগতম, ${teacherMe.name}`} subtitle="আজ যা দেখতে হবে" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon={PenLine} label="খাতা দেখা বাকি" value={bn(queue.length)} tone="orange" />
        <StatCard icon={Users} label="শিক্ষার্থী" value={bn(studentsCount)} tone="blue" />
        <StatCard icon={CalendarDays} label="আমার ব্যাচ" value={bn(batches.length)} tone="purple" />
        <StatCard icon={ClipboardCheck} label="আসন্ন পরীক্ষা" value={bn(nextExams.length)} tone="green" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card
          title="খাতা দেখা বাকি"
          className="lg:col-span-2"
          action={
            queue.length > 0 && (
              <Link
                href={`/teacher/check/${queue[0].submission.id}`}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                দেখা শুরু করো
              </Link>
            )
          }
        >
          {queue.length === 0 ? (
            <EmptyState icon={PenLine} text="সব খাতা দেখা হয়ে গেছে" />
          ) : (
            <ul className="divide-y">
              {queue.slice(0, 6).map(({ submission: s, assignment: a, student }) => (
                <li key={s.id}>
                  <Link href={`/teacher/check/${s.id}`} className="flex items-center gap-3 py-3 hover:bg-gray-50">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-gray-900">{student.name}</p>
                      <p className="truncate text-sm text-gray-500">{a.title}</p>
                    </div>
                    <span className="text-sm text-gray-400">{bn(s.pages.length)} পাতা</span>
                    <Badge tone={new Date(s.submittedAt) > new Date(a.dueAt) ? "red" : "gray"}>
                      {new Date(s.submittedAt) > new Date(a.dueAt) ? "দেরিতে" : relDay(s.submittedAt)}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="আসন্ন লাইভ ক্লাস">
          {upcomingLive.length === 0 ? (
            <EmptyState icon={Radio} text="কোনো লাইভ ক্লাস নেই" />
          ) : (
            <ul className="space-y-3">
              {upcomingLive.map((l) => (
                <li key={l.id} className="rounded-xl bg-red-50 p-3">
                  <p className="font-medium text-gray-900">{l.title}</p>
                  <p className="text-sm text-gray-600">
                    {relDay(l.startsAt!)} · {fmtTime(l.startsAt!)}
                  </p>
                  <a href={l.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-medium text-red-600 hover:underline">
                    ক্লাস শুরু করো →
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="সাম্প্রতিক হোমওয়ার্ক"
          className="lg:col-span-3"
          action={
            <Link href="/teacher/homework/new" className="text-sm font-medium text-blue-600 hover:underline">
              + নতুন হোমওয়ার্ক
            </Link>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="text-left text-gray-500">
                <tr>
                  <th className="pb-2 font-medium">হোমওয়ার্ক</th>
                  <th className="pb-2 font-medium">শেষ সময়</th>
                  <th className="pb-2 text-right font-medium">জমা</th>
                  <th className="pb-2 text-right font-medium">দেখা বাকি</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {hw.map((h) => (
                  <tr key={h.assignment.id}>
                    <td className="py-3">
                      <Link href={`/teacher/homework/${h.assignment.id}`} className="font-medium text-gray-900 hover:text-blue-600">
                        {h.assignment.title}
                      </Link>
                    </td>
                    <td className="py-3 text-gray-600">{fmtDateTime(h.assignment.dueAt)}</td>
                    <td className="py-3 text-right">
                      {bn(h.submitted)}/{bn(h.total)}
                    </td>
                    <td className="py-3 text-right">
                      {h.toCheck > 0 ? <Badge tone="orange">{bn(h.toCheck)}</Badge> : <span className="text-green-600">✓</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  );
}
