"use client";

import { Award, Target, TrendingUp } from "lucide-react";
import { Card, PageHeader, ProgressBar, StatCard } from "@/components/dashboard/ui";
import { bn, fmtDate, percent } from "@/lib/format";
import { chapterStrength, myAssignments, myExams, totalMarks } from "@/lib/mock/queries";
import { useSubmissions } from "@/lib/mock/store";

export default function Results() {
  const subs = useSubmissions();
  const results = myExams().filter((e) => e.result);
  const strength = chapterStrength();
  const hw = myAssignments(subs).filter((h) => h.state === "returned");
  const avg = results.length
    ? Math.round(results.reduce((t, e) => t + percent(e.result!.obtained, e.result!.total), 0) / results.length)
    : 0;
  const best = Math.min(...results.map((r) => r.result!.rank));
  const hwAvg = hw.length
    ? Math.round(hw.reduce((t, h) => t + percent(totalMarks(h.submission!).got, totalMarks(h.submission!).max), 0) / hw.length)
    : 0;

  return (
    <>
      <PageHeader title="রেজাল্ট ও অগ্রগতি" subtitle="কোন অধ্যায়ে তুমি ভালো, কোথায় আরও অনুশীলন দরকার" />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={TrendingUp} label="পরীক্ষায় গড়" value={`${bn(avg)}%`} tone="blue" />
        <StatCard icon={Award} label="সেরা মেধাক্রম" value={results.length ? bn(best) : "—"} tone="orange" />
        <StatCard icon={Target} label="হোমওয়ার্কে গড়" value={`${bn(hwAvg)}%`} tone="green" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="অধ্যায় অনুযায়ী দক্ষতা">
          <ul className="space-y-4">
            {strength.map(({ chapter, pct }) => (
              <li key={chapter.id}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-gray-700">
                    অধ্যায় {bn(chapter.number)}: {chapter.name}
                  </span>
                  <span className="font-semibold text-gray-900">{bn(pct)}%</span>
                </div>
                <ProgressBar value={pct} tone={pct >= 80 ? "green" : pct >= 60 ? "orange" : "red"} />
              </li>
            ))}
          </ul>
          {strength.some((s) => s.pct < 60) && (
            <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              লাল দাগের অধ্যায়গুলোর রেকর্ডেড ক্লাস আবার দেখো আর অনুশীলনী থেকে আরও অঙ্ক করো।
            </p>
          )}
        </Card>

        <Card title="পরীক্ষার ফলাফল">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-gray-500">
                <tr>
                  <th className="pb-2 font-medium">পরীক্ষা</th>
                  <th className="pb-2 text-right font-medium">নম্বর</th>
                  <th className="pb-2 text-right font-medium">মেধাক্রম</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {results
                  .slice()
                  .reverse()
                  .map(({ exam, result }) => (
                    <tr key={exam.id}>
                      <td className="py-3">
                        <p className="font-medium text-gray-900">{exam.title}</p>
                        <p className="text-xs text-gray-400">{fmtDate(exam.startsAt)}</p>
                      </td>
                      <td className="py-3 text-right font-semibold">
                        {bn(result!.obtained)}/{bn(result!.total)}
                        <p className="text-xs font-normal text-gray-400">{bn(percent(result!.obtained, result!.total))}%</p>
                      </td>
                      <td className="py-3 text-right text-gray-700">
                        {bn(result!.rank)}/{bn(result!.outOf)}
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
