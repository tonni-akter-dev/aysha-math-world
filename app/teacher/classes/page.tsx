"use client";

import { useState } from "react";
import { FileText, PlayCircle, Plus, Radio, X } from "lucide-react";
import { Field, TextInput } from "@/app/shared/components/auth/fields";
import { Badge, Card, PageHeader } from "@/components/dashboard/ui";
import { bn, fmtDateTime } from "@/lib/format";
import { chapters, lessons as seed } from "@/lib/mock/data";
import { getChapter, teacherBatches } from "@/lib/mock/queries";
import type { Lesson, LessonKind } from "@/lib/types";

const kindIcon = { video: PlayCircle, pdf: FileText, live: Radio };
const kindLabel: Record<LessonKind, string> = { video: "রেকর্ডেড ভিডিও", pdf: "PDF নোট", live: "লাইভ ক্লাস" };

export default function TeacherClasses() {
  const batches = teacherBatches();
  const [batchId, setBatchId] = useState(batches[0]?.id ?? "");
  const [list, setList] = useState<Lesson[]>(seed);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", chapterId: "", kind: "live" as LessonKind, url: "", startsAt: "" });
  const batch = batches.find((b) => b.id === batchId)!;
  const mine = list.filter((l) => l.batchId === batchId);
  const chapterOptions = chapters.filter((c) => c.subjectId === batch.course.subjectId);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.chapterId) return;
    setList([
      ...list,
      {
        id: crypto.randomUUID(),
        batchId,
        chapterId: form.chapterId,
        title: form.title,
        kind: form.kind,
        url: form.url,
        startsAt: form.kind === "live" && form.startsAt ? new Date(form.startsAt).toISOString() : undefined,
      },
    ]);
    setForm({ title: "", chapterId: "", kind: "live", url: "", startsAt: "" });
    setOpen(false);
  };

  return (
    <>
      <PageHeader
        title="ক্লাস ও রুটিন"
        subtitle="লাইভ ক্লাসের সময়, রেকর্ডেড ভিডিও আর নোট"
        action={
          <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
            <Plus className="h-4 w-4" /> ক্লাস যোগ করো
          </button>
        }
      />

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

      <p className="mb-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-800">রুটিন: {batch.schedule}</p>

      {open && (
        <Card title="নতুন ক্লাস" className="mb-6" action={<button onClick={() => setOpen(false)} aria-label="বন্ধ করো"><X className="h-5 w-5 text-gray-500" /></button>}>
          <form onSubmit={add} className="grid gap-4 sm:grid-cols-2">
            <Field label="ধরন">
              <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as LessonKind })} className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3">
                {(Object.keys(kindLabel) as LessonKind[]).map((k) => (
                  <option key={k} value={k}>
                    {kindLabel[k]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="অধ্যায়">
              <select value={form.chapterId} onChange={(e) => setForm({ ...form, chapterId: e.target.value })} className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3">
                <option value="">বেছে নাও</option>
                {chapterOptions.map((c) => (
                  <option key={c.id} value={c.id}>
                    অধ্যায় {bn(c.number)}: {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <div className="sm:col-span-2">
              <Field label="শিরোনাম">
                <TextInput value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </Field>
            </div>
            <Field label={form.kind === "live" ? "Zoom/Meet link" : form.kind === "video" ? "YouTube link" : "PDF ফাইল"}>
              <TextInput value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://" />
            </Field>
            {form.kind === "live" && (
              <Field label="শুরুর সময়">
                <TextInput type="datetime-local" value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} />
              </Field>
            )}
            <div className="sm:col-span-2">
              <button className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700">যোগ করো</button>
            </div>
          </form>
        </Card>
      )}

      <Card title="সব ক্লাস">
        <ul className="divide-y">
          {mine.map((l) => {
            const Icon = kindIcon[l.kind];
            return (
              <li key={l.id} className="flex items-center gap-3 py-3">
                <Icon className={`h-5 w-5 ${l.kind === "live" ? "text-red-500" : "text-blue-500"}`} />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-900">{l.title}</p>
                  <p className="text-sm text-gray-500">
                    অধ্যায় {bn(getChapter(l.chapterId).number)}: {getChapter(l.chapterId).name}
                    {l.startsAt && ` · ${fmtDateTime(l.startsAt)}`}
                  </p>
                </div>
                <Badge tone={l.kind === "live" ? "red" : "blue"}>{kindLabel[l.kind]}</Badge>
              </li>
            );
          })}
        </ul>
      </Card>
    </>
  );
}
