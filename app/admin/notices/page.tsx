"use client";

import { useState } from "react";
import { Megaphone, Send } from "lucide-react";
import { Field, TextInput } from "@/app/shared/components/auth/fields";
import { Badge, Card, PageHeader, Select } from "@/components/dashboard/ui";
import { relDay } from "@/lib/format";
import { batches, notices as seed } from "@/lib/mock/data";
import { courseOfBatch } from "@/lib/mock/queries";
import type { Notice } from "@/lib/types";

export default function AdminNotices() {
  const [list, setList] = useState<Notice[]>(seed);
  const [form, setForm] = useState({ title: "", body: "", batchId: "", sms: false });

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) return;
    setList([
      { id: crypto.randomUUID(), title: form.title.trim(), body: form.body.trim(), batchId: form.batchId || undefined, createdAt: new Date().toISOString() },
      ...list,
    ]);
    setForm({ title: "", body: "", batchId: "", sms: false });
  };

  return (
    <>
      <PageHeader title="নোটিশ" subtitle="সবাইকে বা একটা ব্যাচকে নোটিশ পাঠাও" />
      <div className="grid gap-6 lg:grid-cols-5">
        <Card title="নতুন নোটিশ" className="lg:col-span-2">
          <form onSubmit={send} className="space-y-4">
            <Field label="কাদের জন্য">
              <Select value={form.batchId} onChange={(e) => setForm({ ...form, batchId: e.target.value })}>
                <option value="">সব শিক্ষার্থী</option>
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {courseOfBatch(b.id).title} — {b.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="শিরোনাম">
              <TextInput value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Field>
            <Field label="বিস্তারিত">
              <textarea
                rows={4}
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </Field>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" checked={form.sms} onChange={(e) => setForm({ ...form, sms: e.target.checked })} className="h-4 w-4 accent-blue-600" />
              SMS-ও পাঠাও (প্রতি SMS-এ খরচ হবে)
            </label>
            <button className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 font-medium text-white hover:bg-blue-700">
              <Send className="h-4 w-4" /> পাঠাও
            </button>
          </form>
        </Card>
        <Card title="পাঠানো নোটিশ" className="lg:col-span-3">
          <ul className="space-y-4">
            {list.map((n) => (
              <li key={n.id} className="flex gap-3">
                <Megaphone className="mt-0.5 h-5 w-5 shrink-0 text-orange-500" />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-gray-900">{n.title}</p>
                    <Badge tone={n.batchId ? "blue" : "gray"}>{n.batchId ? courseOfBatch(n.batchId).title : "সবাই"}</Badge>
                  </div>
                  <p className="text-sm text-gray-600">{n.body}</p>
                  <p className="mt-1 text-xs text-gray-400">{relDay(n.createdAt)}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
