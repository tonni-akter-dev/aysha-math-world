import type { Page, Stroke } from "@/lib/types";

/** Draws one stroke in page pixel coordinates. */
export function StrokeShape({ s }: { s: Stroke }) {
  switch (s.kind) {
    case "pen": {
      const pts = s.points;
      let d = "";
      for (let i = 0; i + 1 < pts.length; i += 2) d += `${i === 0 ? "M" : "L"}${pts[i]} ${pts[i + 1]}`;
      return (
        <path d={d} fill="none" stroke={s.color} strokeWidth={s.width} strokeLinecap="round" strokeLinejoin="round" />
      );
    }
    case "tick": {
      const k = s.size / 2;
      return (
        <path
          d={`M${s.x - k} ${s.y} L${s.x - k / 3} ${s.y + k * 0.7} L${s.x + k} ${s.y - k}`}
          fill="none"
          stroke={s.color}
          strokeWidth={Math.max(3, s.size / 8)}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    }
    case "cross": {
      const k = s.size / 2;
      return (
        <path
          d={`M${s.x - k} ${s.y - k} L${s.x + k} ${s.y + k} M${s.x + k} ${s.y - k} L${s.x - k} ${s.y + k}`}
          stroke={s.color}
          strokeWidth={Math.max(3, s.size / 8)}
          strokeLinecap="round"
        />
      );
    }
    case "circle":
      return <circle cx={s.x} cy={s.y} r={s.r} fill="none" stroke={s.color} strokeWidth={s.width} />;
    case "text":
      return (
        <text
          x={s.x}
          y={s.y}
          fill={s.color}
          fontSize={s.size}
          fontWeight={600}
          style={{ fontFamily: "var(--font-bangla), sans-serif" }}
        >
          {s.text}
        </text>
      );
  }
}

/**
 * A page image with the teacher's marks drawn on top. The SVG uses the page's
 * own pixel size as its viewBox, so marks stay in place at any screen size.
 */
export default function AnnotatedPage({
  page,
  strokes,
  children,
  className = "",
}: {
  page: Page;
  strokes: Stroke[];
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative w-full overflow-hidden rounded-xl border bg-white ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={page.url} alt="খাতার পাতা" className="block h-auto w-full select-none" draggable={false} />
      <svg
        viewBox={`0 0 ${page.width} ${page.height}`}
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid meet"
      >
        {strokes.map((s, i) => (
          <StrokeShape key={i} s={s} />
        ))}
        {children}
      </svg>
    </div>
  );
}
