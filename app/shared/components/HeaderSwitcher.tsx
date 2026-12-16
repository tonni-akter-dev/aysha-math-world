"use client";

import { usePathname } from "next/navigation";
import Header from "@/app/(home)/components/Header";
import Header2 from "./Header2";

const HeaderSwitcher = () => {
  const pathname = usePathname();

  // Full-screen auth pages have their own branding
  if (["/login", "/signup", "/forgot-password"].includes(pathname)) return null;

  // Dashboard pages use the compact header
  if (pathname === "/user/profile") {
    return <Header2 />;
  }

  // Main site header everywhere else
  return <Header />;
};

export default HeaderSwitcher;
