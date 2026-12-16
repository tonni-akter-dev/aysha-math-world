"use client";

import { use, useState } from "react";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, Hourglass, Send } from "lucide-react";
import AnnotatedPage from "@/components/annotation/StrokeLayer";
import MarkedWork from "@/components/homework/MarkedWork";
import PageUploader, { UploadPage } from "@/components/homework/PageUploader";
import { Badge, Card, PageHeader, type Tone } from "@/components/dashboard/ui";
import { bn, fmtDateTime, relDay } from "@/lib/format";
import { me } from "@/lib/mock/data";
import { courseOfBatch, getAssignment, getChapter, homeworkState, homeworkStateLabel } from "@/lib/mock/queries";
import { upsertSubmission, useSubmissions } from "@/lib/mock/store";

const tone: Record<string, Tone> = { todo: "orange", late: "red", resubmit: "purple", checking: "blue", returned: "green" };

export default function HomeworkDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const subs = useSubmissions();
  const [pages, setPages] = useState<UploadPage[]>([]);
  const [sending, setSending] = useState(false);
  const a = getAssignment(id);
  if (!a) notFound();

  const sub = subs
    .filter((s) => s.assignmentId === a.id && s.studentId === me.id)
    .sort((x, y) => y.version - x.version)[0];
  const state = homeworkState(a, sub);
  const ch = getChapter(a.chapterId);
  const maxTotal = a.parts.reduce((t, p) => t + p.max, 0);
  const canSubmit = state === "todo" || state === "late" || state === "resubmit";

  const submit = async () => {
    setSending(true);
    // Demo: phase 2 uploads each page to storage, then creates the submission via the API.
    await new Promise((r) => setTimeout(r, 700));
    upsertSubmission({
      id: `sub-${a.id}-${crypto.randomUUID()}`,
      assignmentId: a.id,
      studentId: me.id,
      version: (sub?.version ?? 0) + 1,
      pages: pages.map(({ url, width, height }) => ({ url, width, height })),
      submittedAt: new Date().toISOString(),
      status: "submitted",
      annotations: [],
      marks: a.parts.map((p) => ({ ...p, got: null })),
    });
    setPages([]);
    setSending(false);
  };

  return (
    <>
      <PageHeader
        title={a.title}
        subtitle={`${courseOfBatch(a.batchId).title} · অধ্যায় ${bn(ch.number)}: ${ch.name}`}
        back={{ href: "/dashboard/homework", label: "সব হোমওয়ার্ক" }}
        action={<Badge tone={tone[state]}>{homeworkStateLabel[state]}</Badge>}
      />

      {state === "returned" && sub ? (
        <MarkedWork sub={sub} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {canSubmit ? (
              <Card title={state === "resubmit" ? "আবার জমা দাও" : "খাতার ছবি জমা দাও"}>
                {state === "resubmit" && sub?.teacherComment && (
                  <p className="mb-4 rounded-xl bg-purple-50 p-3 text-sm text-purple-800">শিক্ষক বলেছেন: {sub.teacherComment}</p>
                )}
                <PageUploader pages={pages} onChange={setPages} />
                <button
                  onClick={submit}
                  disabled={pages.length === 0 || sending}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-5 w-5" />
                  {sending ? "জমা হচ্ছে…" : pages.length ? `${bn(pages.length)}টা পাতা জমা দাও` : "আগে ছবি যোগ করো"}
                </button>
                {state === "late" && (
                  <p className="mt-2 text-center text-sm text-red-600">সময় পেরিয়ে গেছে, তবু জমা দিলে শিক্ষক দেখবেন (দেরিতে জমা হিসেবে)।</p>
                )}
              </Card>
            ) : (
              sub && (
                <Card title="তোমার জমা দেওয়া খাতা">
                  <div className="mb-4 flex items-center gap-3 rounded-xl bg-blue-50 p-4 text-blue-800">
                    <Hourglass className="h-5 w-5 shrink-0" />
                    <p>
                      {fmtDateTime(sub.submittedAt)}-এ জমা হয়েছে। শিক্ষক চেক করলেই নোটিফিকেশন পাবে।
                    </p>
                  </div>
                  <div className="grid items-start gap-4 sm:grid-cols-2">
                    {sub.pages.map((p, i) => (
                      <AnnotatedPage key={i} page={p} strokes={[]} />
                    ))}
                  </div>
                </Card>
              )
            )}
          </div>

          <div className="space-y-6">
            <Card title="নির্দেশনা">
              <p className="leading-relaxed text-gray-700">{a.instructions}</p>
              <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
                <Clock className="h-4 w-4" />
                শেষ সময়: {fmtDateTime(a.dueAt)} ({relDay(a.dueAt)})
              </div>
            </Card>
            <Card title="নম্বর বণ্টন">
              <ul className="divide-y text-sm">
                {a.parts.map((p) => (
                  <li key={p.label} className="flex justify-between py-2">
                    <span className="text-gray-700">{p.label}</span>
                    <span className="font-medium text-gray-900">{bn(p.max)}</span>
                  </li>
                ))}
                <li className="flex justify-between py-2 font-semibold">
                  <span>মোট</span>
                  <span>{bn(maxTotal)}</span>
                </li>
              </ul>
            </Card>
            <Card title="ভালো ছবির জন্য">
              <ul className="space-y-2 text-sm text-gray-600">
                {["আলোতে খাতা সমান করে রেখে ছবি তোলো", "পুরো পাতা যেন ফ্রেমে আসে", "প্রতিটি পাতা আলাদা ছবি, ক্রম ঠিক রেখো"].map((t) => (
                  <li key={t} className="flex gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-green-500" /> {t}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
