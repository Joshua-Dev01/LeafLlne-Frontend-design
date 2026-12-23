import { Bookmark, Check, Clock } from "lucide-react";
import type { KeyboardEvent, ReactNode } from "react";
import { cn } from "../../../../lib/utils";
import type { EventItem } from "../types/eventTypes";
import { MODE_META, placeLabel, startLabel } from "../utils/eventUtils";
import { CapacityMeter, CategoryChip, EventCover, StatusChip } from "./EventBits";

interface Props {
  event: EventItem;
  onOpen: (id: string) => void;
  onToggleInterest?: (id: string) => void;
}

const activate = (fn: () => void) => (e: KeyboardEvent) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    fn();
  }
};

const cardShell =
  "group rounded-2xl p-2.5 cursor-pointer bg-white dark:bg-[#111111] border border-neutral-200 dark:border-neutral-800 " +
  "hover:border-violet-300 dark:hover:border-[#9d4edd]/60 hover:shadow-lg hover:shadow-violet-500/5 transition-colors motion-reduce:transition-none " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500";

/** "Going" / "On the waitlist" marker for the signed-in student. */
const RsvpMark = ({ event }: { event: EventItem }) => {
  if (event.viewer.isGoing)
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4b0082] dark:text-[#d9b8ff]">
        <Check className="w-3 h-3" /> You’re going
      </span>
    );
  if (event.viewer.isWaitlisted)
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
        <Clock className="w-3 h-3" /> Waitlist #{event.viewer.waitlistPosition}
      </span>
    );
  return null;
};

const InterestButton = ({ event, onToggle }: { event: EventItem; onToggle?: (id: string) => void }) => {
  if (!onToggle || event.status === "ended" || event.status === "cancelled") return null;
  const on = event.viewer.isInterested;
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? "Remove from interested" : "Mark as interested"}
      onClick={(e) => {
        e.stopPropagation();
        onToggle(event.id);
      }}
      onKeyDown={(e) => e.stopPropagation()}
      className="absolute bottom-2.5 right-2.5 w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center cursor-pointer hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-violet-500"
    >
      <Bookmark
        className={cn(
          "w-4 h-4",
          on ? "fill-[#4b0082] text-[#4b0082]" : "text-neutral-600",
        )}
      />
    </button>
  );
};

const PlaceLine = ({ event }: { event: EventItem }) => {
  const Icon = MODE_META[event.mode].icon;
  return (
    <p className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400 min-w-0">
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span className="truncate">{placeLabel(event)}</span>
    </p>
  );
};

const dimmed = (e: EventItem) =>
  e.status === "cancelled" || e.status === "ended" ? "grayscale-[0.6] opacity-80" : "";

/* ── Grid card ── */
export const EventCard = ({ event: e, onOpen, onToggleInterest }: Props) => (
  <div
    role="button"
    tabIndex={0}
    aria-label={`${e.title}, ${startLabel(e)}`}
    onClick={() => onOpen(e.id)}
    onKeyDown={activate(() => onOpen(e.id))}
    className={cardShell}
  >
    <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-violet-50 dark:bg-white/5">
      <div className={cn("w-full h-full", dimmed(e))}>
        <EventCover event={e} />
      </div>
      <div className="absolute top-2.5 left-2.5">
        <CategoryChip category={e.category} />
      </div>
      <div className="absolute top-2.5 right-2.5">
        <StatusChip event={e} />
      </div>
      <InterestButton event={e} onToggle={onToggleInterest} />
    </div>

    <div className="px-1.5 pt-3 pb-1.5 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
          {startLabel(e)}
        </p>
        <RsvpMark event={e} />
      </div>
      <h3 className="font-semibold text-[15px] leading-snug text-neutral-900 dark:text-white line-clamp-2 min-h-[2.5rem] group-hover:text-[#4b0082] dark:group-hover:text-[#d9b8ff] transition-colors">
        {e.title}
      </h3>
      <PlaceLine event={e} />
      <CapacityMeter event={e} className="pt-1" />
    </div>
  </div>
);

/* ── List row ── */
export const EventRow = ({ event: e, onOpen, onToggleInterest }: Props) => (
  <div
    role="button"
    tabIndex={0}
    aria-label={`${e.title}, ${startLabel(e)}`}
    onClick={() => onOpen(e.id)}
    onKeyDown={activate(() => onOpen(e.id))}
    className={cn(cardShell, "flex gap-4 items-stretch")}
  >
    <div className="relative w-28 sm:w-44 shrink-0 aspect-[4/3] rounded-xl overflow-hidden bg-violet-50 dark:bg-white/5">
      <div className={cn("w-full h-full", dimmed(e))}>
        <EventCover event={e} />
      </div>
      <div className="absolute top-2 left-2 hidden sm:block">
        <StatusChip event={e} />
      </div>
      <InterestButton event={e} onToggle={onToggleInterest} />
    </div>

    <div className="flex-1 min-w-0 py-1 pr-1.5 flex flex-col justify-center gap-1.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <p className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
          {startLabel(e)}
        </p>
        <RsvpMark event={e} />
      </div>
      <h3 className="font-semibold text-[15px] sm:text-base leading-snug text-neutral-900 dark:text-white line-clamp-2 group-hover:text-[#4b0082] dark:group-hover:text-[#d9b8ff] transition-colors">
        {e.title}
      </h3>
      <PlaceLine event={e} />
      <p className="text-xs text-neutral-500 dark:text-neutral-400">
        {e.category}, hosted by {e.creatorName}
      </p>
      <CapacityMeter event={e} className="sm:hidden pt-1" />
    </div>

    <div className="hidden sm:flex w-60 shrink-0 items-center pr-3">
      <CapacityMeter event={e} className="w-full" />
    </div>
  </div>
);

/* ── Skeletons + layout ── */
const Bar = ({ className }: { className?: string }) => (
  <div className={cn("rounded bg-neutral-200/80 dark:bg-white/10", className)} />
);

export const EventCardSkeleton = () => (
  <div className="rounded-2xl p-2.5 bg-white dark:bg-[#111111] border border-neutral-200 dark:border-neutral-800 motion-safe:animate-pulse">
    <Bar className="aspect-[4/3] rounded-xl" />
    <div className="px-1.5 pt-3 pb-1.5 space-y-3">
      <Bar className="h-3 w-1/3" />
      <Bar className="h-4 w-4/5" />
      <Bar className="h-3 w-1/2" />
      <Bar className="h-2 w-full" />
    </div>
  </div>
);

export const EventRowSkeleton = () => (
  <div className="rounded-2xl p-2.5 flex gap-4 bg-white dark:bg-[#111111] border border-neutral-200 dark:border-neutral-800 motion-safe:animate-pulse">
    <Bar className="w-28 sm:w-44 aspect-[4/3] rounded-xl" />
    <div className="flex-1 py-2 space-y-3">
      <Bar className="h-3 w-1/4" />
      <Bar className="h-4 w-3/5" />
      <Bar className="h-3 w-1/3" />
    </div>
  </div>
);

export const EventGrid = ({ children }: { children: ReactNode }) => (
  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 min-[1400px]:grid-cols-4">
    {children}
  </div>
);

export const EventList = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-col gap-3">{children}</div>
);
