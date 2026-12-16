import Image from "next/image";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import logo from "@/public/logo.png";
import { site } from "@/lib/site";

const points = [
  "লাইভ ক্লাস ও রেকর্ডেড ভিডিও",
  "হোমওয়ার্কের খাতায় শিক্ষকের দাগ ও নম্বর",
  "MCQ ও সৃজনশীল পরীক্ষা, সাথে সাথে রেজাল্ট",
];

/** Two-column layout shared by login, signup and password reset. */
export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#f0f6ff]">
      {/* Brand panel */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-linear-to-br from-blue-700 via-blue-600 to-indigo-600 p-12 text-white">
        <Link href="/" className="inline-flex w-fit rounded-2xl bg-white px-4 py-2">
          <Image src={logo} alt={site.name} className="h-14 w-auto" priority />
        </Link>

        <div className="relative z-10 max-w-md">
          <h2 className="text-4xl font-bold leading-tight">গণিত এখন আর ভয়ের বিষয় নয়</h2>
          <p className="mt-4 text-blue-100">{site.description}</p>
          <ul className="mt-8 space-y-3">
            {points.map((p) => (
              <li key={p} className="flex items-center gap-3 text-blue-50">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-orange-300" />
                {p}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-blue-200">© {new Date().getFullYear()} {site.name}</p>

        {/* decorative math symbols */}
        <div aria-hidden className="pointer-events-none absolute inset-0 select-none font-mono text-white/10">
          <span className="absolute right-16 top-24 text-8xl">π</span>
          <span className="absolute right-40 top-1/2 text-7xl">∑</span>
          <span className="absolute bottom-24 right-12 text-6xl">√x</span>
          <span className="absolute bottom-40 left-1/2 text-5xl">∫</span>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-8 inline-block lg:hidden">
            <Image src={logo} alt={site.name} className="h-14 w-auto" priority />
          </Link>
          <div className="rounded-2xl bg-white p-6 shadow-xl shadow-blue-100 sm:p-8">
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">{title}</h1>
            {subtitle && <p className="mt-2 text-gray-500">{subtitle}</p>}
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
