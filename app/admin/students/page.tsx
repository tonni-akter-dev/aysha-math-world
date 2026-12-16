"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Badge, Card, PageHeader, Select } from "@/components/dashboard/ui";
import { bn, fmtDate } from "@/lib/format";
import { batchStudents, classes, students } from "@/lib/mock/data";
import { courseOfBatch } from "@/lib/mock/queries";
import { usePayments } from "@/lib/mock/store";

export default function AdminStudents() {
  const payments = usePayments();
  const [q, setQ] = useState("");
  const [cls, setCls] = useState("");
  const list = students.filter(
    (s) => (!q || s.name.includes(q) || s.phone.includes(q)) && (!cls || s.classId === cls),
  );

  return (
    <>
      <PageHeader title="শিক্ষার্থী" subtitle={`মোট ${bn(students.length)} জন`} />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-60 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="নাম বা মোবাইল নম্বর দিয়ে খোঁজো"
            className="w-full rounded-lg border border-gray-300 py-3 pl-9 pr-3 outline-none focus:border-blue-500"
          />
        </div>
        <Select value={cls} onChange={(e) => setCls(e.target.value)} className="w-auto!">
          <option value="">সব শ্রেণী</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="text-left text-gray-500">
              <tr>
                <th className="pb-2 font-medium">নাম</th>
                <th className="pb-2 font-medium">মোবাইল</th>
                <th className="pb-2 font-medium">শ্রেণী</th>
                <th className="pb-2 font-medium">ব্যাচ</th>
                <th className="pb-2 font-medium">শেষ পেমেন্ট</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {list.map((s) => {
                const sb = Object.entries(batchStudents)
                  .filter(([, ids]) => ids.includes(s.id))
                  .map(([bid]) => courseOfBatch(bid).title);
                const last = payments.filter((p) => p.studentId === s.id).sort((a, b) => b.paidAt.localeCompare(a.paidAt))[0];
                return (
                  <tr key={s.id}>
                    <td className="py-3">
                      <p className="font-medium text-gray-900">{s.name}</p>
                      {s.institution && <p className="text-xs text-gray-400">{s.institution}</p>}
                    </td>
                    <td className="py-3 font-mono text-gray-600">
                      {s.phone}
                      {s.guardianPhone && <p className="text-xs text-gray-400">অভিভাবক: {s.guardianPhone}</p>}
                    </td>
                    <td className="py-3 text-gray-600">{classes.find((c) => c.id === s.classId)?.name}</td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-1">
                        {sb.map((t) => (
                          <Badge key={t} tone="blue">
                            {t}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 text-gray-600">
                      {last ? (
                        <>
                          {fmtDate(last.paidAt)} {last.status === "pending" && <Badge tone="orange">যাচাই বাকি</Badge>}
                        </>
                      ) : (
                        "—"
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
