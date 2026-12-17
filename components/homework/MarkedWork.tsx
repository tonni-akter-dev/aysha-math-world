"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Eye, EyeOff, MessageSquareText } from "lucide-react";
import AnnotatedPage from "@/components/annotation/StrokeLayer";
import { bn, percent } from "@/lib/format";
import type { Submission } from "@/lib/types";

/** The student's view of a checked homework: score, marks per part and the marked pages. */
export default function MarkedWork({
  sub,
  total,
  note,
}: {
  sub: Pick<Submission, "pages" | "annotations" | "marks" | "teacherComment">;
  /** Override the score, e.g. a CQ paper where only the best N questions count. */
  total?: { got: number; max: number };
  note?: string;
}) {
  const [page, setPage] = useState(0);
  const [showMarks, setShowMarks] = useState(true);
  const got = total?.got ?? sub.marks.reduce((t, m) => t + (m.got ?? 0), 0);
  const max = total?.max ?? sub.marks.reduce((t, m) => t + m.max, 0);
  const pct = percent(got, max);
  const strokes = sub.annotations.find((a) => a.pageIndex === page)?.strokes ?? [];

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="space-y-4 lg:col-span-2">
        <div className="rounded-2xl bg-linear-to-br from-blue-600 to-indigo-600 p-6 text-white">
          <p className="text-blue-100">তোমার নম্বর</p>
          <p className="mt-1 text-5xl font-bold">
            {bn(got)}
            <span className="text-2xl font-medium text-blue-200">/{bn(max)}</span>
          </p>
          <p className="mt-2 text-blue-100">{bn(pct)}% নম্বর পেয়েছো</p>
          {note && <p className="mt-2 text-xs text-blue-200">{note}</p>}
        </div>

        {sub.teacherComment && (
          <div className="flex gap-3 rounded-2xl border border-orange-100 bg-orange-50 p-4">
            <MessageSquareText className="h-5 w-5 shrink-0 text-orange-500" />
            <div>
              <p className="text-sm font-semibold text-orange-800">শিক্ষকের মন্তব্য</p>
              <p className="mt-1 text-gray-700">{sub.teacherComment}</p>
            </div>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border bg-white">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-2.5 text-left font-medium">প্রশ্ন</th>
                <th className="px-4 py-2.5 text-right font-medium">নম্বর</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {sub.marks.map((m) => (
                <tr key={m.label}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{m.label}</p>
                    {m.comment && <p className="mt-0.5 text-red-600">{m.comment}</p>}
                  </td>
                  <td
                    className={`px-4 py-3 text-right font-semibold ${
                      m.got === m.max ? "text-green-600" : (m.got ?? 0) === 0 ? "text-red-600" : "text-orange-600"
                    }`}
                  >
                    {m.got === null ? "—" : bn(m.got)}/{bn(m.max)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="lg:col-span-3">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => p - 1)}
              disabled={page === 0}
              className="rounded-lg border bg-white p-2 disabled:opacity-40"
              aria-label="আগের পাতা"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm text-gray-600">
              পাতা {bn(page + 1)}/{bn(sub.pages.length)}
            </span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page === sub.pages.length - 1}
              className="rounded-lg border bg-white p-2 disabled:opacity-40"
              aria-label="পরের পাতা"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <button
            onClick={() => setShowMarks((v) => !v)}
            className="flex items-center gap-1.5 rounded-lg border bg-white px-3 py-2 text-sm text-gray-700"
          >
            {showMarks ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {showMarks ? "দাগ লুকাও" : "দাগ দেখাও"}
          </button>
        </div>
        <AnnotatedPage page={sub.pages[page]} strokes={showMarks ? strokes : []} />
      </div>
    </div>
  );
}
