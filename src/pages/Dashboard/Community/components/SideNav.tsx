import { Compass, Sprout } from "lucide-react";
import { cn } from "../../../../lib/utils";
import { leaf, styles, tint } from "../utils/communityUtils";
import type { SpaceList } from "../types/communityTypes";

/** Left column: feed, explore and the circles you belong to. */
export const SideNav = ({ view, circles, onFeed, onOpen }: {
  view: string | null; circles: SpaceList["mine"]; onFeed: () => void; onOpen: (id: string) => void;
}) => {
  const item = (active: boolean) =>
    cn("shrink-0 flex items-center gap-3 rounded-full p-1.5 pr-4 text-sm cursor-pointer border",
      active ? "bg-white dark:bg-white/10 border-neutral-200 dark:border-neutral-700 font-semibold" : "border-transparent text-neutral-500 hover:bg-white dark:hover:bg-white/5");
  const badge = (active: boolean) => cn("w-8 h-8 rounded-full flex items-center justify-center", active && "bg-[#4b0082] text-white");

  return (
    <nav aria-label="Community" className="flex lg:flex-col gap-1.5 overflow-x-auto lg:sticky lg:top-4">
      <button type="button" aria-pressed={!view} className={item(!view)} onClick={onFeed}>
        <span className={badge(!view)}><Sprout className="w-4 h-4" /></span> Canopy
      </button>
      <button type="button" aria-pressed={view === "explore"} className={item(view === "explore")} onClick={() => onOpen("explore")}>
        <span className={badge(view === "explore")}><Compass className="w-4 h-4" /></span> Explore
      </button>
      <p className={cn(styles.heading, "hidden lg:block pt-6")}>Your circles</p>
      {circles.map((c) => (
        <button key={c.id} type="button" aria-pressed={view === c.id} className={item(view === c.id)} onClick={() => onOpen(c.id)}>
          <span style={{ background: tint(c.name) }} className={cn(leaf, "w-8 h-8 shrink-0 !rounded-tl-xl !rounded-br-xl flex items-center justify-center text-xs font-semibold text-white")}>
            {c.name.slice(0, 2).toUpperCase()}
          </span>
          <span className="truncate max-w-[9rem]">{c.name}</span>
        </button>
      ))}
    </nav>
  );
};
