"use client";

import { use, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Award, ClipboardCheck, PenLine, Users } from "lucide-react";
import { Badge, Card, PageHeader, StatCard, Tabs } from "@/components/dashboard/ui";
import QuestionView from "@/components/exam/QuestionView";
import { isWritten } from "@/lib/exam";
import { bn, fmtDateTime } from "@/lib/format";
import { checkQueueFor, examRows } from "@/lib/mock/exam-queries";
import { courseOfBatch, examTypeLabel, getExam } from "@/lib/mock/queries";
import { useAttempts, useExamsVersion, useQuestions } from "@/lib/mock/store";

type View = "students" | "paper";

export default function TeacherExam({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  useExamsVersion();
  const attempts = useAttempts();
  const bank = useQuestions();
  const [view, setView] = useState<View>("students");
  const e = getExam(id);
  if (!e) notFound();

  const { qs, rows, rankOf } = examRows(e, attempts, bank);
  const queue = checkQueueFor(e.id, attempts);
  const sat = rows.filter((r) => r.score);
  const avg = sat.filter((r) => !r.score!.pending);
  const average = avg.length ? avg.reduce((t, r) => t + r.score!.total, 0) / avg.length : 0;
  const hasWritten = qs.some(isWritten);
  let mcqNo = 0;
  let writtenNo = 0;

  return (
    <>
      <PageHeader
        back={{ href: "/teacher/exams", label: "পরীক্ষা" }}
        title={e.title}
        subtitle={`${courseOfBatch(e.batchId).title} · ${fmtDateTime(e.startsAt)} · ${bn(e.durationMin)} মিনিট · পূর্ণমান ${bn(e.totalMarks)}`}
        action={
          queue.length > 0 ? (
            <Link
              href={`/teacher/exams/${e.id}/check/${queue[0].id}`}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 font-medium text-white hover:bg-blue-700"
            >
              <PenLine className="h-5 w-5" /> খাতা দেখা শুরু করো ({bn(queue.length)})
            </Link>
          ) : undefined
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard icon={Users} label="পরীক্ষা দিয়েছে" value={`${bn(sat.length)}/${bn(rows.length)}`} />
        <StatCard icon={ClipboardCheck} label="খাতা দেখা বাকি" value={bn(queue.length)} tone="orange" />
        <StatCard icon={Award} label="গড় নম্বর" value={avg.length ? bn(Math.round(average * 10) / 10) : "—"} tone="green" />
      </div>

      <Tabs<View>
        value={view}
        onChange={setView}
        items={[
          { value: "students", label: "শিক্ষার্থী ও নম্বর" },
          { value: "paper", label: "প্রশ্নপত্র" },
        ]}
      />

      {view === "students" ? (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="text-left text-gray-500">
                <tr>
                  <th className="pb-2 font-medium">শিক্ষার্থী</th>
                  <th className="pb-2 font-medium">জমা</th>
                  {qs.some((q) => q.type === "mcq") && <th className="pb-2 font-medium">MCQ</th>}
                  {hasWritten && <th className="pb-2 font-medium">লিখিত</th>}
                  <th className="pb-2 font-medium">মোট</th>
                  <th className="pb-2 font-medium">মেধাক্রম</th>
                  <th />
                </tr>
              </thead>
              <tbody className="divide-y">
                {rows.map(({ student, attempt: a, score }) => (
                  <tr key={student.id}>
                    <td className="py-2.5 font-medium text-gray-900">{student.name}</td>
                    <td className="py-2.5 text-gray-500">{a?.submittedAt ? fmtDateTime(a.submittedAt) : a ? "দিচ্ছে…" : "—"}</td>
                    {qs.some((q) => q.type === "mcq") && (
                      <td className="py-2.5">
                        {score?.mcq ? (
                          <span title={`সঠিক ${score.mcq.correct}, ভুল ${score.mcq.wrong}, বাদ ${score.mcq.skipped}`}>{bn(score.mcq.score)}</span>
                        ) : (
                          "—"
                        )}
                      </td>
                    )}
                    {hasWritten && (
                      <td className="py-2.5">
                        {!a || a.status === "in_progress" ? "—" : a.status === "returned" ? bn(score?.cq ?? 0) : <Badge tone="orange">দেখা বাকি</Badge>}
                      </td>
                    )}
                    <td className="py-2.5 font-semibold">{score && !score.pending ? `${bn(score.total)}/${bn(e.totalMarks)}` : "—"}</td>
                    <td className="py-2.5">{rankOf(student.id) ? bn(rankOf(student.id)!) : "—"}</td>
                    <td className="py-2.5 text-right">
                      {a && hasWritten && a.status !== "in_progress" && (
                        <Link href={`/teacher/exams/${e.id}/check/${a.id}`} className="text-blue-600 hover:underline">
                          {a.status === "returned" ? "খাতা দেখো" : "নম্বর দাও"}
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card>
          <div className="mb-4 flex flex-wrap gap-2">
            <Badge tone="purple">{examTypeLabel[e.type]}</Badge>
            {e.negativeMark && <Badge tone="red">প্রতি ভুলে −{bn(e.negativeMark)}</Badge>}
            {e.cqAnswerCount && <Badge tone="orange">যেকোনো {bn(e.cqAnswerCount)}টি সৃজনশীলের উত্তর</Badge>}
            {e.shuffle && <Badge>MCQ এলোমেলো ক্রমে</Badge>}
          </div>
          {qs.length === 0 ? (
            <p className="text-gray-500">এই পরীক্ষার প্রশ্ন প্রশ্ন ব্যাংকে যুক্ত করা হয়নি (পুরনো পরীক্ষা)।</p>
          ) : (
            <ol className="space-y-6">
              {qs.map((q) => (
                <li key={q.id}>
                  <QuestionView q={q} number={q.type === "mcq" ? ++mcqNo : ++writtenNo} reveal selected={q.type === "mcq" ? q.answer : undefined} />
                </li>
              ))}
            </ol>
          )}
        </Card>
      )}
    </>
  );
}
