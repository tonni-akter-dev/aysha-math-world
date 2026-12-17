"use client";

import { AlertCircle, Download } from "lucide-react";
import { Badge, Card, PageHeader, type Tone } from "@/components/dashboard/ui";
import { daysUntil, fmtDate, relDay, taka } from "@/lib/format";
import { me, payments } from "@/lib/mock/data";
import { getCourse, myEnrollments } from "@/lib/mock/queries";
import type { Payment } from "@/lib/types";

const statusLabel: Record<Payment["status"], [string, Tone | "gray"]> = {
  paid: ["পরিশোধিত", "green"],
  pending: ["যাচাই হচ্ছে", "orange"],
  failed: ["ব্যর্থ", "red"],
  refunded: ["ফেরত", "gray"],
};
const methodLabel: Record<Payment["method"], string> = {
  bkash: "bKash",
  nagad: "Nagad",
  rocket: "Rocket",
  card: "কার্ড",
  cash: "নগদ",
};

export default function Payments() {
  const mine = payments.filter((p) => p.studentId === me.id).sort((a, b) => b.paidAt.localeCompare(a.paidAt));
  const dueSoon = myEnrollments().filter((e) => daysUntil(e.validUntil) < 20);

  return (
    <>
      <PageHeader title="পেমেন্ট" subtitle="মাসিক ফি ও পেমেন্টের ইতিহাস" />

      {dueSoon.length > 0 && (
        <div className="mb-6 space-y-3">
          {dueSoon.map((e) => (
            <div key={e.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-orange-200 bg-orange-50 p-4">
              <AlertCircle className="h-5 w-5 text-orange-500" />
              <p className="flex-1 text-gray-800">
                <span className="font-medium">{e.course.title}</span> এর মেয়াদ {relDay(e.validUntil)} ({fmtDate(e.validUntil)}) শেষ হবে।
              </p>
              <button className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600">
                {taka(e.course.price)} পরিশোধ করো
              </button>
            </div>
          ))}
        </div>
      )}

      <Card title="পেমেন্টের ইতিহাস">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-gray-500">
              <tr>
                <th className="pb-2 font-medium">তারিখ</th>
                <th className="pb-2 font-medium">কোর্স</th>
                <th className="pb-2 font-medium">মাধ্যম</th>
                <th className="pb-2 text-right font-medium">টাকা</th>
                <th className="pb-2 text-right font-medium">অবস্থা</th>
                <th className="pb-2" />
              </tr>
            </thead>
            <tbody className="divide-y">
              {mine.map((p) => {
                const [label, tone] = statusLabel[p.status];
                return (
                  <tr key={p.id}>
                    <td className="py-3 text-gray-700">{fmtDate(p.paidAt)}</td>
                    <td className="py-3">
                      <p className="font-medium text-gray-900">{getCourse(p.courseId).title}</p>
                      {p.period && <p className="text-xs text-gray-400">{p.period} মাসের ফি</p>}
                    </td>
                    <td className="py-3 text-gray-700">
                      {methodLabel[p.method]}
                      <p className="font-mono text-xs text-gray-400">{p.trxId}</p>
                    </td>
                    <td className="py-3 text-right font-semibold">{taka(p.amount)}</td>
                    <td className="py-3 text-right">
                      <Badge tone={tone}>{label}</Badge>
                    </td>
                    <td className="py-3 text-right">
                      {p.status === "paid" && (
                        <button className="rounded-lg p-2 text-gray-500 hover:bg-gray-100" aria-label="রসিদ ডাউনলোড" title="রসিদ ডাউনলোড">
                          <Download className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
