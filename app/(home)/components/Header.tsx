"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, Menu, Bell, ChevronDown, X, User, LogOut, LayoutDashboard } from "lucide-react";
import logo from "@/public/logo.png";
import { initials, roleHome, roleLabel, signOut, useMockUser } from "@/lib/mock-auth";

const navLinks = [
  { href: "/courses", label: "কোর্স" },
  { href: "/about", label: "আমাদের সম্পর্কে" },
  { href: "/blog", label: "ব্লগ" },
  { href: "/contact", label: "যোগাযোগ" },
];

const Header = () => {
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = useMockUser();
  const pathname = usePathname();
  const router = useRouter();

  const logout = () => {
    signOut();
    setProfileOpen(false);
    setMobileOpen(false);
    router.push("/");
  };

  const linkClass = (href: string) =>
    `rounded-lg px-4 py-2 text-sm font-medium transition hover:bg-gray-100 hover:text-blue-600 ${
      pathname.startsWith(href) ? "text-blue-600" : "text-gray-700"
    }`;

  return (
    <header className="fixed pt-4 lg:pt-10 top-0 z-50 w-full px-4 lg:px-20">
      <div className="mx-auto container rounded-3xl md:rounded-full border border-gray-200 bg-white/95 backdrop-blur-md px-4 md:px-6">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2" aria-label="হোম">
            <Image src={logo} alt="Aysha's Math World" className="h-14 w-auto" priority />
          </Link>

          {/* ================= DESKTOP NAV ================= */}
          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((l) => (
              <Link key={l.href} href={l.href} className={linkClass(l.href)}>
                {l.label}
              </Link>
            ))}
          </nav>

          {/* ================= RIGHT ACTIONS ================= */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <button
                  type="button"
                  aria-label="নোটিফিকেশন"
                  className="relative flex h-10 w-10 items-center justify-center rounded-lg text-gray-600 transition hover:bg-gray-100 hover:text-blue-600"
                >
                  <Bell className="h-5 w-5" />
                </button>

                <div className="relative hidden md:block">
                  <button
                    type="button"
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 rounded-lg p-1.5 transition hover:bg-gray-100"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-linear-to-r from-blue-600 to-purple-600 text-sm font-semibold text-white">
                      {initials(user.name)}
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 text-gray-500 transition-transform ${profileOpen ? "rotate-180" : ""}`}
                    />
                  </button>

                  {profileOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                      <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
                        <div className="border-b border-gray-100 px-3 py-3">
                          <p className="font-semibold text-gray-900">{user.name}</p>
                          <p className="text-xs text-gray-500">
                            {roleLabel[user.role]} · {user.phone}
                          </p>
                        </div>
                        <Link
                          href={roleHome[user.role]}
                          onClick={() => setProfileOpen(false)}
                          className="mt-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 transition hover:bg-gray-100"
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          ড্যাশবোর্ড
                        </Link>
                        {user.role === "student" && (
                          <Link
                            href="/dashboard/profile"
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 transition hover:bg-gray-100"
                          >
                            <User className="h-4 w-4" />
                            আমার প্রোফাইল
                          </Link>
                        )}
                        {user.role === "student" && (
                          <Link
                            href="/dashboard/courses"
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 transition hover:bg-gray-100"
                          >
                            <BookOpen className="h-4 w-4" />
                            আমার কোর্স
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={logout}
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 transition hover:bg-red-50"
                        >
                          <LogOut className="h-4 w-4" />
                          লগআউট
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden items-center gap-2 md:flex">
                <Link
                  href="/login"
                  className="rounded-full px-4 py-2 text-sm font-medium text-gray-700 transition hover:text-blue-600"
                >
                  লগইন
                </Link>
                <Link
                  href="/signup"
                  className="rounded-full bg-blue-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                >
                  ভর্তি হও
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              type="button"
              aria-label="মেনু"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-700 transition hover:bg-gray-100 md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* ================= MOBILE MENU ================= */}
        {mobileOpen && (
          <div className="border-t border-gray-100 py-4 md:hidden">
            <nav className="flex flex-col gap-1">
              {navLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                  {l.label}
                </Link>
              ))}
            </nav>

            <div className="mt-4 border-t border-gray-100 pt-4">
              {user ? (
                <>
                  <Link
                    href={roleHome[user.role]}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-gray-100"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-linear-to-r from-blue-600 to-purple-600 text-sm font-semibold text-white">
                      {initials(user.name)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                      <p className="text-xs text-gray-500">ড্যাশবোর্ড</p>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    লগআউট
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full border border-blue-600 px-4 py-2.5 text-center text-sm font-medium text-blue-600"
                  >
                    লগইন
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full bg-blue-600 px-4 py-2.5 text-center text-sm font-medium text-white"
                  >
                    ভর্তি হও
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
