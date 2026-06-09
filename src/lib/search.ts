import type { ContentBlock, Topic } from "@/content/types";
import { topics, categoryLabel, getCategory } from "@/content";
import type { AccentName } from "@/lib/accent";

/** Strip **bold** / `code` markers so search matches the plain words. */
function plain(s: string): string {
  return (s || "").replace(/\*\*/g, "").replace(/`/g, "");
}

/** All searchable text from a single content block. */
function blockText(b: ContentBlock): string {
  switch (b.type) {
    case "paragraph":
    case "heading":
    case "code":
      return b.text;
    case "bulletList":
      return b.items.join(" · ");
    case "subCard":
      return `${b.title}: ${b.desc}`;
    case "callout":
      return `${b.title ?? ""} ${b.body}`;
    case "comparison":
      return `${b.headers.join(" ")} ${b.rows.map((r) => r.join(" ")).join(" ")}`;
    default:
      return "";
  }
}

export interface SearchSection {
  id: string;
  no: string;
  title: string;
  /** lowercased haystack (title + body) for matching */
  hay: string;
  /** plain body text (original case) for snippet display */
  text: string;
}

export interface SearchItem {
  topic: Topic;
  categoryLabel: string;
  accentName: AccentName;
  /** lowercased haystack of the whole topic (meta + all section content; NO quiz) */
  hay: string;
  /** lowercased haystack of just the topic metadata */
  metaHay: string;
  /** per-section haystacks for deep-linking to the matching section */
  sections: SearchSection[];
}

/**
 * Build the client search index. Includes topic metadata and section content
 * (titles, paragraphs, lists, sub-cards, callouts, code, tables) but
 * deliberately EXCLUDES the quiz questions / answers / explanations.
 */
export function buildSearchItems(): SearchItem[] {
  return topics.map((topic) => {
    const sections: SearchSection[] = topic.sections.map((s) => {
      const body = plain(s.blocks.map(blockText).join(" "));
      return {
        id: s.id,
        no: s.no,
        title: s.title,
        hay: plain(`${s.title} ${body}`).toLowerCase(),
        text: body.replace(/\s+/g, " ").trim(),
      };
    });

    const meta = `${topic.no} ${topic.title} ${topic.subtitle} ${topic.summary} ${categoryLabel(
      topic.category,
    )}`;
    const metaHay = plain(meta).toLowerCase();
    const hay = plain(`${meta} ${sections.map((s) => s.hay).join(" ")}`).toLowerCase();

    return {
      topic,
      categoryLabel: categoryLabel(topic.category),
      accentName: getCategory(topic.category)?.accent ?? "stone",
      hay,
      metaHay,
      sections,
    };
  });
}
