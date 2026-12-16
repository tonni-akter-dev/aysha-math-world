"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, FileText } from "lucide-react";
import { Badge, EmptyState, PageHeader, Tabs, type Tone } from "@/components/dashboard/ui";
import { bn, fmtDateTime, relDay } from "@/lib/format";
import { HomeworkState, homeworkStateLabel, myAssignments, totalMarks } from "@/lib/mock/queries";
import { useSubmissions } from "@/lib/mock/store";

type Filter = "todo" | "checking" | "returned";
const group: Record<HomeworkState, Filter> = {
  todo: "todo",
  late: "todo",
  resubmit: "todo",
  checking: "checking",
  returned: "returned",
};
const tone: Record<HomeworkState, Tone> = {
  todo: "orange",
  late: "red",
  resubmit: "purple",
  checking: "blue",
  returned: "green",
};

export default function HomeworkList() {
  const subs = useSubmissions();
  const all = myAssignments(subs);
  const [filter, setFilter] = useState<Filter>("todo");
  const shown = all.filter((h) => group[h.state] === filter);
  const count = (f: Filter) => all.filter((h) => group[h.state] === f).length;

  return (
    <>
      <PageHeader title="হোমওয়ার্ক" subtitle="খাতায় লিখে ছবি তুলে জমা দাও, শিক্ষক দাগিয়ে নম্বর দেবেন" />
      <Tabs
        value={filter}
        onChange={setFilter}
        items={[
          { value: "todo", label: "জমা বাকি", count: count("todo") },
          { value: "checking", label: "চেক হচ্ছে", count: count("checking") },
          { value: "returned", label: "ফলাফল এসেছে", count: count("returned") },
        ]}
      />
      <div className="overflow-hidden rounded-2xl border bg-white">
        {shown.length === 0 ? (
          <EmptyState icon={FileText} text="এখানে কিছু নেই" />
        ) : (
          <ul className="divide-y">
            {shown.map(({ assignment: a, submission, state, course }) => (
              <li key={a.id}>
                <Link href={`/dashboard/homework/${a.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50">
                  <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 sm:flex">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-900">{a.title}</p>
                    <p className="text-sm text-gray-500">
                      {course.title} · শেষ সময় {fmtDateTime(a.dueAt)}
                    </p>
                  </div>
                  {state === "returned" && submission ? (
                    <span className="text-lg font-bold text-green-600">
                      {bn(totalMarks(submission).got)}/{bn(totalMarks(submission).max)}
                    </span>
                  ) : (
                    <Badge tone={tone[state]}>{state === "todo" ? relDay(a.dueAt) : homeworkStateLabel[state]}</Badge>
                  )}
                  <ChevronRight className="h-5 w-5 text-gray-300" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
