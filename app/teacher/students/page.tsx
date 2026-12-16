"use client";

import { useState } from "react";
import { Badge, Card, PageHeader } from "@/components/dashboard/ui";
import { bn, percent } from "@/lib/format";
import { assignments, batchStudents } from "@/lib/mock/data";
import { getStudent, latestSubmissions, teacherBatches, totalMarks } from "@/lib/mock/queries";
import { useSubmissions } from "@/lib/mock/store";

export default function TeacherStudents() {
  const subs = useSubmissions();
  const batches = teacherBatches();
  const [batchId, setBatchId] = useState(batches[0]?.id ?? "");
  const hw = assignments.filter((a) => a.batchId === batchId);
  const rows = (batchStudents[batchId] ?? []).map((sid) => {
    const mine = hw.flatMap((a) => latestSubmissions(subs, a.id).filter((s) => s.studentId === sid));
    const returned = mine.filter((s) => s.status === "returned");
    const avg = returned.length
      ? Math.round(returned.reduce((t, s) => t + percent(totalMarks(s).got, totalMarks(s).max), 0) / returned.length)
      : null;
    return { student: getStudent(sid), submitted: mine.length, avg };
  });

  return (
    <>
      <PageHeader title="শিক্ষার্থী" subtitle="কে নিয়মিত জমা দিচ্ছে আর কার সাহায্য দরকার" />
      <div className="mb-5 flex flex-wrap gap-2">
        {batches.map((b) => (
          <button
            key={b.id}
            onClick={() => setBatchId(b.id)}
            className={`rounded-full px-4 py-2 text-sm font-medium ${b.id === batchId ? "bg-gray-900 text-white" : "bg-white text-gray-700 shadow-sm"}`}
          >
            {b.course.title} — {b.name}
          </button>
        ))}
      </div>
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="text-left text-gray-500">
              <tr>
                <th className="pb-2 font-medium">নাম</th>
                <th className="pb-2 font-medium">মোবাইল</th>
                <th className="pb-2 text-right font-medium">হোমওয়ার্ক জমা</th>
                <th className="pb-2 text-right font-medium">গড় নম্বর</th>
                <th className="pb-2" />
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map(({ student, submitted, avg }) => (
                <tr key={student.id}>
                  <td className="py-3 font-medium text-gray-900">{student.name}</td>
                  <td className="py-3 font-mono text-gray-600">{student.phone}</td>
                  <td className="py-3 text-right">
                    {bn(submitted)}/{bn(hw.length)}
                  </td>
                  <td className="py-3 text-right font-semibold">{avg === null ? "—" : `${bn(avg)}%`}</td>
                  <td className="py-3 text-right">
                    {avg !== null && avg < 60 ? (
                      <Badge tone="red">সাহায্য দরকার</Badge>
                    ) : submitted < hw.length - 1 ? (
                      <Badge tone="orange">জমা কম</Badge>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
