"use client";

import { CalendarDays, ClipboardCheck, FileText, LayoutDashboard, Library, PenLine, Users } from "lucide-react";
import DashboardShell, { NavItem } from "@/components/dashboard/Shell";

const nav: NavItem[] = [
  { href: "/teacher", label: "ড্যাশবোর্ড", icon: LayoutDashboard, exact: true },
  { href: "/teacher/check", label: "খাতা দেখা", icon: PenLine },
  { href: "/teacher/homework", label: "হোমওয়ার্ক", icon: FileText },
  { href: "/teacher/classes", label: "ক্লাস ও রুটিন", icon: CalendarDays },
  { href: "/teacher/students", label: "শিক্ষার্থী", icon: Users },
  { href: "/teacher/exams", label: "পরীক্ষা", icon: ClipboardCheck },
  { href: "/teacher/questions", label: "প্রশ্ন ব্যাংক", icon: Library },
];

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell role="teacher" nav={nav}>
      {children}
    </DashboardShell>
  );
}
