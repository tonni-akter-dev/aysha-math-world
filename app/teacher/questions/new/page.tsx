"use client";

import { PageHeader } from "@/components/dashboard/ui";
import QuestionForm from "@/components/exam/QuestionForm";

export default function NewQuestion() {
  return (
    <>
      <PageHeader back={{ href: "/teacher/questions", label: "প্রশ্ন ব্যাংক" }} title="নতুন প্রশ্ন" subtitle="অংক লিখতে “সূত্র লিখি” চাপো, বা $…$ এর ভেতরে LaTeX লেখো" />
      <QuestionForm />
    </>
  );
}
