import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight, BookOpen, ListChecks, Clock } from "lucide-react";
import {
  topics,
  getTopic,
  topicIndex,
  categoryLabel,
  topicAccent,
} from "@/content";
import { accent } from "@/lib/accent";
import { Icon } from "@/components/Icon";
import { CourseNav } from "@/components/CourseNav";
import { Toc } from "@/components/Toc";
import { ContentRenderer } from "@/components/ContentRenderer";
import { Quiz } from "@/components/Quiz";
import { PrevNext } from "@/components/PrevNext";
import { ReadingProgress } from "@/components/ReadingProgress";

export function generateStaticParams() {
  return topics.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) return {};
  return {
    title: `${topic.no} · ${topic.title} — AWS DVA-C02`,
    description: topic.summary,
  };
}

export default async function TopicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();

  const idx = topicIndex(slug);
  const prev = idx > 0 ? topics[idx - 1] : undefined;
  const next = idx < topics.length - 1 ? topics[idx + 1] : undefined;
  const accentName = topicAccent(topic);
  const a = accent(accentName);

  const shlStyle = {
    "--shl-light": a.shlLight,
    "--shl-dark": a.shlDark,
  } as CSSProperties;

  return (
    <>
      <ReadingProgress color={a.base} />
      <CourseNav activeSlug={topic.slug} />
      <div className="px-5 py-8 md:px-12 md:py-12">
        <div className="mx-auto flex max-w-5xl gap-12">
          {/* main column */}
          <article
            data-strong-highlight
            style={shlStyle}
            className="min-w-0 flex-1"
          >
            {/* breadcrumb */}
            <nav className="flex items-center gap-1.5 text-[0.78rem] text-[var(--ink-faint)]">
              <Link href="/" className="hover:text-[var(--ink)]">
                Topics
              </Link>
              <ChevronRight size={13} />
              <span>{categoryLabel(topic.category)}</span>
              <ChevronRight size={13} />
              <span className="text-[var(--ink-muted)]">
                {topic.no} {topic.title}
              </span>
            </nav>

            {/* header */}
            <header className="mt-6 border-b border-[var(--rule)] pb-7">
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-14 min-w-[3.5rem] items-center justify-center rounded-lg px-2 font-serif text-[2rem] leading-none tabular-nums ${a.badge}`}
                >
                  {topic.no}
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--bg-soft)] text-[var(--ink-muted)]">
                  <Icon name={topic.icon} size={18} />
                </span>
              </div>
              <h1 className="mt-5 font-serif text-[2rem] font-semibold leading-[1.15] tracking-tight text-[var(--ink)] sm:text-[2.4rem]">
                {topic.title}
              </h1>
              <p className="mt-2 text-[1.1rem] text-[var(--ink-faint)]">
                {topic.subtitle}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.82rem] text-[var(--ink-faint)]">
                <span className="flex items-center gap-1.5">
                  <BookOpen size={13} /> {categoryLabel(topic.category)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock size={13} /> {topic.readMin} นาที
                </span>
                <span className="flex items-center gap-1.5">
                  <ListChecks size={13} />{" "}
                  {topic.questions.length + (topic.midQuestions?.length ?? 0) + (topic.examQuestions?.length ?? 0)} คำถาม
                </span>
              </div>
            </header>

            {/* mobile TOC */}
            <div className="mt-6 lg:hidden">
              <Toc sections={topic.sections} accentName={accentName} />
            </div>

            {/* sections */}
            <div className="mt-9">
              {topic.sections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className="mb-12 scroll-mt-24"
                >
                  <h2 className="flex items-baseline gap-3 font-serif text-[1.5rem] font-semibold leading-snug tracking-tight text-[var(--ink)]">
                    <span
                      className={`flex h-7 min-w-[1.9rem] items-center justify-center rounded-md px-1 font-mono text-[0.78rem] ${a.badge}`}
                    >
                      {section.no}
                    </span>
                    {section.title}
                  </h2>
                  <div className="mt-3">
                    <ContentRenderer blocks={section.blocks} accentName={accentName} />
                  </div>
                </section>
              ))}
            </div>

            {/* quiz */}
            <section
              id="quiz"
              className="mt-12 scroll-mt-24 border-t border-[var(--rule)] pt-9"
            >
              <h2 className="font-serif text-[1.6rem] font-semibold tracking-tight text-[var(--ink)]">
                คำถามทบทวน
              </h2>
              <p className="mt-1 mb-6 text-[0.92rem] text-[var(--ink-faint)]">
                ทดสอบความเข้าใจหัวข้อ {topic.title}
              </p>
              <Quiz
                questions={topic.questions}
                midQuestions={topic.midQuestions}
                examQuestions={topic.examQuestions}
              />
            </section>

            <PrevNext prev={prev} next={next} />
          </article>

          {/* desktop TOC */}
          <aside data-toc className="hidden w-56 flex-none lg:block">
            {/* Cap the sticky TOC to the viewport so long topics scroll inside it
                instead of running off the bottom of the screen. */}
            <div
              data-toc-scroll
              className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto overscroll-contain pb-2"
            >
              <Toc sections={topic.sections} accentName={accentName} />
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
