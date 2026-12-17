"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthShell from "@/app/shared/components/auth/AuthShell";
import {
  Field,
  PasswordInput,
  SubmitButton,
  TextInput,
  isValidPhone,
  normalizePhone,
} from "@/app/shared/components/auth/fields";
import { Role, roleHome, roleLabel, signIn } from "@/lib/mock-auth";

const demoNames: Record<Role, string> = {
  student: "ডেমো শিক্ষার্থী",
  teacher: "ডেমো শিক্ষক",
  admin: "ডেমো অ্যাডমিন",
};

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("student");
  const [errors, setErrors] = useState<{ phone?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!isValidPhone(phone)) next.phone = "সঠিক মোবাইল নম্বর দাও (যেমন 01712345678)";
    if (password.length < 6) next.password = "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    // Demo only: real authentication arrives with the backend (phase 2).
    signIn({ name: demoNames[role], phone: normalizePhone(phone), role });
    const nextPath = new URLSearchParams(window.location.search).get("next");
    router.push(nextPath && nextPath.startsWith("/") ? nextPath : roleHome[role]);
  };

  return (
    <AuthShell title="আবার স্বাগতম!" subtitle="তোমার মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে লগইন করো">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Field label="মোবাইল নম্বর" error={errors.phone}>
          <TextInput
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="01XXXXXXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            invalid={!!errors.phone}
          />
        </Field>

        <Field label="পাসওয়ার্ড" error={errors.password}>
          <PasswordInput
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            invalid={!!errors.password}
          />
        </Field>

        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-sm font-medium text-blue-600 hover:underline">
            পাসওয়ার্ড ভুলে গেছেন?
          </Link>
        </div>

        {/* Demo role switch: lets us review each role's screens before the backend exists */}
        <fieldset className="rounded-xl border border-dashed border-orange-300 bg-orange-50 p-3">
          <legend className="px-1 text-xs font-semibold text-orange-700">ডেমো: কোন রোলে ঢুকবে</legend>
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(roleLabel) as Role[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                aria-pressed={role === r}
                className={`rounded-lg px-2 py-2 text-sm font-medium transition ${
                  role === r ? "bg-blue-600 text-white" : "bg-white text-gray-700 hover:bg-blue-50"
                }`}
              >
                {roleLabel[r]}
              </button>
            ))}
          </div>
        </fieldset>

        <SubmitButton loading={loading}>লগইন</SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        এখনো অ্যাকাউন্ট নেই?{" "}
        <Link href="/signup" className="font-medium text-blue-600 hover:underline">
          নতুন অ্যাকাউন্ট খোলো
        </Link>
      </p>
    </AuthShell>
  );
}
