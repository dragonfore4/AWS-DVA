// Per-category soft accent colors (Notion-like). Full literal class strings so
// Tailwind's scanner picks them up. Keyed by accent name set on each Category.

export type AccentName =
  | "rose"
  | "amber"
  | "emerald"
  | "sky"
  | "violet"
  | "cyan"
  | "indigo"
  | "teal"
  | "red"
  | "stone";

export interface Accent {
  /** big number badge + small icon chip */
  badge: string;
  /** accent text (section titles, category labels) */
  text: string;
  /** small dot / bullet marker */
  dot: string;
  /** subtle tinted surface */
  soft: string;
  /** clearly-visible active state for nav items / TOC (works in both themes) */
  navActive: string;
  /** marker-pen <strong> highlight tint (light theme) */
  shlLight: string;
  /** marker-pen <strong> highlight tint (dark theme) */
  shlDark: string;
  /** solid base color (hex) for reading-progress bar etc. */
  base: string;
}

export const ACCENTS: Record<AccentName, Accent> = {
  rose: {
    badge: "bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300",
    text: "text-rose-700 dark:text-rose-300",
    dot: "bg-rose-500",
    soft: "bg-rose-50 dark:bg-rose-950/30",
    navActive:
      "bg-rose-100 text-rose-800 ring-1 ring-inset ring-rose-300/60 dark:bg-rose-400/15 dark:text-rose-200 dark:ring-rose-400/30",
    shlLight: "rgba(244,63,94,0.14)",
    shlDark: "rgba(251,113,133,0.22)",
    base: "#e11d48",
  },
  amber: {
    badge: "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
    text: "text-amber-700 dark:text-amber-300",
    dot: "bg-amber-500",
    soft: "bg-amber-50 dark:bg-amber-950/30",
    navActive:
      "bg-amber-100 text-amber-800 ring-1 ring-inset ring-amber-300/60 dark:bg-amber-400/15 dark:text-amber-200 dark:ring-amber-400/30",
    shlLight: "rgba(245,158,11,0.16)",
    shlDark: "rgba(251,191,36,0.20)",
    base: "#d97706",
  },
  emerald: {
    badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
    text: "text-emerald-700 dark:text-emerald-300",
    dot: "bg-emerald-500",
    soft: "bg-emerald-50 dark:bg-emerald-950/30",
    navActive:
      "bg-emerald-100 text-emerald-800 ring-1 ring-inset ring-emerald-300/60 dark:bg-emerald-400/15 dark:text-emerald-200 dark:ring-emerald-400/30",
    shlLight: "rgba(16,185,129,0.15)",
    shlDark: "rgba(52,211,153,0.20)",
    base: "#059669",
  },
  sky: {
    badge: "bg-sky-100 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300",
    text: "text-sky-700 dark:text-sky-300",
    dot: "bg-sky-500",
    soft: "bg-sky-50 dark:bg-sky-950/30",
    navActive:
      "bg-sky-100 text-sky-800 ring-1 ring-inset ring-sky-300/60 dark:bg-sky-400/15 dark:text-sky-200 dark:ring-sky-400/30",
    shlLight: "rgba(14,165,233,0.15)",
    shlDark: "rgba(56,189,248,0.20)",
    base: "#0284c7",
  },
  violet: {
    badge: "bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300",
    text: "text-violet-700 dark:text-violet-300",
    dot: "bg-violet-500",
    soft: "bg-violet-50 dark:bg-violet-950/30",
    navActive:
      "bg-violet-100 text-violet-800 ring-1 ring-inset ring-violet-300/60 dark:bg-violet-400/15 dark:text-violet-200 dark:ring-violet-400/30",
    shlLight: "rgba(139,92,246,0.15)",
    shlDark: "rgba(167,139,250,0.22)",
    base: "#7c3aed",
  },
  cyan: {
    badge: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950/50 dark:text-cyan-300",
    text: "text-cyan-700 dark:text-cyan-300",
    dot: "bg-cyan-500",
    soft: "bg-cyan-50 dark:bg-cyan-950/30",
    navActive:
      "bg-cyan-100 text-cyan-800 ring-1 ring-inset ring-cyan-300/60 dark:bg-cyan-400/15 dark:text-cyan-200 dark:ring-cyan-400/30",
    shlLight: "rgba(6,182,212,0.15)",
    shlDark: "rgba(34,211,238,0.20)",
    base: "#0891b2",
  },
  indigo: {
    badge: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300",
    text: "text-indigo-700 dark:text-indigo-300",
    dot: "bg-indigo-500",
    soft: "bg-indigo-50 dark:bg-indigo-950/30",
    navActive:
      "bg-indigo-100 text-indigo-800 ring-1 ring-inset ring-indigo-300/60 dark:bg-indigo-400/15 dark:text-indigo-200 dark:ring-indigo-400/30",
    shlLight: "rgba(99,102,241,0.15)",
    shlDark: "rgba(129,140,248,0.22)",
    base: "#4f46e5",
  },
  teal: {
    badge: "bg-teal-100 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300",
    text: "text-teal-700 dark:text-teal-300",
    dot: "bg-teal-500",
    soft: "bg-teal-50 dark:bg-teal-950/30",
    navActive:
      "bg-teal-100 text-teal-800 ring-1 ring-inset ring-teal-300/60 dark:bg-teal-400/15 dark:text-teal-200 dark:ring-teal-400/30",
    shlLight: "rgba(20,184,166,0.15)",
    shlDark: "rgba(45,212,191,0.20)",
    base: "#0d9488",
  },
  red: {
    badge: "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300",
    text: "text-red-700 dark:text-red-300",
    dot: "bg-red-500",
    soft: "bg-red-50 dark:bg-red-950/30",
    navActive:
      "bg-red-100 text-red-800 ring-1 ring-inset ring-red-300/60 dark:bg-red-400/15 dark:text-red-200 dark:ring-red-400/30",
    shlLight: "rgba(239,68,68,0.14)",
    shlDark: "rgba(248,113,113,0.22)",
    base: "#dc2626",
  },
  stone: {
    badge: "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300",
    text: "text-stone-600 dark:text-stone-300",
    dot: "bg-stone-500",
    soft: "bg-stone-100 dark:bg-stone-800/40",
    navActive:
      "bg-stone-200 text-stone-800 ring-1 ring-inset ring-stone-300/70 dark:bg-stone-400/15 dark:text-stone-100 dark:ring-stone-400/30",
    shlLight: "rgba(120,113,108,0.16)",
    shlDark: "rgba(168,162,158,0.22)",
    base: "#57534e",
  },
};

export function accent(name: AccentName): Accent {
  return ACCENTS[name] ?? ACCENTS.stone;
}
