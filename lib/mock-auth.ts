"use client";

/**
 * Temporary, browser-only "login" used until the backend exists.
 * It only remembers who is "logged in" in localStorage so the UI for each role
 * can be built and reviewed. Replace with real auth in phase 2.
 */
import { useSyncExternalStore } from "react";

export type Role = "student" | "teacher" | "admin";

export type MockUser = {
  name: string;
  phone: string;
  role: Role;
};

const KEY = "amw.mockUser";
const EVENT = "amw-auth-change";

function read(): MockUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as MockUser) : null;
  } catch {
    return null;
  }
}

let cachedRaw: string | null = null;
let cachedUser: MockUser | null = null;

function getSnapshot(): MockUser | null {
  const raw = typeof window === "undefined" ? null : window.localStorage.getItem(KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedUser = read();
  }
  return cachedUser;
}

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function signIn(user: MockUser) {
  window.localStorage.setItem(KEY, JSON.stringify(user));
  window.dispatchEvent(new Event(EVENT));
}

export function signOut() {
  window.localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}

export function useMockUser(): MockUser | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}

export const roleLabel: Record<Role, string> = {
  student: "শিক্ষার্থী",
  teacher: "শিক্ষক",
  admin: "অ্যাডমিন",
};

/** Where each role lands after login. Teacher/admin pages arrive in phase 1. */
export const roleHome: Record<Role, string> = {
  student: "/user/profile",
  teacher: "/user/profile",
  admin: "/user/profile",
};

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "");
}
