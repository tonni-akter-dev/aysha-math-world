"use client";

import Link from "next/link";
import { CalendarClock, ClipboardCheck, Timer } from "lucide-react";
import { Badge, Card, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { attemptScore, paper } from "@/lib/exam";
import { bn, fmtDateTime, relDay } from "@/lib/format";
import { me } from "@/lib/mock/data";
import { examTypeLabel, myExams } from "@/lib/mock/queries";
import { useAttempts, useExamsVersion, useQuestions } from "@/lib/mock/store";

export default function Exams() {
  useExamsVersion();
  const attempts = useAttempts();
  const bank = useQuestions();
  const all = myExams();
  const mine = (id: string) => attempts.find((a) => a.examId === id && a.studentId === me.id);
  const live = all.filter((e) => e.window === "live" && mine(e.exam.id)?.status !== "submitted" && mine(e.exam.id)?.status !== "returned" && mine(e.exam.id)?.status !== "checking");
  const upcoming = all.filter((e) => e.window === "upcoming");
  const past = all.filter((e) => !live.includes(e) && e.window !== "upcoming").reverse();

  return (
    <>
      <PageHeader title="পরীক্ষা" subtitle="চলমান, আসন্ন আর আগের পরীক্ষার ফলাফল" />

      {live.length > 0 && (
        <Card title="এখন চলছে" className="mb-6 border-green-200!">
          <div className="grid gap-4 md:grid-cols-2">
            {live.map(({ exam: e, course }) => (
              <div key={e.id} className="rounded-xl border border-green-200 bg-green-50/60 p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-gray-900">{e.title}</p>
                  <Badge tone="green">চলছে</Badge>
                </div>
                <p className="mt-1 text-sm text-gray-500">{course.title}</p>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-gray-600">
                  <Timer className="h-4 w-4" /> {bn(e.durationMin)} মিনিট · {bn(e.totalMarks)} নম্বর · {examTypeLabel[e.type]}
                </p>
                <Link
                  href={`/dashboard/exams/${e.id}`}
                  className="mt-4 block w-full rounded-lg bg-green-600 py-2.5 text-center font-semibold text-white hover:bg-green-700"
                >
                  {mine(e.id) ? "পরীক্ষায় ফিরে যাও" : "পরীক্ষা দাও"}
                </Link>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card title="আসন্ন পরীক্ষা" className="mb-6">
        {upcoming.length === 0 ? (
          <EmptyState icon={CalendarClock} text="এখন কোনো আসন্ন পরীক্ষা নেই" />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {upcoming.map(({ exam: e, course }) => (
              <Link key={e.id} href={`/dashboard/exams/${e.id}`} className="rounded-xl border border-purple-100 bg-purple-50/50 p-4 hover:border-purple-300">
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
                {e.negativeMark && <p className="mt-2 text-xs text-red-600">প্রতিটি ভুল উত্তরে −{bn(e.negativeMark)} নম্বর</p>}
              </Link>
            ))}
          </div>
        )}
      </Card>

      <Card title="আগের পরীক্ষা">
        {past.length === 0 ? (
          <EmptyState icon={ClipboardCheck} text="এখনো কোনো পরীক্ষা হয়নি" />
        ) : (
          <ul className="divide-y">
            {past.map(({ exam: e, course, result }) => {
              const a = mine(e.id);
              const s = a ? attemptScore(e, a, paper(e, (id) => bank.find((q) => q.id === id))) : null;
              return (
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
                  ) : s ? (
                    <>
                      {s.pending ? (
                        <Badge tone="blue">খাতা দেখা হচ্ছে</Badge>
                      ) : (
                        <span className="text-lg font-bold text-blue-700">
                          {bn(s.total)}/{bn(e.totalMarks)}
                        </span>
                      )}
                      <Link href={`/dashboard/exams/${e.id}`} className="text-sm text-blue-600 hover:underline">
                        {s.pending ? "দেখো" : "সমাধান ও খাতা"}
                      </Link>
                    </>
                  ) : (
                    <>
                      <Badge tone="red">অংশ নাওনি</Badge>
                      <Link href={`/dashboard/exams/${e.id}`} className="text-sm text-blue-600 hover:underline">
                        সমাধান
                      </Link>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </>
  );
}
