"use client";

import Link from "next/link";
import { CalendarClock, ClipboardCheck, Timer } from "lucide-react";
import { Badge, Card, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { bn, fmtDateTime, relDay } from "@/lib/format";
import { examTypeLabel, myExams } from "@/lib/mock/queries";

export default function Exams() {
  const all = myExams();
  const upcoming = all.filter((e) => e.upcoming);
  const past = all.filter((e) => !e.upcoming).reverse();

  return (
    <>
      <PageHeader title="পরীক্ষা" subtitle="আসন্ন পরীক্ষা আর আগের পরীক্ষার ফলাফল" />

      <Card title="আসন্ন পরীক্ষা" className="mb-6">
        {upcoming.length === 0 ? (
          <EmptyState icon={CalendarClock} text="এখন কোনো পরীক্ষা নেই" />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {upcoming.map(({ exam: e, course }) => (
              <div key={e.id} className="rounded-xl border border-purple-100 bg-purple-50/50 p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-gray-900">{e.title}</p>
                  <Badge tone="purple">{examTypeLabel[e.type]}</Badge>
                </div>
                <p className="mt-1 text-sm text-gray-500">{course.title}</p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
                  <span className="flex items-center gap-1.5">
                    <CalendarClock className="h-4 w-4" /> {fmtDateTime(e.startsAt)} ({relDay(e.startsAt)})
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Timer className="h-4 w-4" /> {bn(e.durationMin)} মিনিট · {bn(e.totalMarks)} নম্বর
                  </span>
                </div>
                {e.negativeMark && (
                  <p className="mt-2 text-xs text-red-600">প্রতিটি ভুল উত্তরে −{bn(e.negativeMark)} নম্বর</p>
                )}
                <button
                  disabled
                  className="mt-4 w-full cursor-not-allowed rounded-lg bg-gray-200 py-2 text-sm font-medium text-gray-500"
                  title="পরীক্ষার সময় হলে বোতামটা চালু হবে"
                >
                  পরীক্ষা শুরু হবে {relDay(e.startsAt)}
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="আগের পরীক্ষা">
        {past.length === 0 ? (
          <EmptyState icon={ClipboardCheck} text="এখনো কোনো পরীক্ষা হয়নি" />
        ) : (
          <ul className="divide-y">
            {past.map(({ exam: e, course, result }) => (
              <li key={e.id} className="flex flex-wrap items-center gap-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-900">{e.title}</p>
                  <p className="text-sm text-gray-500">
                    {course.title} · {fmtDateTime(e.startsAt)}
                  </p>
                </div>
                {result ? (
                  <>
                    <span className="text-sm text-gray-500">
                      মেধাক্রম {bn(result.rank)}/{bn(result.outOf)}
                    </span>
                    <span className="text-lg font-bold text-blue-700">
                      {bn(result.obtained)}/{bn(result.total)}
                    </span>
                    <Link href="/dashboard/results" className="text-sm text-blue-600 hover:underline">
                      বিস্তারিত
                    </Link>
                  </>
                ) : (
                  <Badge tone="blue">খাতা দেখা হচ্ছে</Badge>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
