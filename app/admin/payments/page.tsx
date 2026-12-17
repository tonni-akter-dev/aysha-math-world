"use client";

import { useState } from "react";
import { Check, Plus, Search, X } from "lucide-react";
import { Field, TextInput } from "@/app/shared/components/auth/fields";
import { Badge, Card, Modal, PageHeader, Select, Tabs, type Tone } from "@/components/dashboard/ui";
import { fmtDateTime, taka } from "@/lib/format";
import { courses, students } from "@/lib/mock/data";
import { getCourse, getStudent } from "@/lib/mock/queries";
import { addPayment, setPaymentStatus, usePayments } from "@/lib/mock/store";
import type { Payment } from "@/lib/types";

type Filter = "pending" | "paid" | "all";
const statusText: Record<Payment["status"], [string, Tone | "gray"]> = {
  pending: ["যাচাই বাকি", "orange"],
  paid: ["পরিশোধিত", "green"],
  failed: ["বাতিল", "red"],
  refunded: ["ফেরত", "gray"],
};
const methodText: Record<Payment["method"], string> = { bkash: "bKash", nagad: "Nagad", rocket: "Rocket", card: "কার্ড", cash: "নগদ" };

export default function AdminPayments() {
  const payments = usePayments();
  const [filter, setFilter] = useState<Filter>("pending");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ studentId: students[0].id, courseId: courses[0].id, amount: String(courses[0].price), method: "cash" as Payment["method"], trxId: "" });

  const list = payments
    .filter((p) => filter === "all" || p.status === filter)
    .filter((p) => {
      if (!q) return true;
      const s = getStudent(p.studentId);
      return s.name.includes(q) || s.phone.includes(q) || p.trxId.toLowerCase().includes(q.toLowerCase());
    })
    .sort((a, b) => b.paidAt.localeCompare(a.paidAt));
  const count = (f: Filter) => payments.filter((p) => f === "all" || p.status === f).length;

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    addPayment({
      id: crypto.randomUUID(),
      studentId: form.studentId,
      courseId: form.courseId,
      amount: Number(form.amount) || 0,
      method: form.method,
      trxId: form.trxId || "MANUAL",
      status: "paid",
      paidAt: new Date().toISOString(),
    });
    setOpen(false);
    setFilter("paid");
  };

  return (
    <>
      <PageHeader
        title="পেমেন্ট"
        subtitle="bKash/Nagad-এর TrxID মিলিয়ে যাচাই করো; যাচাই হলেই শিক্ষার্থীর কোর্স চালু হবে"
        action={
          <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
            <Plus className="h-4 w-4" /> হাতে পেমেন্ট যোগ
          </button>
        }
      />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Tabs
          value={filter}
          onChange={setFilter}
          items={[
            { value: "pending", label: "যাচাই বাকি", count: count("pending") },
            { value: "paid", label: "পরিশোধিত", count: count("paid") },
            { value: "all", label: "সব", count: count("all") },
          ]}
        />
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="নাম, মোবাইল বা TrxID"
            className="w-full rounded-lg border border-gray-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
          />
        </div>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="text-left text-gray-500">
              <tr>
                <th className="pb-2 font-medium">শিক্ষার্থী</th>
                <th className="pb-2 font-medium">কোর্স</th>
                <th className="pb-2 font-medium">মাধ্যম ও TrxID</th>
                <th className="pb-2 font-medium">সময়</th>
                <th className="pb-2 text-right font-medium">টাকা</th>
                <th className="pb-2 text-right font-medium">অবস্থা</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {list.map((p) => {
                const s = getStudent(p.studentId);
                return (
                  <tr key={p.id}>
                    <td className="py-3">
                      <p className="font-medium text-gray-900">{s.name}</p>
                      <p className="font-mono text-xs text-gray-400">{s.phone}</p>
                    </td>
                    <td className="py-3 text-gray-600">{getCourse(p.courseId).title}</td>
                    <td className="py-3">
                      {methodText[p.method]} <span className="font-mono text-xs text-gray-500">{p.trxId}</span>
                    </td>
                    <td className="py-3 text-gray-600">{fmtDateTime(p.paidAt)}</td>
                    <td className="py-3 text-right font-semibold">{taka(p.amount)}</td>
                    <td className="py-3 text-right">
                      {p.status === "pending" ? (
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => setPaymentStatus(p.id, "paid")}
                            className="flex items-center gap-1 rounded-lg bg-green-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-green-700"
                          >
                            <Check className="h-3.5 w-3.5" /> যাচাই হয়েছে
                          </button>
                          <button
                            onClick={() => setPaymentStatus(p.id, "failed")}
                            className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                            aria-label="বাতিল"
                            title="TrxID মেলেনি — বাতিল"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <Badge tone={statusText[p.status][1]}>{statusText[p.status][0]}</Badge>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal title="হাতে পেমেন্ট যোগ (নগদ বা অন্য মাধ্যম)" open={open} onClose={() => setOpen(false)}>
        <form onSubmit={save} className="space-y-4">
          <Field label="শিক্ষার্থী">
            <Select value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })}>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — {s.phone}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="কোর্স">
            <Select
              value={form.courseId}
              onChange={(e) => setForm({ ...form, courseId: e.target.value, amount: String(getCourse(e.target.value).price) })}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="টাকা">
              <TextInput type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            </Field>
            <Field label="মাধ্যম">
              <Select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value as Payment["method"] })}>
                {Object.entries(methodText).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label="TrxID / রসিদ নম্বর (ঐচ্ছিক)">
            <TextInput value={form.trxId} onChange={(e) => setForm({ ...form, trxId: e.target.value })} />
          </Field>
          <button className="w-full rounded-lg bg-blue-600 py-3 font-medium text-white hover:bg-blue-700">সেভ করো ও কোর্স চালু করো</button>
        </form>
      </Modal>
    </>
  );
}
