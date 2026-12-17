"use client";

import { useEffect, useRef, useState } from "react";
import { Sigma } from "lucide-react";
import { Modal } from "@/components/dashboard/ui";
import MathText from "./MathText";

/** Common symbols for Bangladeshi school math. Each one is inserted as LaTeX between $…$. */
const symbols: { label: string; tex: string; caret?: number }[] = [
  { label: "a/b", tex: "$\\dfrac{}{}$", caret: 8 },
  { label: "√", tex: "$\\sqrt{}$", caret: 7 },
  { label: "xⁿ", tex: "$x^{2}$" },
  { label: "x₁", tex: "$x_{1}$" },
  { label: "±", tex: "$\\pm$" },
  { label: "×", tex: "$\\times$" },
  { label: "÷", tex: "$\\div$" },
  { label: "≤", tex: "$\\le$" },
  { label: "≥", tex: "$\\ge$" },
  { label: "≠", tex: "$\\ne$" },
  { label: "π", tex: "$\\pi$" },
  { label: "θ", tex: "$\\theta$" },
  { label: "°", tex: "$^\\circ$" },
  { label: "∠", tex: "$\\angle$" },
  { label: "△", tex: "$\\triangle$" },
  { label: "sin", tex: "$\\sin\\theta$" },
  { label: "∞", tex: "$\\infty$" },
  { label: "∈", tex: "$\\in$" },
  { label: "∪", tex: "$\\cup$" },
  { label: "∩", tex: "$\\cap$" },
];

/**
 * A text box for questions with math. Teachers type Bangla normally, tap a symbol,
 * or open the visual formula editor (MathLive) which needs no LaTeX knowledge.
 * A live preview shows exactly what students will see.
 */
export default function MathInput({
  value,
  onChange,
  rows = 2,
  placeholder,
  preview = true,
}: {
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
  preview?: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [visual, setVisual] = useState(false);
  const [focused, setFocused] = useState(false);

  const insert = (tex: string, caret = tex.length) => {
    const el = ref.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const next = value.slice(0, start) + tex + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + caret, start + caret);
    });
  };

  return (
    <div className="rounded-xl border border-gray-300 bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20">
      <div className={`flex flex-wrap gap-1 border-b border-gray-100 p-1.5 ${focused ? "" : "max-sm:hidden"}`}>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setVisual(true)}
          className="flex items-center gap-1 rounded-md bg-blue-600 px-2 py-1 text-xs font-medium text-white hover:bg-blue-700"
        >
          <Sigma className="h-3.5 w-3.5" /> সূত্র লিখি
        </button>
        {symbols.map((s) => (
          <button
            key={s.label}
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => insert(s.tex, s.caret)}
            className="min-w-7 rounded-md px-1.5 py-1 text-sm text-gray-700 hover:bg-gray-100"
            title={s.tex}
          >
            {s.label}
          </button>
        ))}
      </div>
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        rows={rows}
        placeholder={placeholder}
        className="block w-full resize-y rounded-xl px-3 py-2 font-mono text-sm outline-none"
      />
      {preview && value.includes("$") && (
        <div className="border-t border-dashed border-gray-200 bg-gray-50 px-3 py-2 text-gray-900">
          <span className="mr-2 text-xs text-gray-400">প্রিভিউ:</span>
          <MathText text={value} />
        </div>
      )}
      <FormulaDialog open={visual} onClose={() => setVisual(false)} onInsert={(tex) => insert(`$${tex}$`)} />
    </div>
  );
}

type MathfieldEl = HTMLElement & { value: string; focus: () => void };

/** Visual editor: MathLive turns typing like "1/2" or "sqrt" into a real formula and has an on-screen keyboard. */
function FormulaDialog({ open, onClose, onInsert }: { open: boolean; onClose: () => void; onInsert: (tex: string) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const field = useRef<MathfieldEl | null>(null);
  const [tex, setTex] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    import("mathlive").then(({ MathfieldElement }) => {
      if (cancelled || !host.current) return;
      MathfieldElement.fontsDirectory = "/mathlive/fonts";
      MathfieldElement.soundsDirectory = null;
      const mf = new MathfieldElement() as unknown as MathfieldEl;
      mf.setAttribute("math-virtual-keyboard-policy", "auto");
      mf.className = "w-full rounded-lg border border-gray-300 px-3 py-2 text-2xl";
      mf.addEventListener("input", () => setTex(mf.value));
      host.current.replaceChildren(mf);
      field.current = mf;
      setReady(true);
      setTimeout(() => mf.focus(), 50);
    });
    return () => {
      cancelled = true;
      setReady(false);
      setTex("");
    };
  }, [open]);

  const done = () => {
    if (tex.trim()) onInsert(tex.trim());
    onClose();
  };

  return (
    <Modal title="সূত্র লিখি" open={open} onClose={onClose}>
      <p className="mb-3 text-sm text-gray-500">
        সাধারণভাবে টাইপ করো: <code>1/2</code> লিখলে ভগ্নাংশ, <code>sqrt</code> লিখলে বর্গমূল, <code>^</code> দিয়ে ঘাত। মোবাইলে নিচে
        অংকের কিবোর্ড আসবে।
      </p>
      {/* MathLive owns the inside of this div, so React must not render children into it. */}
      <div ref={host} className={ready ? "" : "hidden"} />
      {!ready && <div className="h-14 animate-pulse rounded-lg bg-gray-100" />}
      {tex && (
        <p className="mt-2 break-all font-mono text-xs text-gray-400" dir="ltr">
          {tex}
        </p>
      )}
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-gray-600 hover:bg-gray-100">
          বাতিল
        </button>
        <button
          type="button"
          onClick={done}
          disabled={!tex.trim()}
          className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          বসাও
        </button>
      </div>
    </Modal>
  );
}
