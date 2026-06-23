"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  // Avoid hydration mismatch — theme is only known on the client.
  React.useEffect(() => setMounted(true), []);

  const isDark = resolvedTheme === "dark";
  // Until mounted we don't know the theme — use a stable label to avoid a
  // server/client hydration mismatch on the aria-label.
  const label = !mounted
    ? "Toggle theme"
    : isDark
      ? "Switch to light mode"
      : "Switch to dark mode";

  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground-muted transition-colors hover:bg-surface hover:text-foreground",
        className,
      )}
    >
      {mounted ? (
        <>
          <Sun
            className={cn(
              "h-[18px] w-[18px] transition-all duration-300",
              isDark ? "scale-0 -rotate-90 opacity-0" : "scale-100 rotate-0 opacity-100",
              "absolute",
            )}
          />
          <Moon
            className={cn(
              "h-[18px] w-[18px] transition-all duration-300",
              isDark ? "scale-100 rotate-0 opacity-100" : "scale-0 rotate-90 opacity-0",
              "absolute",
            )}
          />
        </>
      ) : (
        <span className="h-[18px] w-[18px]" />
      )}
    </button>
  );
}
