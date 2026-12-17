"use client";

import { usePathname } from "next/navigation";
import Header from "@/app/(home)/components/Header";

const HeaderSwitcher = () => {
  const pathname = usePathname();

  // Full-screen auth pages have their own branding
  if (["/login", "/signup", "/forgot-password"].includes(pathname)) return null;

  // Dashboards (student, teacher, admin) have their own app frame
  if (/^\/(dashboard|teacher|admin)(\/|$)/.test(pathname)) return null;

  // Main site header everywhere else
  return <Header />;
};

export default HeaderSwitcher;
