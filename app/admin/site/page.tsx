"use client";

import { useState } from "react";
import { CheckCircle2, Plus, Trash2 } from "lucide-react";
import { Field, TextInput } from "@/app/shared/components/auth/fields";
import { Card, PageHeader } from "@/components/dashboard/ui";
import { paymentAccounts } from "@/lib/mock/data";
import { site, testimonials as seedReviews, type Testimonial } from "@/lib/site";

/**
 * Editable copy of lib/site.ts. In phase 2 this saves to the SiteContent table
 * and the public site reads from there instead of the file.
 */
export default function AdminSite() {
  const [info, setInfo] = useState({
    phones: site.phones.join(", "),
    emails: site.emails.join(", "),
    address: site.address,
    facebook: site.social.facebook,
    youtube: site.social.youtube,
    years: String(site.stats.yearsOfExperience),
    students: site.stats.enrolledStudents,
  });
  const [accounts, setAccounts] = useState(paymentAccounts);
  const [reviews, setReviews] = useState<Testimonial[]>(seedReviews);
  const [draft, setDraft] = useState<Testimonial>({ name: "", role: "", text: "" });
  const [saved, setSaved] = useState(false);
  const set = (k: keyof typeof info, v: string) => {
    setInfo({ ...info, [k]: v });
    setSaved(false);
  };

  return (
    <>
      <PageHeader
        title="ওয়েবসাইট কনটেন্ট"
        subtitle="হোম পেজ ও ফুটারে যা দেখায়"
        action={
          <div className="flex items-center gap-3">
            {saved && (
              <span className="flex items-center gap-1 text-sm text-green-600">
                <CheckCircle2 className="h-4 w-4" /> সেভ হয়েছে (ডেমো)
              </span>
            )}
            <button onClick={() => setSaved(true)} className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700">
              সব সেভ করো
            </button>
          </div>
        }
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="যোগাযোগ">
          <div className="space-y-4">
            <Field label="ফোন (কমা দিয়ে একাধিক)">
              <TextInput value={info.phones} onChange={(e) => set("phones", e.target.value)} />
            </Field>
            <Field label="ইমেইল">
              <TextInput value={info.emails} onChange={(e) => set("emails", e.target.value)} />
            </Field>
            <Field label="ঠিকানা">
              <TextInput value={info.address} onChange={(e) => set("address", e.target.value)} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Facebook পেজ">
                <TextInput value={info.facebook} onChange={(e) => set("facebook", e.target.value)} placeholder="https://facebook.com/…" />
              </Field>
              <Field label="YouTube চ্যানেল">
                <TextInput value={info.youtube} onChange={(e) => set("youtube", e.target.value)} placeholder="https://youtube.com/…" />
              </Field>
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <Card title="হোম পেজের সংখ্যা">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="অভিজ্ঞতা (বছর)">
                <TextInput type="number" value={info.years} onChange={(e) => set("years", e.target.value)} />
              </Field>
              <Field label="ভর্তি শিক্ষার্থী">
                <TextInput value={info.students} onChange={(e) => set("students", e.target.value)} />
              </Field>
            </div>
          </Card>
          <Card title="পেমেন্ট নম্বর (ম্যানুয়াল)">
            <ul className="space-y-3">
              {accounts.map((a, i) => (
                <li key={i} className="grid grid-cols-2 gap-2">
                  <TextInput value={a.method} onChange={(e) => setAccounts(accounts.map((x, j) => (j === i ? { ...x, method: e.target.value } : x)))} />
                  <TextInput value={a.number} onChange={(e) => setAccounts(accounts.map((x, j) => (j === i ? { ...x, number: e.target.value } : x)))} />
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-gray-500">শিক্ষার্থী checkout-এ এই নম্বরে টাকা পাঠিয়ে TrxID দেবে</p>
          </Card>
        </div>

        <Card title="শিক্ষার্থী ও অভিভাবকের মতামত" className="lg:col-span-2">
          <p className="mb-4 text-sm text-gray-500">শুধু আসল মতামত দাও, অনুমতি নিয়ে। একটাও না থাকলে হোম পেজে এই অংশ লুকানো থাকে।</p>
          {reviews.length > 0 && (
            <ul className="mb-4 grid gap-3 md:grid-cols-2">
              {reviews.map((r, i) => (
                <li key={i} className="rounded-xl border p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{r.name}</p>
                      <p className="text-xs text-gray-500">{r.role}</p>
                    </div>
                    <button onClick={() => setReviews(reviews.filter((_, j) => j !== i))} className="text-red-500" aria-label="মুছে ফেলো">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-2 text-sm text-gray-700">{r.text}</p>
                </li>
              ))}
            </ul>
          )}
          <form
            className="grid gap-3 md:grid-cols-[1fr_1fr_2fr_auto]"
            onSubmit={(e) => {
              e.preventDefault();
              if (!draft.name.trim() || !draft.text.trim()) return;
              setReviews([...reviews, draft]);
              setDraft({ name: "", role: "", text: "" });
            }}
          >
            <TextInput value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="নাম" />
            <TextInput value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value })} placeholder="যেমন: SSC ২০২৬, অভিভাবক" />
            <TextInput value={draft.text} onChange={(e) => setDraft({ ...draft, text: e.target.value })} placeholder="মতামত" />
            <button className="flex items-center justify-center gap-1 rounded-lg bg-blue-600 px-4 font-medium text-white hover:bg-blue-700">
              <Plus className="h-4 w-4" /> যোগ
            </button>
          </form>
        </Card>
      </div>
    </>
  );
}
