import {
  Rocket,
  ShieldCheck,
  Cpu,
  HardDrive,
  Scale,
  Database,
  Box,
  Globe,
  Container,
  Leaf,
  GitBranch,
  Layers,
  MessageSquare,
  Activity,
  Zap,
  Table,
  Network,
  Users,
  PackageCheck,
  Boxes,
  KeyRound,
  Lock,
  Puzzle,
  GraduationCap,
  Sparkles,
  Bot,
  type LucideIcon,
} from "lucide-react";
import type { IconName } from "@/content/types";

const MAP: Record<IconName, LucideIcon> = {
  Rocket,
  ShieldCheck,
  Cpu,
  HardDrive,
  Scale,
  Database,
  Box,
  Globe,
  Container,
  Leaf,
  GitBranch,
  Layers,
  MessageSquare,
  Activity,
  Zap,
  Table,
  Network,
  Users,
  PackageCheck,
  Boxes,
  KeyRound,
  Lock,
  Puzzle,
  GraduationCap,
  Sparkles,
  Bot,
};

export function Icon({
  name,
  size = 16,
  className,
  strokeWidth = 1.6,
}: {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
}) {
  const Cmp = MAP[name] ?? Puzzle;
  return <Cmp size={size} strokeWidth={strokeWidth} className={className} aria-hidden />;
}
