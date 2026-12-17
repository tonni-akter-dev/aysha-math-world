"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, ExternalLink, LogOut, Menu, X, type LucideIcon } from "lucide-react";
import logo from "@/public/logo.png";
import { Role, initials, roleHome, roleLabel, signOut, useMockUser } from "@/lib/mock-auth";

export type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean };

/**
 * App frame for the student, teacher and admin areas: sidebar, top bar and a
 * login/role guard. Renders only in the browser because the (mock) session and
 * the relative mock dates both live there.
 */
export default function DashboardShell({
  role,
  nav,
  children,
}: {
  role: Role;
  nav: NavItem[];
  children: React.ReactNode;
}) {
  const user = useMockUser();
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [drawer, setDrawer] = useState(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (mounted && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [mounted, user, pathname, router]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setDrawer(false), [pathname]);

  if (!mounted || !user) {
    return <div className="min-h-screen bg-slate-50" />;
  }

  if (user.role !== role) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 text-center">
        <div className="max-w-sm rounded-2xl bg-white p-8 shadow">
          <p className="text-lg font-semibold text-gray-900">এই অংশটা {roleLabel[role]}দের জন্য</p>
          <p className="mt-2 text-gray-500">তুমি {roleLabel[user.role]} হিসেবে লগইন করেছো।</p>
          <Link
            href={roleHome[user.role]}
            className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white"
          >
            আমার ড্যাশবোর্ডে যাও
          </Link>
        </div>
      </div>
    );
  }

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + "/");

  const logout = () => {
    signOut();
    router.push("/");
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5">
        <Link href="/">
          <Image src={logo} alt="Aysha's Math World" className="h-12 w-auto" priority />
        </Link>
        <button
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
          onClick={() => setDrawer(false)}
          aria-label="মেনু বন্ধ করো"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <p className="px-6 pb-2 pt-4 text-xs font-semibold uppercase tracking-wide text-gray-400">
        {roleLabel[role]} প্যানেল
      </p>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition ${
                active ? "bg-blue-600 text-white shadow-md shadow-blue-200" : "text-gray-600 hover:bg-blue-50 hover:text-blue-700"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-blue-600 to-indigo-600 font-semibold text-white">
            {initials(user.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-gray-900">{user.name}</p>
            <p className="truncate text-xs text-gray-500">{user.phone}</p>
          </div>
          <button onClick={logout} className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600" aria-label="লগআউট">
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r bg-white lg:block">{sidebar}</aside>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-white/90 px-4 backdrop-blur sm:px-6">
          <button
            className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
            onClick={() => setDrawer(true)}
            aria-label="মেনু খোলো"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1" />
          <Link
            href="/"
            className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 sm:flex"
          >
            <ExternalLink className="h-4 w-4" /> মূল সাইট
          </Link>
          <button className="relative rounded-lg p-2 text-gray-600 hover:bg-gray-100" aria-label="নোটিফিকেশন">
            <Bell className="h-5 w-5" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
          </button>
        </header>

        <main className="mx-auto min-w-0 max-w-6xl px-4 py-6 sm:px-6 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
