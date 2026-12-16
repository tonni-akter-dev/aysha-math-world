"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Plus, Trash2 } from "lucide-react";
import { Field, TextInput } from "@/app/shared/components/auth/fields";
import { Card, PageHeader } from "@/components/dashboard/ui";
import { bn } from "@/lib/format";
import { chapters } from "@/lib/mock/data";
import { teacherBatches } from "@/lib/mock/queries";
import { addAssignment } from "@/lib/mock/store";

const BN_PART = ["ক", "খ", "গ", "ঘ", "ঙ", "চ"];

export default function NewHomework() {
  const router = useRouter();
  const batches = teacherBatches();
  const [batchId, setBatchId] = useState(batches[0]?.id ?? "");
  const subjectId = batches.find((b) => b.id === batchId)?.course.subjectId;
  const chapterOptions = chapters.filter((c) => c.subjectId === subjectId);
  const [chapterId, setChapterId] = useState("");
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [image, setImage] = useState<string>();
  const [due, setDue] = useState("");
  const [parts, setParts] = useState([
    { label: "১(ক)", max: 2 },
    { label: "১(খ)", max: 4 },
    { label: "১(গ)", max: 4 },
  ]);
  const [error, setError] = useState("");
  const total = parts.reduce((t, p) => t + (Number(p.max) || 0), 0);

  const setPart = (i: number, patch: Partial<{ label: string; max: number }>) =>
    setParts((ps) => ps.map((p, j) => (j === i ? { ...p, ...patch } : p)));

  const addPart = () => {
    const n = parts.length;
    setParts([...parts, { label: `১(${BN_PART[n] ?? bn(n + 1)})`, max: 2 }]);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !instructions.trim() || !due || !chapterId) return setError("শিরোনাম, অধ্যায়, নির্দেশনা আর শেষ সময় দিতে হবে");
    if (parts.some((p) => !p.label.trim() || !(p.max > 0))) return setError("প্রতিটি প্রশ্নের নাম ও নম্বর দাও");
    addAssignment({
      id: `a-${crypto.randomUUID()}`,
      batchId,
      title: title.trim(),
      instructions: instructions.trim(),
      chapterId,
      questionImage: image,
      parts,
      dueAt: new Date(due).toISOString(),
      createdAt: new Date().toISOString(),
    });
    router.push("/teacher/homework");
  };

  return (
    <>
      <PageHeader title="নতুন হোমওয়ার্ক" back={{ href: "/teacher/homework", label: "সব হোমওয়ার্ক" }} />
      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-3" noValidate>
        <div className="space-y-6 lg:col-span-2">
          <Card title="প্রশ্ন">
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="ব্যাচ">
                  <select
                    value={batchId}
                    onChange={(e) => {
                      setBatchId(e.target.value);
                      setChapterId("");
                    }}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3"
                  >
                    {batches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.course.title} — {b.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="অধ্যায়">
                  <select value={chapterId} onChange={(e) => setChapterId(e.target.value)} className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3">
                    <option value="">বেছে নাও</option>
                    {chapterOptions.map((c) => (
                      <option key={c.id} value={c.id}>
                        অধ্যায় {bn(c.number)}: {c.name}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field label="শিরোনাম">
                <TextInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="যেমন: অনুশীলনী ৬.২" />
              </Field>
              <Field label="নির্দেশনা">
                <textarea
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  rows={4}
                  placeholder="কোন প্রশ্নগুলো করতে হবে, কীভাবে জমা দেবে…"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                />
              </Field>
              <div>
                <span className="mb-1.5 block text-sm font-medium text-gray-700">প্রশ্নের ছবি (ঐচ্ছিক)</span>
                {image ? (
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image} alt="প্রশ্ন" className="max-h-64 rounded-xl border" />
                    <button type="button" onClick={() => setImage(undefined)} className="mt-2 text-sm text-red-600 hover:underline">
                      ছবি সরাও
                    </button>
                  </div>
                ) : (
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 px-4 py-6 text-gray-600 hover:bg-gray-50">
                    <ImagePlus className="h-5 w-5" /> বই বা খাতার প্রশ্নের ছবি যোগ করো
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => e.target.files?.[0] && setImage(URL.createObjectURL(e.target.files[0]))}
                    />
                  </label>
                )}
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="নম্বর বণ্টন">
            <ul className="space-y-2">
              {parts.map((p, i) => (
                <li key={i} className="flex items-center gap-2">
                  <TextInput value={p.label} onChange={(e) => setPart(i, { label: e.target.value })} className="py-2!" aria-label="প্রশ্ন" />
                  <TextInput
                    type="number"
                    min={1}
                    value={p.max}
                    onChange={(e) => setPart(i, { max: Number(e.target.value) })}
                    className="w-20! py-2!"
                    aria-label="নম্বর"
                  />
                  <button type="button" onClick={() => setParts(parts.filter((_, j) => j !== i))} className="rounded p-2 text-red-500 hover:bg-red-50" aria-label="মুছে ফেলো">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" onClick={addPart} className="mt-3 flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline">
              <Plus className="h-4 w-4" /> প্রশ্ন যোগ করো
            </button>
            <p className="mt-4 flex justify-between border-t pt-3 font-semibold">
              <span>মোট</span> <span>{bn(total)}</span>
            </p>
          </Card>
          <Card title="জমার শেষ সময়">
            <TextInput type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} />
          </Card>
          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700">হোমওয়ার্ক দাও</button>
          <p className="text-center text-xs text-gray-500">দেওয়া মাত্র ব্যাচের সবাই নোটিফিকেশন পাবে</p>
        </div>
      </form>
    </>
  );
}
