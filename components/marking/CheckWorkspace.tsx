"use client";

import { useState } from "react";
import { CheckCircle2, RotateCcw, Save, Send } from "lucide-react";
import AnnotationEditor from "@/components/annotation/Editor";
import { Card } from "@/components/dashboard/ui";
import { bn, percent } from "@/lib/format";
import { commentBank } from "@/lib/mock/data";
import type { Page, PageAnnotation, PartMark, Stroke } from "@/lib/types";

export type CheckResult = { marks: PartMark[]; comment?: string; annotations: PageAnnotation[] };
export type CheckAction = "draft" | "publish" | "resubmit";

/**
 * The teacher's marking screen, shared by homework and CQ exam scripts:
 * the page editor on the left, marks per part, quick comments and publish on the right.
 */
export default function CheckWorkspace({
  pages,
  annotations,
  marks: initialMarks,
  comment: initialComment,
  onSave,
  hasNext,
  allowResubmit = true,
  total,
  totalNote,
}: {
  pages: Page[];
  annotations: PageAnnotation[];
  marks: PartMark[];
  comment?: string;
  onSave: (action: CheckAction, result: CheckResult) => void;
  hasNext: boolean;
  allowResubmit?: boolean;
  /** Override how the total is counted, e.g. best N questions in a CQ paper. */
  total?: (marks: PartMark[]) => { got: number; max: number };
  totalNote?: string;
}) {
  const [strokes, setStrokes] = useState<Record<number, Stroke[]>>(() =>
    Object.fromEntries(annotations.map((a) => [a.pageIndex, a.strokes])),
  );
  const [marks, setMarks] = useState<PartMark[]>(() => initialMarks.map((m) => ({ ...m })));
  const [comment, setComment] = useState(initialComment ?? "");
  const [quick, setQuick] = useState<{ text: string; nonce: number } | null>(null);
  const [toast, setToast] = useState("");

  const { got, max } = total
    ? total(marks)
    : { got: marks.reduce((t, m) => t + (m.got ?? 0), 0), max: marks.reduce((t, m) => t + m.max, 0) };
  const allMarked = marks.every((m) => m.got !== null);

  const setMark = (i: number, patch: Partial<PartMark>) => setMarks((ms) => ms.map((m, j) => (j === i ? { ...m, ...patch } : m)));

  const save = (action: CheckAction) => {
    onSave(action, {
      marks,
      comment: comment.trim() || undefined,
      annotations: Object.entries(strokes)
        .filter(([, s]) => s.length)
        .map(([i, s]) => ({ pageIndex: Number(i), strokes: s })),
    });
    if (action === "draft") {
      setToast("ড্রাফট সেভ হয়েছে");
      setTimeout(() => setToast(""), 2000);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <AnnotationEditor pages={pages} value={strokes} onChange={setStrokes} quickText={quick} />

      <div className="space-y-4">
        <Card title="প্রশ্ন অনুযায়ী নম্বর">
          <ul className="space-y-3">
            {marks.map((m, i) => (
              <li key={m.label} className="rounded-xl border p-3">
                <div className="flex items-center gap-2">
                  <span className="flex-1 font-medium text-gray-900">{m.label}</span>
                  <div className="flex flex-wrap justify-end gap-1">
                    {Array.from({ length: m.max + 1 }, (_, n) => (
                      <button
                        key={n}
                        onClick={() => setMark(i, { got: n })}
                        className={`h-8 w-8 rounded-lg text-sm font-semibold ${
                          m.got === n ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                      >
                        {bn(n)}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  value={m.comment ?? ""}
                  onChange={(e) => setMark(i, { comment: e.target.value })}
                  placeholder="এই প্রশ্নে মন্তব্য (ঐচ্ছিক)"
                  className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm outline-none focus:border-blue-500"
                />
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between rounded-xl bg-blue-50 p-3">
            <span className="text-blue-800">মোট</span>
            <span className="text-2xl font-bold text-blue-800">
              {bn(got)}/{bn(max)} <span className="text-sm font-medium">({bn(percent(got, max))}%)</span>
            </span>
          </div>
          {totalNote && <p className="mt-2 text-xs text-gray-500">{totalNote}</p>}
        </Card>

        <Card title="দ্রুত মন্তব্য">
          <p className="mb-2 text-xs text-gray-500">একটা বেছে নিয়ে পাতার যেখানে চাও চাপো</p>
          <div className="flex flex-wrap gap-2">
            {commentBank.map((c) => (
              <button
                key={c}
                onClick={() => setQuick({ text: c, nonce: Date.now() })}
                className="rounded-full border border-gray-200 px-3 py-1 text-sm text-gray-700 hover:border-blue-400 hover:bg-blue-50"
              >
                {c}
              </button>
            ))}
          </div>
        </Card>

        <Card title="সার্বিক মন্তব্য">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            placeholder="শিক্ষার্থীর জন্য কয়েকটা কথা…"
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </Card>

        <div className="space-y-2">
          <button
            onClick={() => save("publish")}
            disabled={!allMarked}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-3 font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-5 w-5" /> নম্বর প্রকাশ করো {hasNext && "ও পরেরটা খোলো"}
          </button>
          {!allMarked && <p className="text-center text-xs text-gray-500">সব প্রশ্নে নম্বর দিলে প্রকাশ করা যাবে</p>}
          <div className={`grid gap-2 ${allowResubmit ? "grid-cols-2" : ""}`}>
            <button
              onClick={() => save("draft")}
              className="flex items-center justify-center gap-1.5 rounded-xl border bg-white py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <Save className="h-4 w-4" /> ড্রাফট সেভ
            </button>
            {allowResubmit && (
              <button
                onClick={() => save("resubmit")}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 py-2.5 text-sm font-medium text-purple-700 hover:bg-purple-100"
              >
                <RotateCcw className="h-4 w-4" /> আবার জমা দিতে বলো
              </button>
            )}
          </div>
          {toast && (
            <p className="flex items-center justify-center gap-1 text-sm text-green-600">
              <CheckCircle2 className="h-4 w-4" /> {toast}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
