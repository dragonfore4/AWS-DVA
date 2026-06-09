import type { ContentBlock } from "@/content/types";
import { accent, type AccentName } from "@/lib/accent";
import { rich } from "@/lib/richtext";
import { Callout } from "./Callout";
import { CodeBlock } from "./CodeBlock";
import { ComparisonTable } from "./ComparisonTable";

export function ContentRenderer({
  blocks,
  accentName = "stone",
}: {
  blocks: ContentBlock[];
  accentName?: AccentName;
}) {
  const a = accent(accentName);
  return (
    <>
      {blocks.map((block, i) => {
        switch (block.type) {
          case "paragraph":
            return (
              <p key={i} className="my-4 leading-[1.85] text-[var(--ink)]/90">
                {rich(block.text)}
              </p>
            );
          case "heading":
            return (
              <h3
                key={i}
                className="mt-8 mb-2 text-[1.1rem] font-semibold text-[var(--ink)]"
              >
                {block.text}
              </h3>
            );
          case "bulletList":
            return (
              <ul key={i} className="my-4 space-y-2 pl-0.5">
                {block.items.map((item, j) => (
                  <li key={j} className="flex gap-3 leading-[1.8] text-[var(--ink)]/90">
                    <span
                      className={`mt-[0.7em] h-1.5 w-1.5 flex-none rounded-full ${a.dot}`}
                    />
                    <span>{rich(item)}</span>
                  </li>
                ))}
              </ul>
            );
          case "subCard":
            return (
              <div
                key={i}
                className="my-3.5 rounded-lg border border-[var(--rule)] bg-[var(--bg-soft)]/60 px-4 py-3.5"
              >
                <div className="font-semibold text-[var(--ink)]">{block.title}</div>
                {block.desc.trim() !== "" && (
                  <div className="mt-1 leading-[1.8] text-[var(--ink)]/80">
                    {rich(block.desc)}
                  </div>
                )}
              </div>
            );
          case "callout":
            return (
              <Callout key={i} variant={block.variant} title={block.title} body={block.body} />
            );
          case "code":
            return <CodeBlock key={i} text={block.text} lang={block.lang} />;
          case "comparison":
            return <ComparisonTable key={i} headers={block.headers} rows={block.rows} />;
          default:
            return null;
        }
      })}
    </>
  );
}
