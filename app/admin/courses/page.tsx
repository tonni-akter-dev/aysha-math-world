"use client";

import { useState } from "react";
import { Pencil, Plus, Users } from "lucide-react";
import { Field, TextInput } from "@/app/shared/components/auth/fields";
import { Badge, Card, Modal, PageHeader, Select } from "@/components/dashboard/ui";
import { bn, taka } from "@/lib/format";
import { batchStudents, batches as seedBatches, classes, courses as seedCourses, subjects, teachers } from "@/lib/mock/data";
import type { Batch, Course } from "@/lib/types";

const covers = ["from-blue-600 to-indigo-600", "from-orange-500 to-pink-500", "from-emerald-500 to-teal-600", "from-purple-600 to-fuchsia-500"];
const emptyCourse: Course = { id: "", title: "", classId: "c9", subjectId: "s9-gm", description: "", price: 800, billing: "monthly", cover: covers[0] };

export default function AdminCourses() {
  const [courses, setCourses] = useState<Course[]>(seedCourses);
  const [batches, setBatches] = useState<Batch[]>(seedBatches);
  const [editing, setEditing] = useState<Course | null>(null);
  const [batchFor, setBatchFor] = useState<string | null>(null);
  const [batchForm, setBatchForm] = useState({ name: "", teacherId: teachers[0].id, schedule: "" });

  const saveCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    setCourses((cs) =>
      editing.id ? cs.map((c) => (c.id === editing.id ? editing : c)) : [...cs, { ...editing, id: crypto.randomUUID(), cover: covers[cs.length % covers.length] }],
    );
    setEditing(null);
  };

  const saveBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchFor || !batchForm.name.trim()) return;
    setBatches((bs) => [
      ...bs,
      { id: crypto.randomUUID(), courseId: batchFor, ...batchForm, startDate: new Date().toISOString(), endDate: new Date().toISOString() },
    ]);
    setBatchFor(null);
    setBatchForm({ name: "", teacherId: teachers[0].id, schedule: "" });
  };

  return (
    <>
      <PageHeader
        title="কোর্স ও ব্যাচ"
        subtitle="কোর্সের দাম ঠিক করো, ব্যাচ খোলো আর শিক্ষক বসাও"
        action={
          <button onClick={() => setEditing({ ...emptyCourse })} className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
            <Plus className="h-4 w-4" /> নতুন কোর্স
          </button>
        }
      />
      <div className="space-y-5">
        {courses.map((c) => {
          const cb = batches.filter((b) => b.courseId === c.id);
          return (
            <Card key={c.id}>
              <div className="flex flex-wrap items-start gap-4">
                <div className={`hidden h-16 w-16 shrink-0 rounded-xl bg-linear-to-br sm:block ${c.cover}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold text-gray-900">{c.title}</h2>
                    <Badge tone="blue">{classes.find((x) => x.id === c.classId)?.name}</Badge>
                    <Badge>{subjects.find((s) => s.id === c.subjectId)?.name ?? "—"}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-gray-500">{c.description}</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-gray-900">{taka(c.price)}</p>
                  <p className="text-xs text-gray-500">
                    {c.billing === "monthly" ? "প্রতি মাসে" : "এককালীন"}
                    {c.oldPrice ? <span className="ml-1 line-through">{taka(c.oldPrice)}</span> : null}
                  </p>
                </div>
                <button onClick={() => setEditing(c)} className="rounded-lg border p-2 text-gray-600 hover:bg-gray-50" aria-label="এডিট">
                  <Pencil className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 rounded-xl bg-gray-50 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-semibold text-gray-700">ব্যাচ ({bn(cb.length)})</p>
                  <button onClick={() => setBatchFor(c.id)} className="text-sm font-medium text-blue-600 hover:underline">
                    + ব্যাচ খোলো
                  </button>
                </div>
                {cb.length === 0 ? (
                  <p className="text-sm text-gray-400">এখনো কোনো ব্যাচ নেই</p>
                ) : (
                  <ul className="divide-y divide-gray-200">
                    {cb.map((b) => (
                      <li key={b.id} className="flex flex-wrap items-center gap-3 py-2 text-sm">
                        <span className="flex-1 font-medium text-gray-900">{b.name}</span>
                        <span className="text-gray-600">{teachers.find((t) => t.id === b.teacherId)?.name}</span>
                        <span className="text-gray-500">{b.schedule}</span>
                        <span className="flex items-center gap-1 text-gray-600">
                          <Users className="h-4 w-4" /> {bn((batchStudents[b.id] ?? []).length)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <Modal title={editing?.id ? "কোর্স এডিট" : "নতুন কোর্স"} open={!!editing} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={saveCourse} className="space-y-4">
            <Field label="কোর্সের নাম">
              <TextInput value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="শ্রেণী">
                <Select value={editing.classId} onChange={(e) => setEditing({ ...editing, classId: e.target.value })}>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="বিষয়">
                <Select value={editing.subjectId} onChange={(e) => setEditing({ ...editing, subjectId: e.target.value })}>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {classes.find((c) => c.id === s.classId)?.name} — {s.name}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label="বিবরণ">
              <textarea
                rows={3}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </Field>
            <div className="grid grid-cols-3 gap-4">
              <Field label="দাম (৳)">
                <TextInput type="number" value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} />
              </Field>
              <Field label="আগের দাম">
                <TextInput
                  type="number"
                  value={editing.oldPrice ?? ""}
                  onChange={(e) => setEditing({ ...editing, oldPrice: e.target.value ? Number(e.target.value) : undefined })}
                />
              </Field>
              <Field label="ধরন">
                <Select value={editing.billing} onChange={(e) => setEditing({ ...editing, billing: e.target.value as Course["billing"] })}>
                  <option value="monthly">মাসিক</option>
                  <option value="one_time">এককালীন</option>
                </Select>
              </Field>
            </div>
            <button className="w-full rounded-lg bg-blue-600 py-3 font-medium text-white hover:bg-blue-700">সেভ করো</button>
          </form>
        )}
      </Modal>

      <Modal title="নতুন ব্যাচ" open={!!batchFor} onClose={() => setBatchFor(null)}>
        <form onSubmit={saveBatch} className="space-y-4">
          <Field label="ব্যাচের নাম">
            <TextInput value={batchForm.name} onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })} placeholder="যেমন: ব্যাচ খ — সকাল ১০টা" />
          </Field>
          <Field label="শিক্ষক">
            <Select value={batchForm.teacherId} onChange={(e) => setBatchForm({ ...batchForm, teacherId: e.target.value })}>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} — {t.subject}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="রুটিন">
            <TextInput value={batchForm.schedule} onChange={(e) => setBatchForm({ ...batchForm, schedule: e.target.value })} placeholder="শনি, সোম, বুধ · সন্ধ্যা ৭:০০" />
          </Field>
          <button className="w-full rounded-lg bg-blue-600 py-3 font-medium text-white hover:bg-blue-700">ব্যাচ খোলো</button>
        </form>
      </Modal>
    </>
  );
}
