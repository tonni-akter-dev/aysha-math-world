"use client";

import { Fragment, useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

/**
 * Renders text with math. Write math as LaTeX between $…$ (inline) or $$…$$ (on its own line).
 * Bangla text outside the dollars is left as it is. A broken formula shows in red instead of crashing.
 */
export default function MathText({ text, className = "", block = false }: { text: string; className?: string; block?: boolean }) {
  const parts = useMemo(() => split(text), [text]);
  const Tag = block ? "div" : "span";
  return (
    <Tag className={className}>
      {parts.map((p, i) =>
        p.math === null ? (
          <Fragment key={i}>
            {p.text.split("\n").map((line, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {line}
              </Fragment>
            ))}
          </Fragment>
        ) : (
          <span
            key={i}
            className={p.math === "display" ? "my-2 block overflow-x-auto overflow-y-hidden" : ""}
            dangerouslySetInnerHTML={{ __html: render(p.text, p.math === "display") }}
          />
        ),
      )}
    </Tag>
  );
}

type Part = { text: string; math: null | "inline" | "display" };

export function split(src: string): Part[] {
  const out: Part[] = [];
  const re = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let last = 0;
  for (let m = re.exec(src); m; m = re.exec(src)) {
    if (m.index > last) out.push({ text: src.slice(last, m.index), math: null });
    out.push(m[1] !== undefined ? { text: m[1], math: "display" } : { text: m[2], math: "inline" });
    last = re.lastIndex;
  }
  if (last < src.length) out.push({ text: src.slice(last), math: null });
  return out;
}

function render(tex: string, display: boolean) {
  return katex.renderToString(tex, { displayMode: display, throwOnError: false, errorColor: "#dc2626", strict: "ignore" });
}
