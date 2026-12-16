"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import AuthShell from "@/app/shared/components/auth/AuthShell";
import {
  Field,
  PasswordInput,
  SubmitButton,
  TextInput,
  isValidPhone,
  normalizePhone,
} from "@/app/shared/components/auth/fields";

type Step = "phone" | "otp" | "password" | "done";

const stepText: Record<Step, { title: string; subtitle: string }> = {
  phone: { title: "পাসওয়ার্ড ভুলে গেছো?", subtitle: "অ্যাকাউন্টের মোবাইল নম্বর দাও, একটা কোড পাঠাবো" },
  otp: { title: "কোডটা লেখো", subtitle: "তোমার মোবাইলে ৬ সংখ্যার একটা কোড গেছে" },
  password: { title: "নতুন পাসওয়ার্ড", subtitle: "এমন পাসওয়ার্ড দাও যা মনে থাকবে" },
  done: { title: "পাসওয়ার্ড বদলানো হয়েছে", subtitle: "এখন নতুন পাসওয়ার্ড দিয়ে লগইন করো" },
};

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  // Demo only: phase 2 calls the API (send OTP, verify OTP, reset password).
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (step === "phone") {
      if (!isValidPhone(phone)) return setError("সঠিক মোবাইল নম্বর দাও (যেমন 01712345678)");
      setStep("otp");
    } else if (step === "otp") {
      if (!/^\d{6}$/.test(otp)) return setError("৬ সংখ্যার কোডটা লেখো");
      setStep("password");
    } else if (step === "password") {
      if (password.length < 6) return setError("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের");
      if (password !== confirm) return setError("দুটো পাসওয়ার্ড মেলেনি");
      setStep("done");
    }
  };

  return (
    <AuthShell title={stepText[step].title} subtitle={stepText[step].subtitle}>
      {step === "done" ? (
        <div className="text-center">
          <CheckCircle2 className="mx-auto h-16 w-16 text-green-500" />
          <Link
            href="/login"
            className="mt-6 block w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            লগইন পেজে যাও
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5" noValidate>
          {step === "phone" && (
            <Field label="মোবাইল নম্বর" error={error}>
              <TextInput
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="01XXXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                invalid={!!error}
              />
            </Field>
          )}

          {step === "otp" && (
            <>
              <Field label={`কোড (${normalizePhone(phone)} নম্বরে পাঠানো হয়েছে)`} error={error}>
                <TextInput
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="● ● ● ● ● ●"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  invalid={!!error}
                  className="text-center text-2xl tracking-[0.5em]"
                />
              </Field>
              <button
                type="button"
                onClick={() => setStep("phone")}
                className="text-sm font-medium text-blue-600 hover:underline"
              >
                নম্বর বদলাও
              </button>
            </>
          )}

          {step === "password" && (
            <>
              <Field label="নতুন পাসওয়ার্ড">
                <PasswordInput
                  autoComplete="new-password"
                  placeholder="কমপক্ষে ৬ অক্ষর"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </Field>
              <Field label="আবার পাসওয়ার্ড" error={error}>
                <PasswordInput
                  autoComplete="new-password"
                  placeholder="আবার লেখো"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  invalid={!!error}
                />
              </Field>
            </>
          )}

          <SubmitButton>
            {step === "phone" ? "কোড পাঠাও" : step === "otp" ? "যাচাই করো" : "পাসওয়ার্ড সেভ করো"}
          </SubmitButton>

          <p className="text-center text-sm text-gray-600">
            মনে পড়েছে?{" "}
            <Link href="/login" className="font-medium text-blue-600 hover:underline">
              লগইন করো
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}
