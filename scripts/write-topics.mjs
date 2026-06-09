// Reads scripts/content.json (array produced by the dva-content-gen workflow)
// and writes typed TS files to src/content/topics/<slug>.ts
import { readFileSync, writeFileSync, existsSync } from "fs";
import { TOPIC_META } from "./topic-meta.mjs";

// Merge v1 + v2 content; v2 entries override v1 for the same slug.
const bySlug = new Map();
for (const file of ["scripts/content.json", "scripts/content-v2.json"]) {
  if (!existsSync(file)) continue;
  for (const d of JSON.parse(readFileSync(file, "utf8"))) bySlug.set(d.slug, d);
}

let written = 0;
const missing = [];

for (const meta of TOPIC_META) {
  const gen = bySlug.get(meta.slug);
  if (!gen || !gen.data) {
    missing.push(meta.slug);
    continue;
  }
  const d = gen.data;

  // keep only the fields valid for each block type (agents sometimes add strays)
  const normBlock = (b) => {
    switch (b.type) {
      case "paragraph":
        return { type: "paragraph", text: b.text ?? "" };
      case "heading":
        return { type: "heading", text: b.text ?? "" };
      case "bulletList":
        return { type: "bulletList", items: Array.isArray(b.items) ? b.items : [] };
      case "subCard":
        return { type: "subCard", title: b.title ?? "", desc: b.desc ?? "" };
      case "callout": {
        const variant = ["note", "tip", "warn"].includes(b.variant) ? b.variant : "note";
        const out = { type: "callout", variant, body: b.body ?? b.text ?? "" };
        if (b.title) out.title = b.title;
        return out;
      }
      case "code": {
        const out = { type: "code", text: b.text ?? "" };
        if (b.lang) out.lang = b.lang;
        return out;
      }
      case "comparison":
        return {
          type: "comparison",
          headers: Array.isArray(b.headers) ? b.headers : [],
          rows: Array.isArray(b.rows) ? b.rows : [],
        };
      default:
        // unknown type -> coerce to paragraph so nothing is silently dropped
        return { type: "paragraph", text: b.text ?? b.body ?? "" };
    }
  };

  // dedupe section ids defensively + normalize blocks
  const seen = new Set();
  const sections = (d.sections || []).map((s, i) => {
    let id = (s.id || `section-${i + 1}`).trim();
    while (seen.has(id)) id = `${id}-${i}`;
    seen.add(id);
    const blocks = (s.blocks || [])
      .filter((b) => b && b.type)
      .map(normBlock)
      .filter((b) => {
        // drop empty blocks
        if (b.type === "paragraph" || b.type === "heading") return b.text.trim() !== "";
        if (b.type === "bulletList") return b.items.some((x) => x && x.trim() !== "");
        if (b.type === "comparison") return b.headers.length > 0 && b.rows.length > 0;
        if (b.type === "code") return b.text.trim() !== "";
        if (b.type === "callout") return b.body.trim() !== "";
        if (b.type === "subCard") return (b.title + b.desc).trim() !== "";
        return true;
      });
    return { id, no: s.no || String(i + 1).padStart(2, "0"), title: s.title, blocks };
  });

  const questions = (d.questions || []).map((q) => ({
    q: q.q,
    options: q.options,
    answerIndex: Math.max(0, Math.min((q.options?.length || 1) - 1, q.answerIndex ?? 0)),
    explanation: q.explanation,
  }));

  const topic = {
    slug: meta.slug,
    no: meta.no,
    title: meta.title,
    subtitle: d.subtitle || meta.subtitle,
    category: meta.category,
    icon: meta.icon,
    summary: d.summary || meta.summary,
    readMin: d.readMin || 8,
    sections,
    questions,
  };

  const file = `import type { Topic } from "../types";

const topic: Topic = ${JSON.stringify(topic, null, 2)};

export default topic;
`;
  writeFileSync(`src/content/topics/${meta.slug}.ts`, file);
  written++;
  console.log(`  ${meta.slug}: ${sections.length} sections, ${questions.length} questions`);
}

console.log(`\nWrote ${written}/${TOPIC_META.length} topic files`);
if (missing.length) console.log("MISSING:", missing.join(", "));
