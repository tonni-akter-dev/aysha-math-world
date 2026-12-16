"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Phone, Mail, MapPin, Facebook, Youtube } from "lucide-react";
import logo from "@/public/logo.png";
import { site } from "@/lib/site";

const navLinks = [
  { href: "/about", label: "আমাদের সম্পর্কে" },
  { href: "/courses", label: "সব কোর্স" },
  { href: "/blog", label: "ব্লগ" },
  { href: "/contact", label: "যোগাযোগ" },
  { href: "/#faq", label: "সাধারণ প্রশ্ন" },
];

const classLinks = [
  { href: "/courses?class=7", label: "শ্রেণী ৭ — গণিত" },
  { href: "/courses?class=8", label: "শ্রেণী ৮ — গণিত" },
  { href: "/courses?class=9", label: "শ্রেণী ৯ — গণিত" },
  { href: "/courses?class=10", label: "SSC — সাধারণ ও উচ্চতর গণিত" },
  { href: "/courses?class=11", label: "HSC — উচ্চতর গণিত" },
];

/** Pages that have their own full-screen layout and no site footer. */
const HIDE_ON = ["/login", "/signup", "/forgot-password"];

const Footer = () => {
  const pathname = usePathname();
  if (HIDE_ON.includes(pathname) || /^\/(dashboard|teacher|admin)(\/|$)/.test(pathname)) return null;

  const { facebook, youtube } = site.social;
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#F3F7FB] text-gray-800 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand */}
        <div className="space-y-4">
          <Link href="/" className="inline-block">
            <Image src={logo} alt={site.name} className="h-auto w-40" />
          </Link>
          <p className="text-sm text-gray-600 leading-relaxed">{site.description}</p>
          {(facebook || youtube) && (
            <div className="flex gap-3 text-blue-600">
              {facebook && (
                <a href={facebook} target="_blank" rel="noreferrer" aria-label="Facebook">
                  <Facebook className="hover:text-blue-800 transition" />
                </a>
              )}
              {youtube && (
                <a href={youtube} target="_blank" rel="noreferrer" aria-label="YouTube">
                  <Youtube className="hover:text-blue-800 transition" />
                </a>
              )}
            </div>
          )}
        </div>

        {/* Navigation */}
        <div>
          <h3 className="font-semibold text-lg mb-4">প্রয়োজনীয় লিংক</h3>
          <ul className="space-y-2 text-gray-600">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-blue-600 transition">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Classes */}
        <div>
          <h3 className="font-semibold text-lg mb-4">শ্রেণী অনুযায়ী কোর্স</h3>
          <ul className="space-y-2 text-gray-600">
            {classLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-blue-600 transition">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="font-semibold text-lg mb-4">যোগাযোগ</h3>
          <ul className="space-y-2 text-gray-600">
            {site.phones.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <Phone className="w-4 h-4 shrink-0" /> {p}
              </li>
            ))}
            {site.emails.map((e) => (
              <li key={e} className="flex items-center gap-2">
                <Mail className="w-4 h-4 shrink-0" /> {e}
              </li>
            ))}
            {site.address && (
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 shrink-0 mt-1" /> {site.address}
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-300 mt-10 pt-4 text-sm flex flex-col md:flex-row justify-between gap-2 px-4 max-w-7xl mx-auto text-gray-500">
        <span>
          © {year} {site.name}। সর্বস্বত্ব সংরক্ষিত।
        </span>
      </div>
    </footer>
  );
};

export default Footer;
