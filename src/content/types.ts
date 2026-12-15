// Data model for the AWS Developer Associate (DVA-C02) study site.
// Content lives in typed data files under content/topics/*.ts

/** Inline rich text: supports **bold** markers parsed at render time. */
export type RichText = string;

export type CalloutVariant = "note" | "tip" | "warn";

/** A single block of content inside a section. */
export type ContentBlock =
  | { type: "paragraph"; text: RichText }
  | { type: "heading"; text: string } // sub-heading within a section
  | { type: "bulletList"; items: RichText[] }
  | { type: "subCard"; title: string; desc: RichText }
  | { type: "callout"; variant: CalloutVariant; title?: string; body: RichText }
  | { type: "code"; lang?: string; text: string }
  | { type: "comparison"; headers: string[]; rows: string[][] };

export interface Section {
  /** anchor id, e.g. "lambda-basics" */
  id: string;
  /** zero-padded display number, e.g. "01" */
  no: string;
  title: string;
  blocks: ContentBlock[];
}

export interface QuizQuestion {
  q: string;
  /** 2-4 options, typically 4 (A-D) */
  options: string[];
  /** index into options of the correct answer */
  answerIndex: number;
  explanation: RichText;
}

/** lucide-react icon name used for the topic. */
export type IconName =
  | "Rocket"
  | "ShieldCheck"
  | "Cpu"
  | "HardDrive"
  | "Scale"
  | "Database"
  | "Box"
  | "Globe"
  | "Container"
  | "Leaf"
  | "GitBranch"
  | "Layers"
  | "MessageSquare"
  | "Activity"
  | "Zap"
  | "Table"
  | "Network"
  | "Users"
  | "PackageCheck"
  | "Boxes"
  | "KeyRound"
  | "Lock"
  | "Puzzle"
  | "GraduationCap"
  | "Sparkles"
  | "Bot";

export interface Topic {
  slug: string;
  /** zero-padded course order, e.g. "15" */
  no: string;
  title: string;
  subtitle: string;
  /** category key (see CATEGORIES in index.ts) */
  category: string;
  icon: IconName;
  /** short keyword summary shown on the home card */
  summary: string;
  /** estimated reading time in minutes */
  readMin: number;
  sections: Section[];
  /** Basic review questions (short recall / single concept). */
  questions: QuizQuestion[];
  /** Optional intermediate set: scenario stems of medium length. */
  midQuestions?: QuizQuestion[];
  /**
   * Optional exam-style set (hardest): long scenario stems with a deciding
   * constraint, plausible distractors of similar length, and an explanation
   * that rejects each wrong option. The quiz lets the reader switch sets.
   */
  examQuestions?: QuizQuestion[];
}

export interface Category {
  key: string;
  label: string;
  icon: IconName;
  accent: import("@/lib/accent").AccentName;
}
