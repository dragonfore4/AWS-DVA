import Link from "next/link";
import { topics, topicsByCategory, getCategory } from "@/content";
import { accent, type AccentName } from "@/lib/accent";

/**
 * Full-width navigation panel:
 *  - "ตามคอร์ส": all topics as a horizontal numbered list (course order)
 *  - "ตามหมวด": colored category labels on the left, topics flowing to the right
 * The active topic is highlighted in its category accent colour.
 */
export function CourseNav({ activeSlug }: { activeSlug?: string }) {
  const grouped = topicsByCategory();

  const accentFor = (catKey: string): AccentName =>
    getCategory(catKey)?.accent ?? "stone";

  const itemClass = (slug: string, catKey: string) => {
    const a = accent(accentFor(catKey));
    return slug === activeSlug
      ? `${a.navActive} font-medium`
      : "text-[var(--ink-muted)] hover:bg-[var(--bg-soft)] hover:text-[var(--ink)]";
  };

  return (
    <div data-site-nav className="border-b border-[var(--rule)]">
      <div className="mx-auto max-w-[1100px] px-5 py-7 md:px-8">
        {/* by course */}
        <div className="mb-2 text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-[var(--ink-faint)]">
          ตามคอร์ส
        </div>
        <div className="flex flex-wrap gap-x-1 gap-y-1">
          {topics.map((t) => (
            <Link
              key={t.slug}
              href={`/topics/${t.slug}`}
              className={`flex items-baseline gap-1.5 rounded-md px-2 py-1 text-[0.9rem] leading-5 transition-colors ${itemClass(
                t.slug,
                t.category,
              )}`}
            >
              <span className="font-mono text-[0.68rem] text-[var(--ink-faint)] tabular-nums">
                {t.no}
              </span>
              <span>{t.title}</span>
            </Link>
          ))}
        </div>

        {/* by category */}
        <div className="mb-3 mt-7 text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-[var(--ink-faint)]">
          ตามหมวด
        </div>
        <div className="space-y-2.5">
          {grouped.map((g) => {
            const a = accent(g.category.accent);
            return (
              <div
                key={g.category.key}
                className="grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-[170px_1fr] sm:items-start"
              >
                <div
                  className={`pt-1 text-[0.7rem] font-semibold uppercase tracking-wide ${a.text}`}
                >
                  {g.category.label}
                </div>
                <div className="flex flex-wrap gap-x-1 gap-y-1">
                  {g.items.map((t) => (
                    <Link
                      key={t.slug}
                      href={`/topics/${t.slug}`}
                      className={`rounded-md px-2 py-1 text-[0.9rem] leading-5 transition-colors ${itemClass(
                        t.slug,
                        t.category,
                      )}`}
                    >
                      {t.title}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
