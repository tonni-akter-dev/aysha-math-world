"use client";

import { Check, X } from "lucide-react";
import MathText from "@/components/math/MathText";
import { bn } from "@/lib/format";
import { optionLetters, romans } from "@/lib/exam";
import type { Question } from "@/lib/types";

/**
 * One question as it appears on paper. Used in the question bank preview, in the exam
 * itself (onSelect makes MCQ options clickable) and in the result (reveal shows right and wrong).
 */
export default function QuestionView({
  q,
  number,
  selected,
  onSelect,
  reveal = false,
  showPassage = true,
}: {
  q: Question;
  number?: number;
  selected?: number | null;
  onSelect?: (i: number) => void;
  reveal?: boolean;
  showPassage?: boolean;
}) {
  const num = number !== undefined ? `${bn(number)}. ` : "";

  if (q.type === "cq") {
    return (
      <div>
        <div className="rounded-xl bg-amber-50 p-4 text-gray-900">
          <p className="mb-1 text-xs font-semibold text-amber-700">{num}উদ্দীপক</p>
          <MathText text={q.stimulus} block />
          {/* eslint-disable-next-line @next/next/no-img-element -- uploaded data URL */}
          {q.image && <img src={q.image} alt="উদ্দীপকের চিত্র" className="mt-3 max-h-64 rounded-lg" />}
        </div>
        <ol className="mt-3 space-y-2">
          {q.parts.map((p) => (
            <li key={p.label} className="flex gap-3">
              <span className="font-semibold text-gray-700">{p.label}.</span>
              <div className="flex-1">
                <MathText text={p.text} />
                {reveal && p.rubric && (
                  <p className="mt-1 text-xs text-gray-500">
                    নম্বর বণ্টন: <MathText text={p.rubric} />
                  </p>
                )}
              </div>
              <span className="shrink-0 text-sm text-gray-500">{bn(p.marks)}</span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  if (q.type === "short") {
    return (
      <div className="flex gap-3">
        <div className="flex-1">
          {num}
          <MathText text={q.text} />
          {reveal && q.answer && (
            <p className="mt-2 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">
              উত্তর: <MathText text={q.answer} />
            </p>
          )}
        </div>
        <span className="shrink-0 text-sm text-gray-500">{bn(q.marks)}</span>
      </div>
    );
  }

  return (
    <div>
      {showPassage && q.passage && (
        <div className="mb-3 rounded-xl bg-sky-50 p-3 text-sm text-gray-800">
          <p className="mb-1 text-xs font-semibold text-sky-700">নিচের তথ্যের আলোকে প্রশ্নের উত্তর দাও</p>
          <MathText text={q.passage} block />
        </div>
      )}
      <p className="font-medium text-gray-900">
        {num}
        <MathText text={q.stem} />
      </p>
      {q.statements && (
        <ol className="mt-2 space-y-1 pl-4 text-gray-800">
          {q.statements.map((s, i) => (
            <li key={i}>
              <span className="mr-2 font-mono text-sm">{romans[i]}.</span>
              <MathText text={s} />
            </li>
          ))}
          <li className="pt-1 text-sm text-gray-500">নিচের কোনটি সঠিক?</li>
        </ol>
      )}
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {q.options.map((o, i) => {
          const chosen = selected === i;
          const isRight = reveal && i === q.answer;
          const isWrong = reveal && chosen && i !== q.answer;
          const cls = isRight
            ? "border-green-500 bg-green-50"
            : isWrong
              ? "border-red-400 bg-red-50"
              : chosen
                ? "border-blue-600 bg-blue-50"
                : "border-gray-200 bg-white";
          const Tag = onSelect ? "button" : "div";
          return (
            <Tag
              key={i}
              {...(onSelect ? { type: "button" as const, onClick: () => onSelect(i) } : {})}
              className={`flex items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-left ${cls} ${
                onSelect ? "transition hover:border-blue-400" : ""
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                  isRight ? "bg-green-600 text-white" : isWrong ? "bg-red-500 text-white" : chosen ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700"
                }`}
              >
                {isRight ? <Check className="h-4 w-4" /> : isWrong ? <X className="h-4 w-4" /> : optionLetters[i]}
              </span>
              <MathText text={o} className="flex-1" />
            </Tag>
          );
        })}
      </div>
      {reveal && q.explanation && (
        <div className="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700">
          <span className="font-medium">ব্যাখ্যা: </span>
          <MathText text={q.explanation} />
        </div>
      )}
    </div>
  );
}
