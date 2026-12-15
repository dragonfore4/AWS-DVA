# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A Thai-language study site for the **AWS Certified Developer – Associate (DVA-C03)** exam (DVA-C02 retired 30 Nov 2026), ordered to follow Stephane Maarek's *Ultimate AWS Certified Developer Associate* course. 31 topics (incl. Generative AI for Developers and AI-Assisted Development with Kiro), ~2,200 interactive review questions in three sets per topic: **พื้นฐาน** (~770, `questions`), **ระดับกลาง** (~720, `midQuestions`) and **แนวข้อสอบจริง** (~720, `examQuestions`, hardest). Coverage was audited against the course syllabus and the official DVA-C03 in-scope list (DVA-C02 list for older material) in Oct 2026 — see [CONTENT-AUDIT.md](CONTENT-AUDIT.md) (what was missing and what was added) and [DVA-SERVICE-SCOPE.md](DVA-SERVICE-SCOPE.md) (official in/out-of-scope services). Built as a fully **static** Next.js site (no server, no API routes). Content (`src/content/`) and quizzes are bilingual; most prose is Thai.

## Commands

```bash
npm run dev      # dev server on port 8080
npm run build    # static export to ./out (this IS the deploy artifact)
npm run start    # serve a prior build on port 8080
npm run lint     # next lint
```

There is no test suite. `npm run build` is the primary correctness check — because the site uses `output: "export"`, a type error or a `slug` that doesn't resolve will fail the build.

## Architecture

**Content is data, not pages.** Each exam topic is a typed `Topic` object exported from `src/content/topics/<slug>.ts`. There is exactly one dynamic route — [src/app/topics/[slug]/page.tsx](src/app/topics/[slug]/page.tsx) — that reads a topic by slug and renders it. `generateStaticParams()` enumerates every topic at build time. Adding a topic means adding a data file, not a page.

The data model is in [src/content/types.ts](src/content/types.ts). A `Topic` has `sections[]` (each a list of `ContentBlock`s), `questions[]` (the basic quiz) and optional `midQuestions[]` and `examQuestions[]` (the harder quizzes). [src/components/Quiz.tsx](src/components/Quiz.tsx) shows a พื้นฐาน / ระดับกลาง / แนวข้อสอบจริง switch for whichever sets exist, keeps answers per set, and remembers the chosen set in `localStorage`. `ContentBlock` is a discriminated union (`paragraph | heading | bulletList | subCard | callout | code | comparison`); [src/components/ContentRenderer.tsx](src/components/ContentRenderer.tsx) switches on `block.type`. **To add a new content block kind you must touch three places in lockstep:** the union in `types.ts`, the switch in `ContentRenderer.tsx`, and `blockText()` in [src/lib/search.ts](src/lib/search.ts) (so the block is searchable).

**The content registry** is [src/content/index.ts](src/content/index.ts): it imports every topic, defines the canonical `topics[]` order (course order), defines `CATEGORIES` (the alternate "by category" view), and exposes all lookup helpers (`getTopic`, `topicIndex`, `topicsByCategory`, `totalQuestions`, etc.). Topic order and prev/next navigation derive from the array order here.

**Rich text:** content strings support `**bold**` and `` `inline code` `` markers, parsed at render time by `rich()` in [src/lib/richtext.tsx](src/lib/richtext.tsx). Search strips these markers via `plain()` so matches hit the words.

**Color accents** are per-category, defined in [src/lib/accent.ts](src/lib/accent.ts). Each `Category` carries an `AccentName`; the topic page resolves it via `topicAccent()`. **Class strings in `accent.ts` must be written out in full literal form** (e.g. `bg-rose-100`, not built by interpolation) — Tailwind v4's scanner only picks up complete class names that appear in source.

**Search** ([src/lib/search.ts](src/lib/search.ts)) is fully client-side, building its index from the same `topics[]` data; it powers the `CommandPalette` (⌘K).

**Theme & font size** are applied before first paint by an inline boot script in [src/app/layout.tsx](src/app/layout.tsx) (sets `data-theme` / `data-fontboot` from `localStorage`) to avoid a flash; `ThemeToggle` / `FontSizeToggle` update them at runtime. `html` uses `suppressHydrationWarning` for this reason.

## Editing content

Edit `src/content/topics/<slug>.ts` directly — they are plain typed objects. After editing, `npm run build` to validate. To add a topic: create the data file, then register it in **both** [src/content/index.ts](src/content/index.ts) (import + `topics[]` entry) and `scripts/topic-meta.mjs` (keep ordering in sync).

## The `scripts/` generation pipeline

The topic data files were originally **generated**, not hand-written. The pipeline is not part of the dev/build loop and only matters if regenerating content:

- `scripts/topic-meta.mjs` — `TOPIC_META`: the shared slug/no/title/category/icon table, in course order. Source of truth that must stay in sync with `index.ts`.
- `scripts/write-topics.mjs` — reads `scripts/content.json` (+ `content-v2.json`, which overrides v1 per slug) and writes the typed `src/content/topics/*.ts` files. It **normalizes blocks**, keeping only fields valid per block type because the generating agents sometimes emit stray fields.
- `scripts/fill-gaps.mjs`, `scripts/gaps.json` — patching incomplete generated content.

**The topic `.ts` files are now the source of truth, not the JSON.** The Oct 2026 audit hand-edited 15 topic files and added `advanced-identity.ts`, none of which is reflected in `content.json` / `content-v2.json`. Do **not** re-run `write-topics.mjs` — it would silently delete that work. Edit the `.ts` files directly.

## Content accuracy conventions

- Exam content follows the **official DVA-C03 in-scope list (DVA-C02 list for older material)** first and Stephane's course second. When the two differ (e.g. Amazon Q Developer, CloudShell, WAF aren't really taught in the course), the in-scope list wins.
- When AWS changes a limit or renames a service, state the **current** value and keep a note of the old one, because exam question pools lag behind (e.g. "SQS max 1 MiB — เดิม 256 KB", "Amazon Data Firehose (ชื่อเดิม Kinesis Data Firehose)"). Also check every quiz question whose correct answer depended on the old value.
- Verify changed facts against docs.aws.amazon.com or the AWS What's New page before writing them; don't rely on memory.
- Section `no` fields must stay sequential (`01`, `02`, …) within a file, section `id`s must be unique within a file, and topic `no` must match position in `topics[]`. Renumber when inserting.
- **Follow the course lecture-by-lecture outline for order.** Since Round 5 (see `CONTENT-AUDIT.md`) every topic file follows the course's lecture outline, and Integration & Messaging (16) comes before Monitoring (17). Do not re-order topics or sections on the strength of learner notes alone. If an outline lecture is missing from a topic, add it in outline order; if content is not in the outline, check it against the official exam guide and in-scope list before keeping it (Round 5b).
- **Validate new or changed facts against docs.aws.amazon.com** before writing them, and record in `CONTENT-AUDIT.md` what was checked. Learner notes are a guide to what to cover, not a source of truth; where they are older than AWS docs, the docs win.
- Learner notes are a **secondary check** for gaps. Add a gap only when at least two independent note sets cover it, the outline or exam guide does not contradict it, **and** the topic file lacks it. Read both sides in full; keyword searches alone miss real gaps. A mechanical identifier check (API names, CLI flags, constants) is a good second pass.

### Reference notes used for gap-checking (not for ordering)

None of these is the official syllabus (Udemy's lecture list could not be retrieved), so they guide *what might be missing*; the lecture outline decides order and AWS docs decide whether a fact is correct.

| Notes | Link | Course version | Use |
|---|---|---|---|
| owehbeh | https://github.com/owehbeh/Ultimate-AWS-Certified-Developer-Associate-DVA-C02-Notes (`readme.md`) | DVA-C02 | Primary gap-check source: 31 chapters |
| Asienwald | https://github.com/Asienwald/AWS-Developer-Associate-Notes/tree/main/AWS%20Developer%20Associate | DVA-C01 (2020–21) | Independent check of topic order and sub-topics |
| peorth80 | https://github.com/peorth80/aws-developer-associate-notes-DVA-C02 | 2025 | Independent check (45 files) |
| artshishkin | https://github.com/artshishkin/aws-certified-developer-associate | Course section numbers (`Section 17 - AWS Monitoring`, …) | Confirms top-level order only |

`arnaudj/mooc-aws-certified-developer-associate-2020-notes` is a fork of the same lineage as peorth80 and does **not** count as an independent source.

Other sources: the course page https://www.udemy.com/course/aws-certified-developer-associate-dva-c01 (summary only, returns 403 to fetchers), the exam guide https://d1.awsstatic.com/training-and-certification/docs-dev-associate/AWS-Certified-Developer-Associate_Exam-Guide.pdf, and the in-scope list https://docs.aws.amazon.com/aws-certification/latest/developer-associate-02/dva-02-in-scope-services.html.

### Writing exam-style questions (`examQuestions`)

- Applies to the hardest set. `midQuestions` is the shorter-scenario set; both must obey the correctness rules below (no second defensible answer, no outdated facts, every distractor explained). Mobile: `globals.css` has an overflow guard (long tokens wrap); re-test at 375px after adding long stems.
- Lint (`lint.mjs`) also fails on copied choices (two stems sharing the correct answer) and on a correct option that is never mentioned in the explanation. It cannot catch wrong facts: have a reviewer read every question and verify numbers/limits on docs.aws.amazon.com.

- The stem is a 2–4 sentence scenario (≥140 chars) that ends with a **deciding constraint** (e.g. "โดยไม่แก้โค้ด", "ค่าใช้จ่ายน้อยที่สุด", "least privilege"); the constraint is what makes exactly one option right.
- Three distractors, each a real AWS feature that would almost work but breaks the constraint or a fact. No "all/none of the above". The correct option must not be noticeably longer than the distractors.
- The explanation says why the answer is right **and** why each distractor is wrong (clauses separated by " · ").
- Authoring workspace: `.exam-work/` (git-ignored via `.git/info/exclude`). `lint.mjs <slug>` checks a `<slug>.json` set, `apply.mjs <slug>` writes it into the topic as `examQuestions` (balanced answer positions; leaves `sections` and `questions` untouched).

## Conventions

- Path alias `@/*` → `src/*`.
- `next.config.ts`: `output: "export"`, `trailingSlash: true`, `images.unoptimized`. No server-only features (no route handlers, no `headers()`, no ISR) — they break static export.
- Tailwind **v4** (config-less, via `@tailwindcss/postcss`); global styles and CSS variables live in `src/app/globals.css`.
- Topic icons are `lucide-react` names constrained by the `IconName` union in `types.ts`; render through [src/components/Icon.tsx](src/components/Icon.tsx).
