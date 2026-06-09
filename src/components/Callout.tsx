import { Info, Lightbulb, TriangleAlert } from "lucide-react";
import type { CalloutVariant } from "@/content/types";
import { rich } from "@/lib/richtext";

const CONFIG: Record<
  CalloutVariant,
  { label: string; icon: typeof Info; bg: string; bd: string; fg: string }
> = {
  note: { label: "หมายเหตุ", icon: Info, bg: "var(--note-bg)", bd: "var(--note-bd)", fg: "var(--note-fg)" },
  tip: { label: "เคล็ดลับ", icon: Lightbulb, bg: "var(--tip-bg)", bd: "var(--tip-bd)", fg: "var(--tip-fg)" },
  warn: { label: "ระวัง", icon: TriangleAlert, bg: "var(--warn-bg)", bd: "var(--warn-bd)", fg: "var(--warn-fg)" },
};

export function Callout({
  variant,
  title,
  body,
}: {
  variant: CalloutVariant;
  title?: string;
  body: string;
}) {
  const c = CONFIG[variant];
  const I = c.icon;
  return (
    <div
      className="my-5 rounded-lg border px-4 py-3.5 text-[0.95rem] leading-7"
      style={{ background: c.bg, borderColor: c.bd }}
    >
      <div className="mb-1 flex items-center gap-1.5 font-medium" style={{ color: c.fg }}>
        <I size={15} strokeWidth={1.8} />
        <span className="text-[0.8rem] tracking-wide">{title || c.label}</span>
      </div>
      <div className="prose-rt text-[var(--ink)]/90">{rich(body)}</div>
    </div>
  );
}
