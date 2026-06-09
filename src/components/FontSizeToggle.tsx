"use client";

import { useEffect, useState } from "react";
import { Type } from "lucide-react";

type Size = "sm" | "md" | "lg";
const SIZES: Size[] = ["sm", "md", "lg"];
const LABEL: Record<Size, string> = { sm: "ก", md: "ก", lg: "ก" };
const PT: Record<Size, string> = { sm: "text-[0.7rem]", md: "text-[0.85rem]", lg: "text-[1rem]" };

function apply(size: Size) {
  document.body.classList.remove("font-sm", "font-md", "font-lg");
  document.body.classList.add(`font-${size}`);
}

export function FontSizeToggle() {
  const [size, setSize] = useState<Size>("md");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    let s: Size = "md";
    try {
      const saved = localStorage.getItem("fontSize") as Size | null;
      if (saved && SIZES.includes(saved)) s = saved;
    } catch {}
    setSize(s);
    apply(s);
    setMounted(true);
  }, []);

  function set(s: Size) {
    setSize(s);
    apply(s);
    try {
      localStorage.setItem("fontSize", s);
    } catch {}
  }

  return (
    <div
      data-settings
      className="flex items-center gap-0.5 rounded-lg border border-[var(--rule)] p-0.5"
      title="ขนาดตัวอักษร"
    >
      <Type size={13} className="mx-1 text-[var(--ink-faint)]" />
      {SIZES.map((s) => (
        <button
          key={s}
          onClick={() => set(s)}
          aria-label={`ตัวอักษรขนาด ${s}`}
          className={`flex h-7 w-7 items-center justify-center rounded-md font-serif leading-none transition-colors ${PT[s]} ${
            mounted && size === s
              ? "bg-[var(--bg-soft)] text-[var(--ink)]"
              : "text-[var(--ink-faint)] hover:text-[var(--ink)]"
          }`}
        >
          {LABEL[s]}
        </button>
      ))}
    </div>
  );
}
