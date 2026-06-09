import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Topic } from "@/content/types";

export function PrevNext({ prev, next }: { prev?: Topic; next?: Topic }) {
  return (
    <div className="mt-12 grid grid-cols-1 gap-3 border-t border-[var(--rule)] pt-6 sm:grid-cols-2">
      {prev ? (
        <Link
          href={`/topics/${prev.slug}`}
          className="group flex flex-col rounded-xl border border-[var(--rule)] px-4 py-3 transition-colors hover:border-[var(--rule-strong)] hover:bg-[var(--bg-soft)]"
        >
          <span className="flex items-center gap-1 text-[0.72rem] text-[var(--ink-faint)]">
            <ArrowLeft size={12} /> ก่อนหน้า
          </span>
          <span className="mt-0.5 font-medium text-[var(--ink)] group-hover:text-[var(--ink-muted)]">
            {prev.no} · {prev.title}
          </span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link
          href={`/topics/${next.slug}`}
          className="group flex flex-col rounded-xl border border-[var(--rule)] px-4 py-3 text-right transition-colors hover:border-[var(--rule-strong)] hover:bg-[var(--bg-soft)]"
        >
          <span className="flex items-center justify-end gap-1 text-[0.72rem] text-[var(--ink-faint)]">
            ถัดไป <ArrowRight size={12} />
          </span>
          <span className="mt-0.5 font-medium text-[var(--ink)] group-hover:text-[var(--ink-muted)]">
            {next.no} · {next.title}
          </span>
        </Link>
      ) : (
        <span />
      )}
    </div>
  );
}
