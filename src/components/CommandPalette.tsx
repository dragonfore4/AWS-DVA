"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, CornerDownLeft, ChevronRight } from "lucide-react";
import type { SearchItem, SearchSection } from "@/lib/search";
import { accent } from "@/lib/accent";

type Result = {
  item: SearchItem;
  key: string;
  section?: SearchSection;
  score: number;
};

function tokenize(q: string) {
  return q.trim().toLowerCase().split(/\s+/).filter(Boolean);
}

function highlight(text: string, tokens: string[]) {
  if (!tokens.length) return text;
  const esc = tokens.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const re = new RegExp(`(${esc.join("|")})`, "gi");
  return text.split(re).map((seg, i) =>
    esc.some((e) => new RegExp(`^${e}$`, "i").test(seg)) ? (
      <mark key={i}>{seg}</mark>
    ) : (
      <span key={i}>{seg}</span>
    ),
  );
}

/** Extract a ~150-char snippet centred on the first matched token. */
function snippet(text: string, tokens: string[]): string {
  if (!text) return "";
  if (!tokens.length) return text.slice(0, 150);
  const lower = text.toLowerCase();
  let idx = -1;
  for (const t of tokens) {
    const i = lower.indexOf(t);
    if (i !== -1 && (idx === -1 || i < idx)) idx = i;
  }
  if (idx === -1) return text.slice(0, 150);
  const start = Math.max(0, idx - 50);
  const end = Math.min(text.length, idx + 100);
  return (start > 0 ? "…" : "") + text.slice(start, end).trim() + (end < text.length ? "…" : "");
}

export function CommandPalette({ items }: { items: SearchItem[] }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const open = useCallback(() => {
    setQuery("");
    setActive(0);
    dialogRef.current?.showModal();
    setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const d = dialogRef.current;
        if (d?.open) d.close();
        else open();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const tokens = useMemo(() => tokenize(query), [query]);

  const results: Result[] = useMemo(() => {
    if (!tokens.length)
      return items.map((item) => ({ item, key: item.topic.slug, score: 0 }));

    const every = (hay: string) => tokens.every((t) => hay.includes(t));
    const out: Result[] = [];
    const seen = new Set<string>();
    const add = (item: SearchItem, section: SearchSection | undefined, score: number) => {
      const key = section ? `${item.topic.slug}:${section.id}` : `${item.topic.slug}:top`;
      if (seen.has(key)) return;
      seen.add(key);
      out.push({ item, key, section, score });
    };

    for (const item of items) {
      const inTitle = every(item.topic.title.toLowerCase());
      const inMeta = every(item.metaHay);
      const topicAll = every(item.hay);

      // how many query tokens each section contains
      const counts = item.sections.map((s) => ({
        s,
        m: tokens.reduce((n, t) => n + (s.hay.includes(t) ? 1 : 0), 0),
      }));
      const full = counts.filter((c) => c.m === tokens.length);

      // topic-level match (title / metadata)
      if (inMeta) add(item, undefined, inTitle ? 0 : 2);

      if (full.length) {
        // sections containing ALL tokens — strongest
        for (const c of full) add(item, c.s, every(c.s.title.toLowerCase()) ? 1 : 3);
      } else if (topicAll) {
        // all words exist in the topic but spread across sections —
        // surface the sections that match the most words so nothing is missed
        const max = Math.max(0, ...counts.map((c) => c.m));
        if (max >= 1) {
          for (const c of counts.filter((c) => c.m === max)) add(item, c.s, 5);
        } else if (!inMeta) {
          add(item, undefined, 6);
        }
      }
    }

    out.sort(
      (a, b) =>
        a.score - b.score ||
        a.item.topic.no.localeCompare(b.item.topic.no) ||
        (a.section?.no ?? "").localeCompare(b.section?.no ?? ""),
    );
    return out.slice(0, 80);
  }, [items, tokens]);

  useEffect(() => setActive(0), [query]);

  // keep the active row scrolled into view
  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function go(r: Result) {
    dialogRef.current?.close();
    const base = `/topics/${r.item.topic.slug}/`;
    router.push(r.section ? `${base}#${r.section.id}` : base);
  }

  function onInputKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      go(results[active]);
    }
  }

  return (
    <>
      {/* trigger (looks like a search box) */}
      <button
        onClick={open}
        className="flex w-full items-center gap-2 rounded-lg border border-[var(--rule)] bg-[var(--bg-elev)] px-3 py-1.5 text-[0.85rem] text-[var(--ink-faint)] transition-colors hover:border-[var(--rule-strong)] sm:w-64"
      >
        <Search size={15} />
        <span className="flex-1 text-left">ค้นหาเนื้อหา...</span>
        <kbd className="rounded border border-[var(--rule)] bg-[var(--bg-soft)] px-1.5 py-0.5 font-mono text-[0.65rem]">
          ⌘K
        </kbd>
      </button>

      <dialog
        ref={dialogRef}
        className="search-palette"
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        <div className="search-palette__panel" data-search-result>
          {/* input */}
          <div className="flex items-center gap-2.5 border-b border-[var(--rule)] px-4">
            <Search size={17} className="text-[var(--ink-faint)]" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onInputKey}
              placeholder="ค้นหาทุกอย่างในเนื้อหา เช่น Bucket Key, exponential backoff, GSI..."
              className="min-w-0 flex-1 bg-transparent py-3.5 text-base text-[var(--ink)] outline-none placeholder:text-[var(--ink-faint)] md:text-[0.95rem]"
            />
            <kbd className="rounded border border-[var(--rule)] bg-[var(--bg-soft)] px-1.5 py-0.5 font-mono text-[0.65rem] text-[var(--ink-faint)]">
              Esc
            </kbd>
          </div>

          {/* results */}
          <ul ref={listRef} className="thin-scroll max-h-[55vh] overflow-y-auto p-2">
            {results.length === 0 && (
              <li className="px-3 py-8 text-center text-[0.88rem] text-[var(--ink-faint)]">
                ไม่พบเนื้อหาที่ค้นหา
              </li>
            )}
            {results.map((r, i) => {
              const a = accent(r.item.accentName);
              const isActive = i === active;
              const previewSrc = r.section ? r.section.text : r.item.topic.summary;
              return (
                <li key={r.key}>
                  <button
                    data-idx={i}
                    onMouseMove={() => setActive(i)}
                    onClick={() => go(r)}
                    className={`flex w-full gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                      isActive ? "bg-[var(--bg-soft)]" : ""
                    }`}
                  >
                    <span className={`mt-[0.45rem] h-2 w-2 flex-none rounded-full ${a.dot}`} />
                    <span className="min-w-0 flex-1">
                      {/* breadcrumb title */}
                      <span
                        className={`flex flex-wrap items-center gap-1 text-[0.92rem] font-medium ${
                          isActive ? a.text : "text-[var(--ink)]"
                        }`}
                      >
                        <span>{highlight(r.item.topic.title, tokens)}</span>
                        {r.section && (
                          <>
                            <ChevronRight
                              size={12}
                              className="flex-none text-[var(--ink-faint)]"
                            />
                            <span>{highlight(r.section.title, tokens)}</span>
                          </>
                        )}
                      </span>
                      {/* snippet */}
                      <span className="mt-0.5 line-clamp-2 text-[0.8rem] leading-5 text-[var(--ink-muted)]">
                        {highlight(snippet(previewSrc, tokens), tokens)}
                      </span>
                      {/* meta */}
                      <span className="mt-1 block text-[0.66rem] font-medium uppercase tracking-wider text-[var(--ink-faint)]">
                        {r.section ? `Sec ${r.section.no} · ` : ""}
                        {r.item.categoryLabel}
                      </span>
                    </span>
                    {isActive && (
                      <CornerDownLeft size={14} className="mt-1 flex-none text-[var(--ink-faint)]" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          {/* footer hints */}
          <div className="flex items-center gap-4 border-t border-[var(--rule)] px-4 py-2 text-[0.68rem] text-[var(--ink-faint)]">
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-[var(--rule)] px-1 font-mono">↑</kbd>
              <kbd className="rounded border border-[var(--rule)] px-1 font-mono">↓</kbd>
              เลื่อน
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-[var(--rule)] px-1 font-mono">↵</kbd>
              เปิด
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-[var(--rule)] px-1 font-mono">esc</kbd>
              ปิด
            </span>
            <span className="ml-auto">{results.length} ผลลัพธ์</span>
          </div>
        </div>
      </dialog>
    </>
  );
}
