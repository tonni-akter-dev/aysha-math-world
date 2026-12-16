"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Field, PasswordInput, TextInput } from "@/app/shared/components/auth/fields";
import { Card, PageHeader } from "@/components/dashboard/ui";
import { initials, useMockUser } from "@/lib/mock-auth";
import { classes, me } from "@/lib/mock/data";

export default function Profile() {
  const user = useMockUser();
  const [form, setForm] = useState({
    name: user?.name ?? me.name,
    guardianPhone: me.guardianPhone ?? "",
    classId: me.classId,
    institution: me.institution ?? "",
  });
  const [saved, setSaved] = useState(false);
  const set = (k: keyof typeof form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setSaved(false);
  };

  return (
    <>
      <PageHeader title="প্রোফাইল" subtitle="তোমার তথ্য ও পাসওয়ার্ড" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="text-center">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-linear-to-br from-blue-600 to-indigo-600 text-3xl font-bold text-white">
            {initials(form.name)}
          </div>
          <p className="mt-4 text-lg font-semibold text-gray-900">{form.name}</p>
          <p className="text-gray-500">{user?.phone}</p>
          <button className="mt-4 rounded-lg border px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">ছবি বদলাও</button>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card title="ব্যক্তিগত তথ্য">
            <form
              className="grid gap-4 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                setSaved(true);
              }}
            >
              <Field label="নাম">
                <TextInput value={form.name} onChange={(e) => set("name", e.target.value)} />
              </Field>
              <Field label="মোবাইল নম্বর" hint="নম্বর বদলাতে অ্যাডমিনের সাথে যোগাযোগ করো">
                <TextInput value={user?.phone ?? ""} disabled className="bg-gray-50" />
              </Field>
              <Field label="শ্রেণী">
                <select
                  value={form.classId}
                  onChange={(e) => set("classId", e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="অভিভাবকের নম্বর">
                <TextInput value={form.guardianPhone} onChange={(e) => set("guardianPhone", e.target.value)} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="স্কুল/কলেজ">
                  <TextInput value={form.institution} onChange={(e) => set("institution", e.target.value)} />
                </Field>
              </div>
              <div className="flex items-center gap-3 sm:col-span-2">
                <button className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700">সেভ করো</button>
                {saved && (
                  <span className="flex items-center gap-1 text-sm text-green-600">
                    <CheckCircle2 className="h-4 w-4" /> সেভ হয়েছে (ডেমো)
                  </span>
                )}
              </div>
            </form>
          </Card>

          <Card title="পাসওয়ার্ড বদলাও">
            <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
              <div className="sm:col-span-2">
                <Field label="বর্তমান পাসওয়ার্ড">
                  <PasswordInput autoComplete="current-password" />
                </Field>
              </div>
              <Field label="নতুন পাসওয়ার্ড">
                <PasswordInput autoComplete="new-password" />
              </Field>
              <Field label="আবার নতুন পাসওয়ার্ড">
                <PasswordInput autoComplete="new-password" />
              </Field>
              <div className="sm:col-span-2">
                <button className="rounded-lg border border-blue-600 px-5 py-2.5 font-medium text-blue-600 hover:bg-blue-50">
                  পাসওয়ার্ড বদলাও
                </button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
