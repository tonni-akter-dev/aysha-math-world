"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Plus, Save, Trash2 } from "lucide-react";
import { Card, Select, Tabs } from "@/components/dashboard/ui";
import MathInput from "@/components/math/MathInput";
import QuestionView from "@/components/exam/QuestionView";
import { difficultyLabel, mcqKindLabel, optionLetters, romans } from "@/lib/exam";
import { bn } from "@/lib/format";
import { chapters, subjects, teacherMe } from "@/lib/mock/data";
import { upsertQuestion } from "@/lib/mock/store";
import type { CqPart, Difficulty, McqKind, Question } from "@/lib/types";

type Kind = Question["type"];

const multiOptions = ["i ও ii", "i ও iii", "ii ও iii", "i, ii ও iii"];
const cqLabels = ["ক", "খ", "গ", "ঘ"];
const defaultParts = (): CqPart[] => [
  { label: "ক", text: "", marks: 2 },
  { label: "খ", text: "", marks: 4 },
  { label: "গ", text: "", marks: 4 },
];

/** Create or edit one question in the bank. The right side shows the question exactly as students will see it. */
export default function QuestionForm({ initial }: { initial?: Question }) {
  const router = useRouter();
  const [type, setType] = useState<Kind>(initial?.type ?? "mcq");
  const [subjectId, setSubjectId] = useState(initial?.subjectId ?? "s9-gm");
  const [chapterId, setChapterId] = useState(initial?.chapterId ?? "ch-alg");
  const [difficulty, setDifficulty] = useState<Difficulty>(initial?.difficulty ?? "medium");
  const [source, setSource] = useState(initial?.source ?? "");

  const mcq = initial?.type === "mcq" ? initial : undefined;
  const [mcqKind, setMcqKind] = useState<McqKind>(mcq?.mcqKind ?? "single");
  const [passage, setPassage] = useState(mcq?.passage ?? "");
  const [stem, setStem] = useState(mcq?.stem ?? "");
  const [statements, setStatements] = useState<string[]>(mcq?.statements ?? ["", "", ""]);
  const [options, setOptions] = useState<string[]>(mcq?.options ?? ["", "", "", ""]);
  const [answer, setAnswer] = useState(mcq?.answer ?? 0);
  const [explanation, setExplanation] = useState(mcq?.explanation ?? "");

  const cq = initial?.type === "cq" ? initial : undefined;
  const [stimulus, setStimulus] = useState(cq?.stimulus ?? "");
  const [image, setImage] = useState(cq?.image);
  const [parts, setParts] = useState<CqPart[]>(cq?.parts ?? defaultParts());

  const sq = initial?.type === "short" ? initial : undefined;
  const [shortText, setShortText] = useState(sq?.text ?? "");
  const [shortAnswer, setShortAnswer] = useState(sq?.answer ?? "");
  const [marks, setMarks] = useState(mcq?.marks ?? sq?.marks ?? (type === "short" ? 2 : 1));

  const subjectChapters = chapters.filter((c) => c.subjectId === subjectId);
  const effectiveOptions = mcqKind === "multi" ? multiOptions : options;

  const build = (): Question => {
    const base = {
      id: initial?.id ?? `q-${crypto.randomUUID().slice(0, 8)}`,
      subjectId,
      chapterId,
      difficulty,
      source: source.trim() || undefined,
      createdBy: initial?.createdBy ?? teacherMe.id,
      createdAt: initial?.createdAt ?? new Date().toISOString(),
    };
    if (type === "cq") return { ...base, type, stimulus, image, parts };
    if (type === "short") return { ...base, type, text: shortText, marks, answer: shortAnswer || undefined };
    return {
      ...base,
      type: "mcq",
      mcqKind,
      passage: mcqKind === "common" ? passage : undefined,
      groupId: mcqKind === "common" ? (mcq?.groupId ?? `g-${base.id}`) : undefined,
      stem,
      statements: mcqKind === "multi" ? statements : undefined,
      options: effectiveOptions,
      answer,
      marks,
      explanation: explanation || undefined,
    };
  };

  const problems: string[] = [];
  if (type === "mcq") {
    if (!stem.trim()) problems.push("প্রশ্ন লেখো");
    if (mcqKind === "multi" && statements.some((s) => !s.trim())) problems.push("তিনটি তথ্যই লেখো");
    if (mcqKind !== "multi" && options.some((o) => !o.trim())) problems.push("চারটি অপশনই লেখো");
    if (mcqKind === "common" && !passage.trim()) problems.push("অভিন্ন তথ্যটা লেখো");
  } else if (type === "cq") {
    if (!stimulus.trim()) problems.push("উদ্দীপক লেখো");
    if (parts.some((p) => !p.text.trim())) problems.push("সব অংশের প্রশ্ন লেখো");
  } else if (!shortText.trim()) problems.push("প্রশ্ন লেখো");

  const save = () => {
    if (problems.length) return;
    upsertQuestion(build());
    router.push("/teacher/questions");
  };

  const pickImage = (f: File | undefined) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => setImage(String(r.result));
    r.readAsDataURL(f);
  };

  const input = "w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500";

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
      <div className="space-y-5">
        {!initial && (
          <Tabs<Kind>
            value={type}
            onChange={setType}
            items={[
              { value: "mcq", label: "MCQ" },
              { value: "cq", label: "সৃজনশীল (CQ)" },
              { value: "short", label: "সংক্ষিপ্ত" },
            ]}
          />
        )}

        <Card>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm text-gray-600">
              বিষয়
              <Select
                value={subjectId}
                onChange={(e) => {
                  setSubjectId(e.target.value);
                  setChapterId(chapters.find((c) => c.subjectId === e.target.value)?.id ?? "");
                }}
                className="mt-1 py-2!"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </label>
            <label className="text-sm text-gray-600">
              অধ্যায়
              <Select value={chapterId} onChange={(e) => setChapterId(e.target.value)} className="mt-1 py-2!">
                {subjectChapters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {bn(c.number)}. {c.name}
                  </option>
                ))}
              </Select>
            </label>
            <label className="text-sm text-gray-600">
              কঠিনতা
              <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)} className="mt-1 py-2!">
                {Object.entries(difficultyLabel).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Select>
            </label>
            <label className="text-sm text-gray-600">
              উৎস (ঐচ্ছিক)
              <input value={source} onChange={(e) => setSource(e.target.value)} placeholder="যেমন: ঢাকা বোর্ড ২০২৩" className={`mt-1 ${input}`} />
            </label>
          </div>
        </Card>

        {type === "mcq" && (
          <Card>
            <div className="mb-4 flex flex-wrap gap-2">
              {(Object.keys(mcqKindLabel) as McqKind[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setMcqKind(k)}
                  className={`rounded-full border px-3 py-1.5 text-sm ${
                    mcqKind === k ? "border-blue-600 bg-blue-600 text-white" : "border-gray-200 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {mcqKindLabel[k]}
                </button>
              ))}
            </div>

            {mcqKind === "common" && (
              <Field label="অভিন্ন তথ্য (একই তথ্যে কয়েকটা প্রশ্ন হবে)">
                <MathInput value={passage} onChange={setPassage} rows={2} placeholder="যেমন: $p - q = 3$ এবং $pq = 10$" />
              </Field>
            )}
            <Field label="প্রশ্ন">
              <MathInput value={stem} onChange={setStem} rows={2} placeholder="যেমন: $a + b = 5$ হলে $a^2 + b^2$ = কত?" />
            </Field>

            {mcqKind === "multi" && (
              <Field label="তথ্যগুলো (i, ii, iii)">
                <div className="space-y-2">
                  {statements.map((s, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="mt-3 w-6 font-mono text-sm text-gray-500">{romans[i]}.</span>
                      <div className="flex-1">
                        <MathInput value={s} onChange={(v) => setStatements((xs) => xs.map((x, j) => (j === i ? v : x)))} rows={1} />
                      </div>
                    </div>
                  ))}
                </div>
              </Field>
            )}

            <Field label={mcqKind === "multi" ? "সঠিক উত্তর বেছে দাও" : "অপশন (সঠিকটার পাশের বৃত্তে চাপো)"}>
              <div className="space-y-2">
                {effectiveOptions.map((o, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <button
                      type="button"
                      onClick={() => setAnswer(i)}
                      className={`mt-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold ${
                        answer === i ? "border-green-600 bg-green-600 text-white" : "border-gray-300 text-gray-600"
                      }`}
                      title="সঠিক উত্তর"
                    >
                      {optionLetters[i]}
                    </button>
                    <div className="flex-1">
                      {mcqKind === "multi" ? (
                        <p className="mt-2.5 text-gray-800">{o}</p>
                      ) : (
                        <MathInput value={o} onChange={(v) => setOptions((xs) => xs.map((x, j) => (j === i ? v : x)))} rows={1} preview={false} />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Field>

            <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
              <Field label="নম্বর">
                <input type="number" min={0.5} step={0.5} value={marks} onChange={(e) => setMarks(Number(e.target.value))} className={input} />
              </Field>
              <Field label="ব্যাখ্যা (রেজাল্টে দেখাবে, ঐচ্ছিক)">
                <MathInput value={explanation} onChange={setExplanation} rows={2} />
              </Field>
            </div>
          </Card>
        )}

        {type === "cq" && (
          <Card>
            <Field label="উদ্দীপক">
              <MathInput value={stimulus} onChange={setStimulus} rows={3} placeholder="যেমন: $a + \dfrac{1}{a} = \sqrt{5}$" />
            </Field>
            <div className="mb-5 flex items-center gap-3">
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50">
                <ImagePlus className="h-4 w-4" /> {image ? "চিত্র বদলাও" : "চিত্র যোগ করো (জ্যামিতি, গ্রাফ)"}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => pickImage(e.target.files?.[0])} />
              </label>
              {image && (
                <button type="button" onClick={() => setImage(undefined)} className="text-sm text-red-600 hover:underline">
                  চিত্র সরাও
                </button>
              )}
            </div>

            <div className="space-y-4">
              {parts.map((p, i) => (
                <div key={p.label} className="rounded-xl border border-gray-200 p-3">
                  <div className="mb-2 flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 font-semibold text-amber-800">{p.label}</span>
                    <span className="flex-1 text-sm text-gray-500">অংশ {p.label}</span>
                    <label className="flex items-center gap-1 text-sm text-gray-600">
                      নম্বর
                      <input
                        type="number"
                        min={1}
                        value={p.marks}
                        onChange={(e) => setParts((xs) => xs.map((x, j) => (j === i ? { ...x, marks: Number(e.target.value) } : x)))}
                        className="w-16 rounded-lg border border-gray-300 px-2 py-1"
                      />
                    </label>
                    {i === parts.length - 1 && parts.length > 3 && (
                      <button type="button" onClick={() => setParts((xs) => xs.slice(0, -1))} className="text-red-500" title="সরাও">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <MathInput value={p.text} onChange={(v) => setParts((xs) => xs.map((x, j) => (j === i ? { ...x, text: v } : x)))} rows={2} />
                  <input
                    value={p.rubric ?? ""}
                    onChange={(e) => setParts((xs) => xs.map((x, j) => (j === i ? { ...x, rubric: e.target.value } : x)))}
                    placeholder="নম্বর বণ্টন, শিক্ষকের জন্য (যেমন: সূত্র ১, মান ১)"
                    className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              ))}
            </div>
            {parts.length < 4 && (
              <button
                type="button"
                onClick={() => setParts((xs) => [...xs, { label: cqLabels[xs.length], text: "", marks: 3 }])}
                className="mt-3 flex items-center gap-1 text-sm text-blue-600 hover:underline"
              >
                <Plus className="h-4 w-4" /> ঘ অংশ যোগ করো (অন্য বিষয়ের জন্য)
              </button>
            )}
            <p className="mt-3 text-sm text-gray-500">মোট নম্বর: {bn(parts.reduce((t, p) => t + p.marks, 0))}</p>
          </Card>
        )}

        {type === "short" && (
          <Card>
            <Field label="প্রশ্ন">
              <MathInput value={shortText} onChange={setShortText} rows={2} />
            </Field>
            <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
              <Field label="নম্বর">
                <input type="number" min={1} value={marks} onChange={(e) => setMarks(Number(e.target.value))} className={input} />
              </Field>
              <Field label="উত্তর (শিক্ষকের জন্য, ঐচ্ছিক)">
                <MathInput value={shortAnswer} onChange={setShortAnswer} rows={1} />
              </Field>
            </div>
          </Card>
        )}
      </div>

      <div className="space-y-4 xl:sticky xl:top-24 xl:self-start">
        <Card title="শিক্ষার্থী যেমন দেখবে">
          <QuestionView q={build()} number={1} selected={type === "mcq" ? answer : undefined} reveal />
        </Card>
        <button
          onClick={save}
          disabled={problems.length > 0}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save className="h-5 w-5" /> প্রশ্ন ব্যাংকে সেভ করো
        </button>
        {problems.length > 0 && <p className="text-center text-sm text-gray-500">{problems.join(" · ")}</p>}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <p className="mb-1.5 text-sm font-medium text-gray-700">{label}</p>
      {children}
    </div>
  );
}
