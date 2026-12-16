"use client";

/**
 * In-memory mock "database" for things the UI changes (homework submissions,
 * teacher marking). Resets on page reload. Phase 2 replaces it with API calls.
 */
import { useSyncExternalStore } from "react";
import type { Submission } from "@/lib/types";
import { submissions as seed } from "./data";

let submissions: Submission[] = seed;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useSubmissions() {
  return useSyncExternalStore(
    subscribe,
    () => submissions,
    () => submissions,
  );
}

export function upsertSubmission(sub: Submission) {
  const i = submissions.findIndex((s) => s.id === sub.id);
  submissions = i === -1 ? [...submissions, sub] : submissions.map((s, j) => (j === i ? sub : s));
  emit();
}
