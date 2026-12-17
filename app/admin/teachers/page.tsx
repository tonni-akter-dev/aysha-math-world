"use client";

import { useState } from "react";
import { Phone, Plus } from "lucide-react";
import { Field, TextInput, isValidPhone } from "@/app/shared/components/auth/fields";
import { Card, Modal, PageHeader } from "@/components/dashboard/ui";
import { bn } from "@/lib/format";
import { batchStudents, batches, teachers as seed } from "@/lib/mock/data";
import { getCourse } from "@/lib/mock/queries";
import type { Teacher } from "@/lib/types";

export default function AdminTeachers() {
  const [teachers, setTeachers] = useState<Teacher[]>(seed);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", subject: "" });
  const [error, setError] = useState("");

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.subject.trim()) return setError("নাম ও বিষয় দাও");
    if (!isValidPhone(form.phone)) return setError("মোবাইল নম্বর ঠিক নেই");
    setTeachers([...teachers, { id: crypto.randomUUID(), ...form }]);
    setForm({ name: "", phone: "", subject: "" });
    setError("");
    setOpen(false);
  };

  return (
    <>
      <PageHeader
        title="শিক্ষক"
        subtitle="নতুন শিক্ষক যোগ করলে তিনি নিজের মোবাইল নম্বর দিয়ে লগইন করে শুধু নিজের ব্যাচ দেখবেন"
        action={
          <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
            <Plus className="h-4 w-4" /> শিক্ষক যোগ করো
          </button>
        }
      />
      <div className="grid gap-5 md:grid-cols-2">
        {teachers.map((t) => {
          const tb = batches.filter((b) => b.teacherId === t.id);
          const students = tb.reduce((n, b) => n + (batchStudents[b.id] ?? []).length, 0);
          return (
            <Card key={t.id}>
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-linear-to-br from-orange-400 to-pink-500 text-xl font-bold text-white">
                  {t.name.slice(0, 1)}
                </div>
                <div className="flex-1">
                  <p className="text-lg font-semibold text-gray-900">{t.name}</p>
                  <p className="text-sm text-gray-500">{t.subject}</p>
                  <p className="mt-0.5 flex items-center gap-1 font-mono text-xs text-gray-500">
                    <Phone className="h-3 w-3" /> {t.phone}
                  </p>
                </div>
                <div className="text-right text-sm text-gray-600">
                  <p>{bn(tb.length)} ব্যাচ</p>
                  <p>{bn(students)} শিক্ষার্থী</p>
                </div>
              </div>
              {tb.length > 0 && (
                <ul className="mt-4 space-y-1 rounded-xl bg-gray-50 p-3 text-sm">
                  {tb.map((b) => (
                    <li key={b.id} className="flex justify-between">
                      <span className="text-gray-800">{getCourse(b.courseId).title}</span>
                      <span className="text-gray-500">{b.name}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          );
        })}
      </div>

      <Modal title="নতুন শিক্ষক" open={open} onClose={() => setOpen(false)}>
        <form onSubmit={save} className="space-y-4">
          <Field label="নাম">
            <TextInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="মোবাইল নম্বর" hint="এই নম্বরে লগইনের লিংক SMS-এ যাবে">
            <TextInput type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01XXXXXXXXX" />
          </Field>
          <Field label="বিষয়">
            <TextInput value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="যেমন: পদার্থবিজ্ঞান" />
          </Field>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button className="w-full rounded-lg bg-blue-600 py-3 font-medium text-white hover:bg-blue-700">যোগ করো</button>
          <p className="text-center text-xs text-gray-500">ব্যাচে বসাতে “কোর্স ও ব্যাচ” পেজ থেকে ব্যাচ খোলো</p>
        </form>
      </Modal>
    </>
  );
}
