"use client";

import { use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Card, PageHeader, StatCard, type Tone } from "@/components/dashboard/ui";
import { FileText, PenLine, Users } from "lucide-react";
import { bn, fmtDateTime } from "@/lib/format";
import { batchStudents } from "@/lib/mock/data";
import { courseOfBatch, getAssignment, getStudent, latestSubmissions, totalMarks } from "@/lib/mock/queries";
import { useAssignmentsVersion, useSubmissions } from "@/lib/mock/store";
import type { Submission } from "@/lib/types";

const statusText: Record<Submission["status"], [string, Tone]> = {
  submitted: ["দেখা বাকি", "orange"],
  checking: ["ড্রাফট", "blue"],
  returned: ["প্রকাশিত", "green"],
  resubmit: ["আবার জমা চাওয়া হয়েছে", "purple"],
};

export default function HomeworkSubmissions({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const subs = useSubmissions();
  useAssignmentsVersion();
  const a = getAssignment(id);
  if (!a) notFound();
  const latest = latestSubmissions(subs, a.id);
  const roster = batchStudents[a.batchId] ?? [];
  const rows = roster.map((sid) => ({ student: getStudent(sid), sub: latest.find((s) => s.studentId === sid) }));
  const toCheck = latest.filter((s) => s.status === "submitted" || s.status === "checking").length;

  return (
    <>
      <PageHeader
        title={a.title}
        subtitle={`${courseOfBatch(a.batchId).title} · শেষ সময় ${fmtDateTime(a.dueAt)}`}
        back={{ href: "/teacher/homework", label: "সব হোমওয়ার্ক" }}
      />
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <StatCard icon={Users} label="জমা দিয়েছে" value={`${bn(latest.length)}/${bn(roster.length)}`} />
        <StatCard icon={PenLine} label="দেখা বাকি" value={bn(toCheck)} tone="orange" />
        <StatCard icon={FileText} label="মোট নম্বর" value={bn(a.parts.reduce((t, p) => t + p.max, 0))} tone="green" />
      </div>

      <Card className="mt-6" title="শিক্ষার্থীদের জমা">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="text-left text-gray-500">
              <tr>
                <th className="pb-2 font-medium">শিক্ষার্থী</th>
                <th className="pb-2 font-medium">জমার সময়</th>
                <th className="pb-2 font-medium">অবস্থা</th>
                <th className="pb-2 text-right font-medium">নম্বর</th>
                <th className="pb-2" />
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map(({ student, sub }) => {
                const late = sub && new Date(sub.submittedAt) > new Date(a.dueAt);
                return (
                  <tr key={student.id}>
                    <td className="py-3 font-medium text-gray-900">{student.name}</td>
                    <td className="py-3 text-gray-600">
                      {sub ? fmtDateTime(sub.submittedAt) : "—"} {late && <Badge tone="red">দেরিতে</Badge>}
                    </td>
                    <td className="py-3">
                      {sub ? <Badge tone={statusText[sub.status][1]}>{statusText[sub.status][0]}</Badge> : <Badge>জমা দেয়নি</Badge>}
                    </td>
                    <td className="py-3 text-right font-semibold">
                      {sub?.status === "returned" ? `${bn(totalMarks(sub).got)}/${bn(totalMarks(sub).max)}` : "—"}
                    </td>
                    <td className="py-3 text-right">
                      {sub && (
                        <Link href={`/teacher/check/${sub.id}`} className="font-medium text-blue-600 hover:underline">
                          {sub.status === "returned" ? "আবার দেখো" : "দেখো"}
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
