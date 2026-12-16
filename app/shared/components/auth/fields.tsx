"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const inputBase =
  "w-full rounded-lg border px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30";

export function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-gray-700">{label}</span>
      {children}
      {error ? (
        <span className="mt-1 block text-sm text-red-600">{error}</span>
      ) : hint ? (
        <span className="mt-1 block text-xs text-gray-500">{hint}</span>
      ) : null}
    </label>
  );
}

export function TextInput({
  invalid,
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return (
    <input
      {...props}
      aria-invalid={invalid || undefined}
      className={`${inputBase} ${invalid ? "border-red-400" : "border-gray-300"} ${className}`}
    />
  );
}

export function PasswordInput(
  props: React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean },
) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <TextInput {...props} type={show ? "text" : "password"} className="pr-12" />
      <button
        type="button"
        onClick={() => setShow(!show)}
        aria-label={show ? "পাসওয়ার্ড লুকাও" : "পাসওয়ার্ড দেখাও"}
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-500 hover:text-gray-700"
      >
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}

export function SubmitButton({ children, loading }: { children: React.ReactNode; loading?: boolean }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? "অপেক্ষা করো…" : children}
    </button>
  );
}

/** Converts Bangla digits to English and strips spaces/dashes. */
export function normalizePhone(raw: string) {
  const bn = "০১২৩৪৫৬৭৮৯";
  const ascii = raw.replace(/[০-৯]/g, (d) => String(bn.indexOf(d)));
  return ascii.replace(/[\s-]/g, "").replace(/^\+?880/, "0");
}

/** Bangladeshi mobile number: 01[3-9] followed by 8 digits. */
export function isValidPhone(raw: string) {
  return /^01[3-9]\d{8}$/.test(normalizePhone(raw));
}
