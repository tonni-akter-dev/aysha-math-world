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
import { roleHome, signIn } from "@/lib/mock-auth";

const classes = [
  { value: "7", label: "শ্রেণী ৭" },
  { value: "8", label: "শ্রেণী ৮" },
  { value: "9", label: "শ্রেণী ৯" },
  { value: "10", label: "শ্রেণী ১০ (SSC)" },
  { value: "11", label: "শ্রেণী ১১ (HSC)" },
  { value: "12", label: "শ্রেণী ১২ (HSC)" },
];

type Form = {
  name: string;
  phone: string;
  className: string;
  institution: string;
  guardianPhone: string;
  password: string;
  confirm: string;
  agree: boolean;
};

type Errors = Partial<Record<keyof Form, string>>;

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState<Form>({
    name: "",
    phone: "",
    className: "",
    institution: "",
    guardianPhone: "",
    password: "",
    confirm: "",
    agree: false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (form.name.trim().length < 3) next.name = "পুরো নাম লেখো";
    if (!isValidPhone(form.phone)) next.phone = "সঠিক মোবাইল নম্বর দাও (যেমন 01712345678)";
    if (!form.className) next.className = "তোমার শ্রেণী বেছে নাও";
    if (form.guardianPhone && !isValidPhone(form.guardianPhone)) next.guardianPhone = "নম্বরটা ঠিক নেই";
    if (form.password.length < 6) next.password = "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের";
    if (form.confirm !== form.password) next.confirm = "দুটো পাসওয়ার্ড মেলেনি";
    if (!form.agree) next.agree = "শর্তাবলীতে সম্মতি দিতে হবে";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    // Demo only: phase 2 sends this to the API and verifies the phone with an OTP.
    signIn({ name: form.name.trim(), phone: normalizePhone(form.phone), role: "student" });
    router.push(roleHome.student);
  };

  return (
    <AuthShell title="নতুন অ্যাকাউন্ট খোলো" subtitle="২ মিনিটে অ্যাকাউন্ট খুলে কোর্সে ভর্তি হও">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="তোমার নাম" error={errors.name}>
          <TextInput
            autoComplete="name"
            placeholder="যেমন: আয়েশা সিদ্দিকা"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            invalid={!!errors.name}
          />
        </Field>

        <Field label="মোবাইল নম্বর" error={errors.phone} hint="এই নম্বরে একটা কোড (OTP) যাবে">
          <TextInput
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="01XXXXXXXXX"
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
            invalid={!!errors.phone}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="শ্রেণী" error={errors.className}>
            <select
              value={form.className}
              onChange={(e) => set("className", e.target.value)}
              aria-invalid={!!errors.className || undefined}
              className={`w-full rounded-lg border bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 ${
                errors.className ? "border-red-400" : "border-gray-300"
              }`}
            >
              <option value="">বেছে নাও</option>
              {classes.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="অভিভাবকের নম্বর (ঐচ্ছিক)" error={errors.guardianPhone}>
            <TextInput
              type="tel"
              inputMode="tel"
              placeholder="01XXXXXXXXX"
              value={form.guardianPhone}
              onChange={(e) => set("guardianPhone", e.target.value)}
              invalid={!!errors.guardianPhone}
            />
          </Field>
        </div>

        <Field label="স্কুল/কলেজ (ঐচ্ছিক)">
          <TextInput
            placeholder="প্রতিষ্ঠানের নাম"
            value={form.institution}
            onChange={(e) => set("institution", e.target.value)}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="পাসওয়ার্ড" error={errors.password}>
            <PasswordInput
              autoComplete="new-password"
              placeholder="কমপক্ষে ৬ অক্ষর"
              value={form.password}
              onChange={(e) => set("password", e.target.value)}
              invalid={!!errors.password}
            />
          </Field>
          <Field label="আবার পাসওয়ার্ড" error={errors.confirm}>
            <PasswordInput
              autoComplete="new-password"
              placeholder="আবার লেখো"
              value={form.confirm}
              onChange={(e) => set("confirm", e.target.value)}
              invalid={!!errors.confirm}
            />
          </Field>
        </div>

        <div>
          <label className="flex items-start gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={form.agree}
              onChange={(e) => set("agree", e.target.checked)}
              className="mt-1 h-4 w-4 accent-blue-600"
            />
            আমি শর্তাবলী ও গোপনীয়তা নীতি পড়েছি এবং মেনে নিচ্ছি
          </label>
          {errors.agree && <p className="mt-1 text-sm text-red-600">{errors.agree}</p>}
        </div>

        <SubmitButton loading={loading}>অ্যাকাউন্ট খোলো</SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        আগেই অ্যাকাউন্ট আছে?{" "}
        <Link href="/login" className="font-medium text-blue-600 hover:underline">
          লগইন করো
        </Link>
      </p>
    </AuthShell>
  );
}
