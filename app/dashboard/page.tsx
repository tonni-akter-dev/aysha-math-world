"use client";

import Link from "next/link";
import { BookOpen, CalendarClock, ClipboardCheck, FileText, Megaphone, Radio, TrendingUp } from "lucide-react";
import { Badge, Card, EmptyState, PageHeader, StatCard } from "@/components/dashboard/ui";
import { useMockUser } from "@/lib/mock-auth";
import { bn, fmtDateTime, fmtTime, percent, relDay } from "@/lib/format";
import { me, notices } from "@/lib/mock/data";
import {
  courseOfBatch,
  homeworkStateLabel,
  myAssignments,
  myEnrollments,
  myExams,
  totalMarks,
  upcomingLive,
} from "@/lib/mock/queries";
import { useAttempts, useSubmissions } from "@/lib/mock/store";

export default function StudentHome() {
  const user = useMockUser();
  const subs = useSubmissions();
  const enrolls = myEnrollments();
  const homework = myAssignments(subs);
  const pending = homework.filter((h) => h.state === "todo" || h.state === "resubmit" || h.state === "late");
  const exams = myExams();
  const nextExam = exams.find((e) => e.upcoming);
  const attempts = useAttempts();
  const liveExams = exams.filter(
    (e) => e.window === "live" && !attempts.some((a) => a.examId === e.exam.id && a.studentId === me.id && a.status !== "in_progress"),
  );
  const results = exams.filter((e) => e.result);
  const avg = results.length
    ? Math.round(results.reduce((t, e) => t + percent(e.result!.obtained, e.result!.total), 0) / results.length)
    : 0;
  const live = upcomingLive().slice(0, 3);
  const returned = homework.filter((h) => h.state === "returned").slice(-3).reverse();

  return (
    <>
      <PageHeader title={`স্বাগতম, ${user?.name ?? ""}!`} subtitle="আজকের ক্লাস, জমা বাকি হোমওয়ার্ক আর সাম্প্রতিক রেজাল্ট এক নজরে" />

      {liveExams.map(({ exam: e }) => (
        <Link
          key={e.id}
          href={`/dashboard/exams/${e.id}`}
          className="mb-4 flex items-center gap-3 rounded-2xl bg-linear-to-r from-green-600 to-emerald-600 p-4 text-white shadow-sm hover:opacity-95"
        >
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-white" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">পরীক্ষা চলছে: {e.title}</span>
            <span className="text-sm text-green-100">{bn(e.durationMin)} মিনিট · {bn(e.totalMarks)} নম্বর</span>
          </span>
          <span className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-green-700">এখনই দাও</span>
        </Link>
      ))}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon={BookOpen} label="চলমান কোর্স" value={bn(enrolls.length)} tone="blue" />
        <StatCard icon={FileText} label="জমা বাকি হোমওয়ার্ক" value={bn(pending.length)} tone="orange" />
        <StatCard
          icon={ClipboardCheck}
          label="পরের পরীক্ষা"
          value={nextExam ? relDay(nextExam.exam.startsAt) : "—"}
          hint={nextExam?.exam.title}
          tone="purple"
        />
        <StatCard icon={TrendingUp} label="পরীক্ষায় গড় নম্বর" value={`${bn(avg)}%`} tone="green" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="আসন্ন লাইভ ক্লাস" className="lg:col-span-2">
          {live.length === 0 ? (
            <EmptyState icon={Radio} text="এখন কোনো লাইভ ক্লাস নেই" />
          ) : (
            <ul className="divide-y">
              {live.map((l) => {
                const isToday = relDay(l.startsAt!) === "আজ";
                return (
                  <li key={l.id} className="flex items-center gap-4 py-3">
                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-red-50 text-red-600">
                      <Radio className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-gray-900">{l.title}</p>
                      <p className="text-sm text-gray-500">
                        {courseOfBatch(l.batchId).title} · {relDay(l.startsAt!)} {fmtTime(l.startsAt!)}
                      </p>
                    </div>
                    {isToday ? (
                      <a
                        href={l.url}
                        target="_blank"
                        rel="noreferrer"
                        className="shrink-0 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                      >
                        ক্লাসে যোগ দাও
                      </a>
                    ) : (
                      <Badge>{relDay(l.startsAt!)}</Badge>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card title="নোটিশ">
          <ul className="space-y-4">
            {notices.map((n) => (
              <li key={n.id} className="flex gap-3">
                <Megaphone className="mt-0.5 h-5 w-5 shrink-0 text-orange-500" />
                <div>
                  <p className="font-medium text-gray-900">{n.title}</p>
                  <p className="text-sm text-gray-500">{n.body}</p>
                  <p className="mt-1 text-xs text-gray-400">{relDay(n.createdAt)}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card
          title="জমা বাকি হোমওয়ার্ক"
          className="lg:col-span-2"
          action={
            <Link href="/dashboard/homework" className="text-sm text-blue-600 hover:underline">
              সব দেখো
            </Link>
          }
        >
          {pending.length === 0 ? (
            <EmptyState icon={FileText} text="সব হোমওয়ার্ক জমা দেওয়া হয়ে গেছে" />
          ) : (
            <ul className="divide-y">
              {pending.map(({ assignment: a, state, course }) => (
                <li key={a.id}>
                  <Link href={`/dashboard/homework/${a.id}`} className="flex items-center gap-4 py-3 hover:bg-gray-50">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-gray-900">{a.title}</p>
                      <p className="text-sm text-gray-500">
                        {course.title} · জমার শেষ সময় {fmtDateTime(a.dueAt)}
                      </p>
                    </div>
                    <Badge tone={state === "late" ? "red" : state === "resubmit" ? "purple" : "orange"}>
                      {state === "todo" ? relDay(a.dueAt) : homeworkStateLabel[state]}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="সম্প্রতি চেক হওয়া খাতা">
          {returned.length === 0 ? (
            <EmptyState icon={CalendarClock} text="এখনো কোনো খাতা ফেরত আসেনি" />
          ) : (
            <ul className="space-y-3">
              {returned.map(({ assignment: a, submission }) => {
                const t = totalMarks(submission!);
                return (
                  <li key={a.id}>
                    <Link
                      href={`/dashboard/homework/${a.id}`}
                      className="flex items-center justify-between rounded-xl bg-green-50 p-3 hover:bg-green-100"
                    >
                      <span className="text-sm font-medium text-gray-800">{a.title}</span>
                      <span className="font-bold text-green-700">
                        {bn(t.got)}/{bn(t.max)}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
