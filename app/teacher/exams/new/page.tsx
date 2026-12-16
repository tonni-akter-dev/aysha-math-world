"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, CheckSquare, Square, X } from "lucide-react";
import { Field, TextInput } from "@/app/shared/components/auth/fields";
import { Badge, Card, PageHeader, Select, Tabs } from "@/components/dashboard/ui";
import QuestionView from "@/components/exam/QuestionView";
import MathText from "@/components/math/MathText";
import { isWritten, paperTotal, questionTypeLabel } from "@/lib/exam";
import { bn } from "@/lib/format";
import { chapters } from "@/lib/mock/data";
import { getChapter, teacherBatches } from "@/lib/mock/queries";
import { upsertExam, useQuestions } from "@/lib/mock/store";
import type { ExamType, Question } from "@/lib/types";

type Filter = "all" | Question["type"];

const preview = (q: Question) => (q.type === "mcq" ? q.stem : q.type === "cq" ? q.stimulus : q.text);

/** Build an exam from the question bank: pick questions, set time and rules, publish to a batch. */
export default function NewExam() {
  const router = useRouter();
  const bank = useQuestions();
  const batches = teacherBatches();
  const [title, setTitle] = useState("");
  const [batchId, setBatchId] = useState(batches[0]?.id ?? "");
  const [startsAt, setStartsAt] = useState("");
  const [duration, setDuration] = useState(30);
  const [negative, setNegative] = useState(0.25);
  const [cqCount, setCqCount] = useState(0);
  const [shuffle, setShuffle] = useState(true);
  const [picked, setPicked] = useState<string[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [chapterId, setChapterId] = useState("");
  const [peek, setPeek] = useState<string | null>(null);
  const [error, setError] = useState("");

  const chosen = picked.map((id) => bank.find((q) => q.id === id)!).filter(Boolean);
  const mcqs = chosen.filter((q) => q.type === "mcq");
  const cqs = chosen.filter((q) => q.type === "cq");
  const written = chosen.filter(isWritten);
  const answerAny = cqCount > 0 && cqCount < cqs.length ? cqCount : undefined;
  const total = paperTotal({ cqAnswerCount: answerAny }, chosen);
  const type: ExamType = mcqs.length && written.length ? "mixed" : written.length ? "cq" : "mcq";

  const list = useMemo(
    () => bank.filter((q) => (filter === "all" || q.type === filter) && (!chapterId || q.chapterId === chapterId)),
    [bank, filter, chapterId],
  );

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const move = (i: number, d: -1 | 1) =>
    setPicked((p) => {
      const j = i + d;
      if (j < 0 || j >= p.length) return p;
      const n = [...p];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  const publish = () => {
    if (!title.trim() || !startsAt || !batchId) return setError("শিরোনাম, ব্যাচ আর শুরুর সময় দিতে হবে");
    if (!chosen.length) return setError("অন্তত একটা প্রশ্ন বেছে নাও");
    const id = `ex-${crypto.randomUUID().slice(0, 8)}`;
    upsertExam({
      id,
      batchId,
      title: title.trim(),
      type,
      chapterIds: [...new Set(chosen.map((q) => q.chapterId))],
      startsAt: new Date(startsAt).toISOString(),
      durationMin: duration,
      totalMarks: total,
      negativeMark: mcqs.length && negative > 0 ? negative : undefined,
      questionIds: picked,
      cqAnswerCount: answerAny,
      shuffle: mcqs.length > 0 && shuffle,
    });
    router.push(`/teacher/exams/${id}`);
  };

  return (
    <>
      <PageHeader back={{ href: "/teacher/exams", label: "পরীক্ষা" }} title="নতুন পরীক্ষা" subtitle="প্রশ্ন ব্যাংক থেকে প্রশ্ন বেছে পরীক্ষা বানাও" />

      <div className="grid gap-6 xl:grid-cols-[1fr_400px]">
        <div className="space-y-5">
          <Card title="পরীক্ষার তথ্য">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="শিরোনাম">
                  <TextInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="যেমন: সাপ্তাহিক MCQ — দ্বিঘাত সমীকরণ" />
                </Field>
              </div>
              <Field label="ব্যাচ">
                <Select value={batchId} onChange={(e) => setBatchId(e.target.value)}>
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.course.title} · {b.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="শুরুর সময়">
                <TextInput type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
              </Field>
              <Field label="সময় (মিনিট)">
                <TextInput type="number" min={1} value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
              </Field>
              {mcqs.length > 0 && (
                <Field label="প্রতি ভুল MCQ-তে নম্বর কাটা">
                  <Select value={negative} onChange={(e) => setNegative(Number(e.target.value))}>
                    <option value={0}>কাটা হবে না</option>
                    <option value={0.25}>০.২৫</option>
                    <option value={0.5}>০.৫</option>
                  </Select>
                </Field>
              )}
              {cqs.length > 1 && (
                <Field label="সৃজনশীল: কয়টির উত্তর দিতে হবে">
                  <Select value={cqCount} onChange={(e) => setCqCount(Number(e.target.value))}>
                    <option value={0}>সবগুলো</option>
                    {Array.from({ length: cqs.length - 1 }, (_, i) => (
                      <option key={i} value={i + 1}>
                        যেকোনো {bn(i + 1)}টি ({bn(cqs.length)}টির মধ্যে)
                      </option>
                    ))}
                  </Select>
                </Field>
              )}
              {mcqs.length > 1 && (
                <label className="flex items-center gap-2 text-sm text-gray-700 sm:col-span-2">
                  <input type="checkbox" checked={shuffle} onChange={(e) => setShuffle(e.target.checked)} className="h-4 w-4" />
                  প্রত্যেক শিক্ষার্থী MCQ গুলো আলাদা ক্রমে পাবে (দেখাদেখি কমাতে)
                </label>
              )}
            </div>
          </Card>

          <Card title="প্রশ্ন বেছে নাও">
            <Tabs<Filter>
              value={filter}
              onChange={setFilter}
              items={[
                { value: "all", label: "সব" },
                { value: "mcq", label: "MCQ" },
                { value: "cq", label: "সৃজনশীল" },
                { value: "short", label: "সংক্ষিপ্ত" },
              ]}
            />
            <Select value={chapterId} onChange={(e) => setChapterId(e.target.value)} className="mb-4">
              <option value="">সব অধ্যায়</option>
              {chapters.map((c) => (
                <option key={c.id} value={c.id}>
                  {bn(c.number)}. {c.name}
                </option>
              ))}
            </Select>
            <ul className="divide-y">
              {list.map((q) => {
                const on = picked.includes(q.id);
                return (
                  <li key={q.id} className="py-3">
                    <div className="flex items-start gap-3">
                      <button onClick={() => toggle(q.id)} className={on ? "text-blue-600" : "text-gray-400"} aria-label="বেছে নাও">
                        {on ? <CheckSquare className="h-6 w-6" /> : <Square className="h-6 w-6" />}
                      </button>
                      <button onClick={() => toggle(q.id)} className="min-w-0 flex-1 text-left">
                        <div className="mb-1 flex flex-wrap gap-1.5">
                          <Badge tone={q.type === "mcq" ? "blue" : q.type === "cq" ? "orange" : "purple"}>{questionTypeLabel[q.type]}</Badge>
                          <Badge>{getChapter(q.chapterId).name}</Badge>
                        </div>
                        <MathText text={preview(q)} className="line-clamp-2 text-gray-800" />
                      </button>
                      <button onClick={() => setPeek(peek === q.id ? null : q.id)} className="shrink-0 text-sm text-blue-600 hover:underline">
                        {peek === q.id ? "বন্ধ" : "দেখো"}
                      </button>
                    </div>
                    {peek === q.id && (
                      <div className="mt-3 rounded-xl bg-gray-50 p-3">
                        <QuestionView q={q} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>

        <div className="space-y-4 xl:sticky xl:top-24 xl:self-start">
          <Card title={`প্রশ্নপত্র (${bn(chosen.length)}টি প্রশ্ন)`}>
            {chosen.length === 0 ? (
              <p className="py-6 text-center text-sm text-gray-500">বাম পাশ থেকে প্রশ্ন বেছে নাও</p>
            ) : (
              <ol className="max-h-[50vh] space-y-2 overflow-y-auto">
                {chosen.map((q, i) => (
                  <li key={q.id} className="flex items-center gap-2 rounded-lg bg-gray-50 px-2 py-1.5 text-sm">
                    <span className="w-6 text-gray-500">{bn(i + 1)}.</span>
                    <Badge tone={q.type === "mcq" ? "blue" : q.type === "cq" ? "orange" : "purple"}>{questionTypeLabel[q.type]}</Badge>
                    <MathText text={preview(q)} className="min-w-0 flex-1 truncate" />
                    <button onClick={() => move(i, -1)} className="p-0.5 text-gray-400 hover:text-gray-700" aria-label="উপরে">
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button onClick={() => move(i, 1)} className="p-0.5 text-gray-400 hover:text-gray-700" aria-label="নিচে">
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button onClick={() => toggle(q.id)} className="p-0.5 text-gray-400 hover:text-red-600" aria-label="সরাও">
                      <X className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ol>
            )}
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-blue-50 p-2">
                <dt className="text-xs text-blue-700">MCQ</dt>
                <dd className="font-bold text-blue-800">{bn(mcqs.length)}</dd>
              </div>
              <div className="rounded-lg bg-orange-50 p-2">
                <dt className="text-xs text-orange-700">লিখিত</dt>
                <dd className="font-bold text-orange-800">{bn(written.length)}</dd>
              </div>
              <div className="rounded-lg bg-green-50 p-2">
                <dt className="text-xs text-green-700">পূর্ণমান</dt>
                <dd className="font-bold text-green-800">{bn(total)}</dd>
              </div>
            </dl>
          </Card>
          <button onClick={publish} className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700">
            পরীক্ষা প্রকাশ করো
          </button>
          {error && <p className="text-center text-sm text-red-600">{error}</p>}
        </div>
      </div>
    </>
  );
}
