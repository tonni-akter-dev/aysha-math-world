"use client";

import { BookOpen, CreditCard, GraduationCap, Layers, LayoutDashboard, Megaphone, Settings, Users } from "lucide-react";
import DashboardShell, { NavItem } from "@/components/dashboard/Shell";

const nav: NavItem[] = [
  { href: "/admin", label: "ড্যাশবোর্ড", icon: LayoutDashboard, exact: true },
  { href: "/admin/payments", label: "পেমেন্ট", icon: CreditCard },
  { href: "/admin/students", label: "শিক্ষার্থী", icon: Users },
  { href: "/admin/courses", label: "কোর্স ও ব্যাচ", icon: BookOpen },
  { href: "/admin/teachers", label: "শিক্ষক", icon: GraduationCap },
  { href: "/admin/catalog", label: "শ্রেণী, বিষয়, অধ্যায়", icon: Layers },
  { href: "/admin/notices", label: "নোটিশ", icon: Megaphone },
  { href: "/admin/site", label: "ওয়েবসাইট কনটেন্ট", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell role="admin" nav={nav}>
      {children}
    </DashboardShell>
  );
}
