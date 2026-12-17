"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/ui";
import QuestionForm from "@/components/exam/QuestionForm";
import { useQuestions } from "@/lib/mock/store";

export default function EditQuestion({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const q = useQuestions().find((x) => x.id === id);
  if (!q) notFound();
  return (
    <>
      <PageHeader back={{ href: "/teacher/questions", label: "প্রশ্ন ব্যাংক" }} title="প্রশ্ন এডিট" />
      <QuestionForm key={q.id} initial={q} />
    </>
  );
}
