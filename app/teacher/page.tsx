"use client";

import { LayoutDashboard } from "lucide-react";
import DashboardShell from "@/components/dashboard/Shell";
import { PageHeader } from "@/components/dashboard/ui";

// Placeholder until the teacher panel is built (phase 1).
export default function Page() {
  return (
    <DashboardShell role="teacher" nav={[{ href: "/teacher", label: "ড্যাশবোর্ড", icon: LayoutDashboard, exact: true }]}>
      <PageHeader title="শীঘ্রই আসছে" subtitle="এই প্যানেল ধাপ ১-এর পরের PR-এ তৈরি হবে।" />
    </DashboardShell>
  );
}
