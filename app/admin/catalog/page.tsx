"use client";

import { useState } from "react";
import { ChevronRight, Plus } from "lucide-react";
import { Card, PageHeader } from "@/components/dashboard/ui";
import { bn } from "@/lib/format";
import { chapters as seedCh, classes, subjects as seedSub } from "@/lib/mock/data";
import type { Chapter, Subject } from "@/lib/types";

/** Class → subject → chapter tree. Chapters tag questions, homework and results. */
export default function AdminCatalog() {
  const [subjects, setSubjects] = useState<Subject[]>(seedSub);
  const [chapters, setChapters] = useState<Chapter[]>(seedCh);
  const [classId, setClassId] = useState("c9");
  const [subjectId, setSubjectId] = useState<string | null>("s9-gm");
  const [newSubject, setNewSubject] = useState("");
  const [newChapter, setNewChapter] = useState({ number: "", name: "" });

  const classSubjects = subjects.filter((s) => s.classId === classId);
  const subjectChapters = chapters.filter((c) => c.subjectId === subjectId).sort((a, b) => a.number - b.number);

  return (
    <>
      <PageHeader title="শ্রেণী, বিষয়, অধ্যায়" subtitle="নতুন বিষয় বা শিক্ষক যোগ হলে এখান থেকে অধ্যায় সাজাও; প্রশ্ন, হোমওয়ার্ক আর রিপোর্ট এগুলো দিয়েই ভাগ হয়" />
      <div className="grid gap-5 lg:grid-cols-3">
        <Card title="শ্রেণী">
          <ul className="space-y-1">
            {classes.map((c) => (
              <li key={c.id}>
                <button
                  onClick={() => {
                    setClassId(c.id);
                    setSubjectId(subjects.find((s) => s.classId === c.id)?.id ?? null);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left ${c.id === classId ? "bg-blue-50 font-medium text-blue-700" : "hover:bg-gray-50"}`}
                >
                  {c.name}
                  <ChevronRight className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="বিষয়">
          <ul className="space-y-1">
            {classSubjects.map((s) => (
              <li key={s.id}>
                <button
                  onClick={() => setSubjectId(s.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left ${s.id === subjectId ? "bg-blue-50 font-medium text-blue-700" : "hover:bg-gray-50"}`}
                >
                  {s.name}
                  <span className="text-xs text-gray-400">{bn(chapters.filter((c) => c.subjectId === s.id).length)} অধ্যায়</span>
                </button>
              </li>
            ))}
            {classSubjects.length === 0 && <li className="px-3 py-2 text-sm text-gray-400">এই শ্রেণীতে এখনো বিষয় নেই</li>}
          </ul>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!newSubject.trim()) return;
              const s = { id: crypto.randomUUID(), classId, name: newSubject.trim() };
              setSubjects([...subjects, s]);
              setSubjectId(s.id);
              setNewSubject("");
            }}
          >
            <input value={newSubject} onChange={(e) => setNewSubject(e.target.value)} placeholder="নতুন বিষয়" className="flex-1 rounded-lg border px-3 py-2 text-sm" />
            <button className="rounded-lg bg-blue-600 p-2 text-white" aria-label="বিষয় যোগ">
              <Plus className="h-4 w-4" />
            </button>
          </form>
        </Card>

        <Card title="অধ্যায়">
          {subjectId ? (
            <>
              <ol className="space-y-1">
                {subjectChapters.map((c) => (
                  <li key={c.id} className="flex gap-3 rounded-lg px-3 py-2 hover:bg-gray-50">
                    <span className="w-6 text-right font-semibold text-gray-400">{bn(c.number)}</span>
                    <span className="text-gray-800">{c.name}</span>
                  </li>
                ))}
              </ol>
              <form
                className="mt-3 flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  const n = Number(newChapter.number);
                  if (!n || !newChapter.name.trim()) return;
                  setChapters([...chapters, { id: crypto.randomUUID(), subjectId, number: n, name: newChapter.name.trim() }]);
                  setNewChapter({ number: "", name: "" });
                }}
              >
                <input
                  value={newChapter.number}
                  onChange={(e) => setNewChapter({ ...newChapter, number: e.target.value })}
                  placeholder="নং"
                  type="number"
                  className="w-16 rounded-lg border px-2 py-2 text-sm"
                />
                <input
                  value={newChapter.name}
                  onChange={(e) => setNewChapter({ ...newChapter, name: e.target.value })}
                  placeholder="অধ্যায়ের নাম"
                  className="flex-1 rounded-lg border px-3 py-2 text-sm"
                />
                <button className="rounded-lg bg-blue-600 p-2 text-white" aria-label="অধ্যায় যোগ">
                  <Plus className="h-4 w-4" />
                </button>
              </form>
            </>
          ) : (
            <p className="text-sm text-gray-400">আগে একটা বিষয় বেছে নাও</p>
          )}
        </Card>
      </div>
    </>
  );
}
