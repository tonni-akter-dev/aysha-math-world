"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Circle,
  Eraser,
  Minus,
  PenLine,
  Plus,
  Redo2,
  Type,
  Undo2,
  X,
  type LucideIcon,
} from "lucide-react";
import { StrokeShape } from "./StrokeLayer";
import { bn } from "@/lib/format";
import type { Page, Stroke } from "@/lib/types";

export type Tool = "pen" | "tick" | "cross" | "circle" | "text" | "eraser";

const COLORS = [
  { value: "#dc2626", label: "লাল" },
  { value: "#16a34a", label: "সবুজ" },
  { value: "#2563eb", label: "নীল" },
];

const TOOLS: { id: Tool; label: string; icon: LucideIcon; key: string }[] = [
  { id: "pen", label: "কলম", icon: PenLine, key: "p" },
  { id: "tick", label: "সঠিক ✓", icon: Check, key: "t" },
  { id: "cross", label: "ভুল ✗", icon: X, key: "x" },
  { id: "circle", label: "গোল দাগ", icon: Circle, key: "c" },
  { id: "text", label: "লেখা", icon: Type, key: "w" },
  { id: "eraser", label: "মুছে ফেলো", icon: Eraser, key: "e" },
];

type PageStrokes = Record<number, Stroke[]>;

/**
 * Marking editor: the teacher draws on a student's page with pen, tick, cross,
 * circle and text. Works with mouse, touch and stylus (pointer events). The
 * strokes are saved as data (not burnt into the image), so they can be edited
 * later and the original photo stays untouched.
 */
export default function AnnotationEditor({
  pages,
  value,
  onChange,
  quickText,
}: {
  pages: Page[];
  value: PageStrokes;
  onChange: (v: PageStrokes) => void;
  /** Text the teacher picked from the comment bank; the next click on the page drops it. */
  quickText?: { text: string; nonce: number } | null;
}) {
  const [pageIndex, setPageIndex] = useState(0);
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState(COLORS[0].value);
  const [zoom, setZoom] = useState(1);
  const [draft, setDraft] = useState<Stroke | null>(null);
  const [textAt, setTextAt] = useState<{ x: number; y: number; left: number; top: number } | null>(null);
  const [textValue, setTextValue] = useState("");
  const [pendingQuick, setPendingQuick] = useState<string | null>(null);
  const undoStack = useRef<PageStrokes[]>([]);
  const redoStack = useRef<PageStrokes[]>([]);
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const page = pages[pageIndex];
  const strokes = value[pageIndex] ?? [];
  const unit = page.width / 800; // keep sizes consistent across photo resolutions

  // A comment-bank pick switches to "place this text" mode.
  useEffect(() => {
    if (quickText) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPendingQuick(quickText.text);
    }
  }, [quickText]);

  const commit = useCallback(
    (next: Stroke[]) => {
      undoStack.current.push(value);
      redoStack.current = [];
      onChange({ ...value, [pageIndex]: next });
    },
    [value, onChange, pageIndex],
  );

  const undo = useCallback(() => {
    const prev = undoStack.current.pop();
    if (!prev) return;
    redoStack.current.push(value);
    onChange(prev);
  }, [value, onChange]);

  const redo = useCallback(() => {
    const next = redoStack.current.pop();
    if (!next) return;
    undoStack.current.push(value);
    onChange(next);
  }, [value, onChange]);

  // Keyboard shortcuts: Ctrl+Z / Ctrl+Y and single-letter tools.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea")) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      } else if (!e.ctrlKey && !e.metaKey) {
        const t = TOOLS.find((t) => t.key === e.key.toLowerCase());
        if (t) setTool(t.id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  const toPage = (e: React.PointerEvent) => {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    return { x: Math.round(p.x), y: Math.round(p.y) };
  };

  const onDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    const { x, y } = toPage(e);

    if (pendingQuick) {
      commit([...strokes, { kind: "text", color, x, y, text: pendingQuick, size: 26 * unit }]);
      setPendingQuick(null);
      return;
    }
    if (tool === "eraser") {
      const hit = (e.target as Element).closest("[data-i]");
      if (hit) commit(strokes.filter((_, i) => i !== Number(hit.getAttribute("data-i"))));
      return;
    }
    if (tool === "tick" || tool === "cross") {
      commit([...strokes, { kind: tool, color: tool === "tick" ? COLORS[1].value : COLORS[0].value, x, y, size: 34 * unit }]);
      return;
    }
    if (tool === "text") {
      e.preventDefault(); // keep focus on the text box that opens below
      const box = wrapRef.current!.getBoundingClientRect();
      setTextAt({ x, y, left: e.clientX - box.left, top: e.clientY - box.top });
      setTextValue("");
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    if (tool === "pen") setDraft({ kind: "pen", color, width: 3 * unit, points: [x, y] });
    if (tool === "circle") setDraft({ kind: "circle", color, x, y, r: 1, width: 3 * unit });
  };

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draft) return;
    const { x, y } = toPage(e);
    if (draft.kind === "pen") {
      const pts = draft.points;
      const dx = x - pts[pts.length - 2];
      const dy = y - pts[pts.length - 1];
      if (dx * dx + dy * dy > 4) setDraft({ ...draft, points: [...pts, x, y] });
    } else if (draft.kind === "circle") {
      setDraft({ ...draft, r: Math.max(4, Math.round(Math.hypot(x - draft.x, y - draft.y))) });
    }
  };

  const onUp = () => {
    if (!draft) return;
    const keep = draft.kind === "pen" ? draft.points.length >= 4 : draft.kind === "circle" ? draft.r > 6 : true;
    if (keep) commit([...strokes, draft]);
    setDraft(null);
  };

  const placeText = () => {
    if (textAt && textValue.trim()) {
      commit([...strokes, { kind: "text", color, x: textAt.x, y: textAt.y, text: textValue.trim(), size: 26 * unit }]);
    }
    setTextAt(null);
  };

  const cursor = pendingQuick || tool === "text" ? "text" : tool === "eraser" ? "pointer" : "crosshair";

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="sticky top-16 z-10 flex flex-wrap items-center gap-2 rounded-xl border bg-white p-2 shadow-sm">
        <div className="flex gap-1">
          {TOOLS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTool(t.id)}
                title={`${t.label} (${t.key.toUpperCase()})`}
                aria-label={t.label}
                aria-pressed={tool === t.id}
                className={`rounded-lg p-2 ${tool === t.id ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-gray-100"}`}
              >
                <Icon className="h-5 w-5" />
              </button>
            );
          })}
        </div>
        <span className="mx-1 h-6 w-px bg-gray-200" />
        <div className="flex gap-1.5">
          {COLORS.map((c) => (
            <button
              key={c.value}
              onClick={() => setColor(c.value)}
              title={c.label}
              aria-label={c.label}
              className={`h-7 w-7 rounded-full border-2 ${color === c.value ? "border-gray-900" : "border-white"}`}
              style={{ background: c.value, boxShadow: "0 0 0 1px #e5e7eb" }}
            />
          ))}
        </div>
        <span className="mx-1 h-6 w-px bg-gray-200" />
        <button onClick={undo} className="rounded-lg p-2 text-gray-700 hover:bg-gray-100" title="আগের অবস্থায় (Ctrl+Z)" aria-label="Undo">
          <Undo2 className="h-5 w-5" />
        </button>
        <button onClick={redo} className="rounded-lg p-2 text-gray-700 hover:bg-gray-100" title="আবার (Ctrl+Y)" aria-label="Redo">
          <Redo2 className="h-5 w-5" />
        </button>
        <span className="mx-1 h-6 w-px bg-gray-200" />
        <button onClick={() => setZoom((z) => Math.max(1, z - 0.25))} className="rounded-lg p-2 hover:bg-gray-100" aria-label="ছোট করো">
          <Minus className="h-4 w-4" />
        </button>
        <span className="w-12 text-center text-sm text-gray-600">{bn(Math.round(zoom * 100))}%</span>
        <button onClick={() => setZoom((z) => Math.min(2.5, z + 0.25))} className="rounded-lg p-2 hover:bg-gray-100" aria-label="বড় করো">
          <Plus className="h-4 w-4" />
        </button>
        <div className="ml-auto flex items-center gap-1">
          {pages.map((_, i) => (
            <button
              key={i}
              onClick={() => {
                setPageIndex(i);
                setTextAt(null);
              }}
              className={`h-8 min-w-8 rounded-lg px-2 text-sm font-medium ${
                i === pageIndex ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {bn(i + 1)}
            </button>
          ))}
        </div>
      </div>

      {pendingQuick && (
        <div className="mt-2 flex items-center justify-between rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          <span>“{pendingQuick}” বসাতে পাতার যেখানে চাও সেখানে চাপো</span>
          <button onClick={() => setPendingQuick(null)} className="font-medium underline">
            বাতিল
          </button>
        </div>
      )}

      {/* Page */}
      <div className="mt-3 overflow-auto rounded-xl border bg-gray-100 p-3">
        <div ref={wrapRef} className="relative mx-auto" style={{ width: `${zoom * 100}%`, maxWidth: zoom === 1 ? 900 : undefined }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={page.url} alt={`পাতা ${pageIndex + 1}`} className="block h-auto w-full select-none" draggable={false} />
          <svg
            ref={svgRef}
            viewBox={`0 0 ${page.width} ${page.height}`}
            className="absolute inset-0 h-full w-full touch-none"
            style={{ cursor }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            {strokes.map((s, i) => (
              <g key={i} data-i={i} className={tool === "eraser" ? "hover:opacity-40" : ""} style={{ pointerEvents: "visiblePainted" }}>
                <StrokeShape s={s} />
                {tool === "eraser" && s.kind === "pen" && (
                  <path
                    d={s.points.reduce((d, v, j) => d + (j % 2 === 0 ? `${j === 0 ? "M" : "L"}${v} ` : `${v} `), "")}
                    stroke="transparent"
                    strokeWidth={20 * unit}
                    fill="none"
                  />
                )}
              </g>
            ))}
            {draft && <StrokeShape s={draft} />}
          </svg>

          {textAt && (
            <input
              autoFocus
              value={textValue}
              onChange={(e) => setTextValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") placeText();
                if (e.key === "Escape") setTextAt(null);
              }}
              onBlur={placeText}
              placeholder="লিখে Enter চাপো"
              className="absolute z-10 w-56 rounded-md border-2 border-blue-500 bg-white/95 px-2 py-1 text-sm shadow"
              style={{ left: textAt.left, top: textAt.top - 18, color }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
