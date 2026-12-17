"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Library, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Badge, Card, EmptyState, PageHeader, Select, Tabs } from "@/components/dashboard/ui";
import QuestionView from "@/components/exam/QuestionView";
import { difficultyLabel, mcqKindLabel, questionTypeLabel } from "@/lib/exam";
import { bn } from "@/lib/format";
import { chapters } from "@/lib/mock/data";
import { getChapter } from "@/lib/mock/queries";
import { deleteQuestion, useQuestions } from "@/lib/mock/store";
import type { Question } from "@/lib/types";

type Filter = "all" | Question["type"];

const searchable = (q: Question) =>
  q.type === "mcq" ? q.stem + q.options.join(" ") + (q.passage ?? "") : q.type === "cq" ? q.stimulus + q.parts.map((p) => p.text).join(" ") : q.text;

export default function QuestionBank() {
  const all = useQuestions();
  const [type, setType] = useState<Filter>("all");
  const [chapterId, setChapterId] = useState("");
  const [text, setText] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const list = useMemo(
    () =>
      all.filter(
        (q) =>
          (type === "all" || q.type === type) &&
          (!chapterId || q.chapterId === chapterId) &&
          (!text || searchable(q).toLowerCase().includes(text.toLowerCase()) || q.source?.includes(text)),
      ),
    [all, type, chapterId, text],
  );
  const count = (t: Question["type"]) => all.filter((q) => q.type === t).length;

  return (
    <>
      <PageHeader
        title="প্রশ্ন ব্যাংক"
        subtitle="একবার লিখে রাখো, যেকোনো পরীক্ষায় বারবার ব্যবহার করো"
        action={
          <Link href="/teacher/questions/new" className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 font-medium text-white hover:bg-blue-700">
            <Plus className="h-5 w-5" /> নতুন প্রশ্ন
          </Link>
        }
      />

      <Tabs<Filter>
        value={type}
        onChange={setType}
        items={[
          { value: "all", label: "সব", count: all.length },
          { value: "mcq", label: "MCQ", count: count("mcq") },
          { value: "cq", label: "সৃজনশীল", count: count("cq") },
          { value: "short", label: "সংক্ষিপ্ত", count: count("short") },
        ]}
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_260px]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="প্রশ্ন বা বোর্ডের নাম দিয়ে খোঁজো"
            className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-4 outline-none focus:border-blue-500"
          />
        </div>
        <Select value={chapterId} onChange={(e) => setChapterId(e.target.value)}>
          <option value="">সব অধ্যায়</option>
          {chapters.map((c) => (
            <option key={c.id} value={c.id}>
              {bn(c.number)}. {c.name}
            </option>
          ))}
        </Select>
      </div>

      {list.length === 0 ? (
        <Card>
          <EmptyState icon={Library} text="এই খোঁজে কোনো প্রশ্ন নেই" />
        </Card>
      ) : (
        <div className="space-y-3">
          {list.map((q) => (
            <Card key={q.id}>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <Badge tone={q.type === "mcq" ? "blue" : q.type === "cq" ? "orange" : "purple"}>{questionTypeLabel[q.type]}</Badge>
                {q.type === "mcq" && <Badge>{mcqKindLabel[q.mcqKind]}</Badge>}
                <Badge>{getChapter(q.chapterId).name}</Badge>
                <Badge tone={q.difficulty === "hard" ? "red" : q.difficulty === "easy" ? "green" : "gray"}>{difficultyLabel[q.difficulty]}</Badge>
                {q.source && <span className="text-xs text-gray-500">{q.source}</span>}
                <div className="ml-auto flex gap-1">
                  <button onClick={() => setOpen(open === q.id ? null : q.id)} className="rounded-lg px-2 py-1 text-sm text-blue-600 hover:bg-blue-50">
                    {open === q.id ? "উত্তর লুকাও" : "উত্তর দেখো"}
                  </button>
                  <Link href={`/teacher/questions/${q.id}`} className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100" title="এডিট">
                    <Pencil className="h-4 w-4" />
                  </Link>
                  <button onClick={() => deleteQuestion(q.id)} className="rounded-lg p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600" title="মুছে ফেলো">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <QuestionView q={q} reveal={open === q.id} selected={open === q.id && q.type === "mcq" ? q.answer : undefined} />
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
