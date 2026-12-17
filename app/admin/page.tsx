"use client";

import Link from "next/link";
import { BookOpen, CreditCard, GraduationCap, Users, Wallet } from "lucide-react";
import { Badge, Card, EmptyState, PageHeader, StatCard } from "@/components/dashboard/ui";
import { bn, fmtDateTime, taka } from "@/lib/format";
import { courses, students, teachers } from "@/lib/mock/data";
import { getCourse, getStudent, monthlyRevenue } from "@/lib/mock/queries";
import { usePayments } from "@/lib/mock/store";

export default function AdminHome() {
  const payments = usePayments();
  const pending = payments.filter((p) => p.status === "pending");
  const revenue = monthlyRevenue(6);
  const thisMonth = revenue.at(-1)?.total ?? 0;
  const lastMonth = revenue.at(-2)?.total ?? 0;
  const peak = Math.max(1, ...revenue.map((r) => r.total));
  const recent = payments.filter((p) => p.status === "paid").sort((a, b) => b.paidAt.localeCompare(a.paidAt)).slice(0, 6);

  return (
    <>
      <PageHeader title="অ্যাডমিন ড্যাশবোর্ড" subtitle="আয়, পেমেন্ট যাচাই আর পুরো প্ল্যাটফর্মের অবস্থা" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          icon={Wallet}
          label="এই মাসের আয়"
          value={taka(thisMonth)}
          hint={lastMonth ? `গত মাসে ${taka(lastMonth)}` : undefined}
          tone="green"
        />
        <StatCard icon={CreditCard} label="যাচাই বাকি পেমেন্ট" value={bn(pending.length)} tone="orange" />
        <StatCard icon={Users} label="শিক্ষার্থী" value={bn(students.length)} tone="blue" />
        <StatCard icon={GraduationCap} label="শিক্ষক · কোর্স" value={`${bn(teachers.length)} · ${bn(courses.length)}`} tone="purple" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="গত ৬ মাসের আয়" className="lg:col-span-2">
          <div className="flex h-56 items-end gap-3 border-b border-gray-200 pb-0">
            {revenue.map((r, i) => (
              <div key={r.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                <span className="text-xs font-medium text-gray-600">{r.total ? taka(r.total) : ""}</span>
                <div
                  className={`w-full max-w-14 rounded-t-md ${i === revenue.length - 1 ? "bg-blue-600" : "bg-blue-200"}`}
                  style={{ height: `${(r.total / peak) * 80}%` }}
                  title={`${r.label}: ${taka(r.total)}`}
                />
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-3">
            {revenue.map((r) => (
              <span key={r.key} className="flex-1 text-center text-xs text-gray-500">
                {r.label}
              </span>
            ))}
          </div>
        </Card>

        <Card
          title="যাচাই বাকি পেমেন্ট"
          action={
            <Link href="/admin/payments" className="text-sm text-blue-600 hover:underline">
              সব দেখো
            </Link>
          }
        >
          {pending.length === 0 ? (
            <EmptyState icon={CreditCard} text="সব পেমেন্ট যাচাই করা হয়েছে" />
          ) : (
            <ul className="space-y-3">
              {pending.map((p) => (
                <li key={p.id} className="rounded-xl bg-orange-50 p-3">
                  <div className="flex justify-between">
                    <span className="font-medium text-gray-900">{getStudent(p.studentId).name}</span>
                    <span className="font-semibold">{taka(p.amount)}</span>
                  </div>
                  <p className="text-sm text-gray-600">{getCourse(p.courseId).title}</p>
                  <p className="font-mono text-xs text-gray-500">{p.trxId}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="সাম্প্রতিক পেমেন্ট" className="lg:col-span-3">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="text-left text-gray-500">
                <tr>
                  <th className="pb-2 font-medium">শিক্ষার্থী</th>
                  <th className="pb-2 font-medium">কোর্স</th>
                  <th className="pb-2 font-medium">সময়</th>
                  <th className="pb-2 text-right font-medium">টাকা</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {recent.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 font-medium text-gray-900">{getStudent(p.studentId).name}</td>
                    <td className="py-3 text-gray-600">{getCourse(p.courseId).title}</td>
                    <td className="py-3 text-gray-600">{fmtDateTime(p.paidAt)}</td>
                    <td className="py-3 text-right font-semibold">
                      {taka(p.amount)} <Badge tone="green">{p.method}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
      <p className="mt-6 flex items-center gap-2 text-sm text-gray-500">
        <BookOpen className="h-4 w-4" /> সব তথ্য এখন ডেমো; backend যুক্ত হলে আসল হিসাব দেখাবে।
      </p>
    </>
  );
}
