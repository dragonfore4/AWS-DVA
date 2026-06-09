export function CodeBlock({ text, lang }: { text: string; lang?: string }) {
  return (
    <div className="my-5 overflow-hidden rounded-lg border border-[var(--rule)] bg-[var(--bg-soft)]">
      {lang ? (
        <div className="border-b border-[var(--rule)] px-4 py-1.5 font-mono text-[0.7rem] uppercase tracking-wider text-[var(--ink-faint)]">
          {lang}
        </div>
      ) : null}
      <pre className="thin-scroll overflow-x-auto px-4 py-3.5 text-[0.82rem] leading-6">
        <code className="font-mono text-[var(--ink)]/90">{text}</code>
      </pre>
    </div>
  );
}
