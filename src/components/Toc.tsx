"use client";

import { useEffect, useState } from "react";
import type { Section } from "@/content/types";
import { accent, type AccentName } from "@/lib/accent";

export function Toc({
  sections,
  accentName = "stone",
}: {
  sections: Section[];
  accentName?: AccentName;
}) {
  const a = accent(accentName);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const ids = [...sections.map((s) => s.id), "quiz"];
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    if (!els.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((x, y) => x.boundingClientRect.top - y.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -65% 0px", threshold: 0 },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  // Keep the active entry visible when the TOC panel scrolls (long topics).
  // Scroll only the panel — scrollIntoView() would also move the page.
  useEffect(() => {
    if (!activeId) return;
    const panel = document.querySelector<HTMLElement>("[data-toc-scroll]");
    const link = panel?.querySelector<HTMLElement>(
      `a[href="#${CSS.escape(activeId)}"]`,
    );
    if (!panel || !link) return;
    const p = panel.getBoundingClientRect();
    const l = link.getBoundingClientRect();
    const margin = 24;
    if (l.top < p.top + margin) panel.scrollTop -= p.top + margin - l.top;
    else if (l.bottom > p.bottom - margin) panel.scrollTop += l.bottom - (p.bottom - margin);
  }, [activeId]);

  const linkClass = (id: string) =>
    `flex gap-2 rounded-md px-2 py-1 text-[0.85rem] leading-5 transition-colors ${
      activeId === id
        ? `${a.navActive} font-medium`
        : "text-[var(--ink)]/70 hover:text-[var(--ink)]"
    }`;

  return (
    <nav className="rounded-xl border border-[var(--rule)] bg-[var(--bg-soft)]/50 p-3">
      <div className="mb-2 px-2 text-[0.7rem] font-medium uppercase tracking-wider text-[var(--ink-faint)]">
        ในหน้านี้ · {sections.length} หัวข้อ
      </div>
      <ol className="space-y-0.5">
        {sections.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`} className={linkClass(s.id)}>
              <span
                className={`font-mono text-[0.72rem] ${
                  activeId === s.id ? a.text : "text-[var(--ink-faint)]"
                }`}
              >
                {s.no}
              </span>
              <span>{s.title}</span>
            </a>
          </li>
        ))}
        <li>
          <a href="#quiz" className={linkClass("quiz")}>
            <span
              className={`font-mono text-[0.72rem] ${
                activeId === "quiz" ? a.text : "text-[var(--ink-faint)]"
              }`}
            >
              ★
            </span>
            <span>คำถามทบทวน</span>
          </a>
        </li>
      </ol>
    </nav>
  );
}
