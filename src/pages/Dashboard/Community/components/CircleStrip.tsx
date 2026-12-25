import { Plus, Sprout } from "lucide-react";
import { cn } from "../../../../lib/utils";
import { leaf, tint } from "../utils/communityUtils";
import type { SpaceList } from "../types/communityTypes";

const Tile = ({ label, active, onClick, background, children }: {
  label: string; active: boolean; onClick: () => void; background?: string; children: React.ReactNode;
}) => (
  <button type="button" aria-pressed={active} onClick={onClick} className="group w-20 shrink-0 flex flex-col items-center gap-1.5 cursor-pointer">
    <span style={{ background }} className={cn(leaf, "w-14 h-14 flex items-center justify-center font-semibold text-white transition-transform motion-safe:group-hover:-rotate-6 motion-safe:group-hover:scale-105",
      !background && "border border-dashed border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-200", active && "ring-2 ring-offset-2 ring-emerald-500 dark:ring-offset-black")}>
      {children}
    </span>
    <span className={cn("w-full truncate text-xs", active ? "font-semibold" : "text-neutral-500")}>{label}</span>
  </button>
);

export const CircleStrip = ({ view, circles, onFeed, onOpen }: {
  view: string | null; circles: SpaceList["mine"]; onFeed: () => void; onOpen: (id: string) => void;
}) => (
  <nav aria-label="Your study circles" className="flex gap-2 overflow-x-auto p-2">
    <Tile label="Canopy" active={!view} onClick={onFeed} background="linear-gradient(135deg,#4b0082,#16a34a)"><Sprout className="w-6 h-6" /></Tile>
    {circles.map((c) => (
      <Tile key={c.id} label={c.name} active={view === c.id} onClick={() => onOpen(c.id)} background={tint(c.name)}>{c.name.slice(0, 2).toUpperCase()}</Tile>
    ))}
    <Tile label="Find a circle" active={view === "explore"} onClick={() => onOpen("explore")}><Plus className="w-6 h-6" /></Tile>
  </nav>
);
