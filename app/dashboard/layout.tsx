"use client";

import { BookOpen, ClipboardCheck, CreditCard, FileText, LayoutDashboard, Trophy, User } from "lucide-react";
import DashboardShell, { NavItem } from "@/components/dashboard/Shell";

const nav: NavItem[] = [
  { href: "/dashboard", label: "ড্যাশবোর্ড", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/courses", label: "আমার কোর্স", icon: BookOpen },
  { href: "/dashboard/homework", label: "হোমওয়ার্ক", icon: FileText },
  { href: "/dashboard/exams", label: "পরীক্ষা", icon: ClipboardCheck },
  { href: "/dashboard/results", label: "রেজাল্ট ও অগ্রগতি", icon: Trophy },
  { href: "/dashboard/payments", label: "পেমেন্ট", icon: CreditCard },
  { href: "/dashboard/profile", label: "প্রোফাইল", icon: User },
];

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell role="student" nav={nav}>
      {children}
    </DashboardShell>
  );
}
