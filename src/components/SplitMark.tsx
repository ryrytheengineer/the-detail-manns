"use client";

import { useState } from "react";

/**
 * The name at full page width, split by the 50/50 line: held back on the
 * left, full strength on the right. The line follows the cursor.
 */
export function SplitMark({ text }: { text: string }) {
  const [x, setX] = useState(50);
  const type =
    "slab -mb-[0.06em] whitespace-nowrap px-[2vw] pt-10 text-center text-[9.8vw] leading-[0.95]";

  return (
    <div
      aria-hidden
      className="relative overflow-hidden border-t border-line"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setX(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)));
      }}
      onPointerLeave={() => setX(50)}
    >
      <p className={`${type} text-paper/15`}>{text}</p>
      <p
        className={`${type} absolute inset-0 text-paper transition-[clip-path] duration-200 ease-out`}
        style={{ clipPath: `inset(0 0 0 ${x}%)` }}
      >
        {text}
      </p>
      <span
        className="absolute inset-y-0 w-0.5 bg-amber transition-[left] duration-200 ease-out"
        style={{ left: `${x}%` }}
      />
    </div>
  );
}
