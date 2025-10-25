"use client";

import * as React from "react";
import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";

export function ModeToggle() {
  const { setTheme } = useTheme();

  return (
    <div className="flex flex-wrap gap-2 px-1 md:px-2">
      {/* Light mode toggle */}
      <Button
        variant={"outline"}
        size={"icon"}
        onClick={() => setTheme("light")}
        className="shrink-0"
      >
        <SunIcon className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all darK:-rotate-90 text-muted-foreground" />
      </Button>
      {/* dark mode toggle */}
      <Button
        variant={"outline"}
        size={"icon"}
        onClick={() => setTheme("dark")}
        className="shrink-0"
      >
        <MoonIcon className="absolute h-[1.2rem] w-[1.2rem] transition-all dark:scale-100 text-muted-foreground" />
      </Button>
    </div>
  );
}
