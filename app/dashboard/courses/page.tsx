"use client";

import Link from "next/link";
import { CalendarDays, User } from "lucide-react";
import { Badge, PageHeader, ProgressBar } from "@/components/dashboard/ui";
import { bn, daysUntil, fmtDate, relDay } from "@/lib/format";
import { myEnrollments } from "@/lib/mock/queries";

export default function MyCourses() {
  const enrolls = myEnrollments();
  return (
    <>
      <PageHeader
        title="আমার কোর্স"
        subtitle="যে কোর্সগুলোতে তুমি ভর্তি আছো"
        action={
          <Link href="/courses" className="rounded-lg border border-blue-600 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50">
            নতুন কোর্স খোঁজো
          </Link>
        }
      />
      <div className="grid gap-6 md:grid-cols-2">
        {enrolls.map((e) => {
          const expiring = daysUntil(e.validUntil) < 7;
          return (
            <Link
              key={e.id}
              href={`/dashboard/courses/${e.batch.id}`}
              className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className={`relative h-32 bg-linear-to-br ${e.course.cover} p-5 text-white`}>
                <p className="text-sm opacity-90">{e.batch.name}</p>
                <h3 className="mt-1 text-xl font-bold leading-snug">{e.course.title}</h3>
                <span aria-hidden className="absolute bottom-2 right-4 font-mono text-5xl opacity-20">∑</span>
              </div>
              <div className="space-y-3 p-5">
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
                  <span className="flex items-center gap-1.5">
                    <User className="h-4 w-4" /> {e.teacher.name}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4" /> {e.batch.schedule}
                  </span>
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="text-gray-600">অগ্রগতি</span>
                    <span className="font-medium text-gray-900">{bn(e.progress)}%</span>
                  </div>
                  <ProgressBar value={e.progress} />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">মেয়াদ {fmtDate(e.validUntil)} পর্যন্ত</span>
                  {expiring && <Badge tone="orange">{relDay(e.validUntil)} শেষ হবে</Badge>}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
