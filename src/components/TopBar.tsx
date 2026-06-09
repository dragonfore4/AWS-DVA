import Link from "next/link";
import { CommandPalette } from "./CommandPalette";
import { ThemeToggle } from "./ThemeToggle";
import { FontSizeToggle } from "./FontSizeToggle";
import { buildSearchItems } from "@/lib/search";

export function TopBar() {
  const items = buildSearchItems();

  return (
    <header
      data-site-nav
      className="sticky top-0 z-40 border-b border-[var(--rule)] bg-[var(--bg)]/85 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-[1100px] items-center gap-3 px-5 py-3 md:px-8">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="font-serif text-[1.1rem] font-semibold tracking-tight text-[var(--ink)]">
            AWS DVA-C02
          </span>
          <span className="hidden text-[0.82rem] text-[var(--ink-faint)] sm:inline">
            บันทึกย่อ
          </span>
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <CommandPalette items={items} />
          <div className="hidden sm:block">
            <FontSizeToggle />
          </div>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
