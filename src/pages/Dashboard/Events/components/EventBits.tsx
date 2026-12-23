import { useState } from "react";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../../../lib/utils";
import type { EventCategory, EventItem } from "../types/eventTypes";
import {
  CATEGORY_META,
  fillPercent,
  spotsLabel,
  statusChip,
  type ChipTone,
} from "../utils/eventUtils";
import { format } from "date-fns";

/* ── Cover: photo, or a violet gradient with a big day number ── */
export const EventCover = ({
  event,
  className,
  showDate = true,
}: {
  event: Pick<EventItem, "image" | "category" | "startTime" | "title">;
  className?: string;
  showDate?: boolean;
}) => {
  const [broken, setBroken] = useState(false);
  const meta = CATEGORY_META[event.category];
  const Icon = meta.icon;
  const start = new Date(event.startTime);

  if (event.image && !broken) {
    return (
      <img
        src={event.image}
        alt=""
        loading="lazy"
        onError={() => setBroken(true)}
        className={cn("w-full h-full object-cover", className)}
      />
    );
  }

  return (
    <div
      className={cn("relative w-full h-full overflow-hidden text-white", className)}
      style={{ background: meta.gradient }}
      aria-hidden="true"
    >
      <Icon
        className="absolute -right-4 -bottom-4 w-28 h-28 opacity-[0.14]"
        strokeWidth={1.25}
      />
      {showDate && (
        <div className="absolute left-4 bottom-3 leading-none">
          <div className="text-5xl font-semibold tabular-nums tracking-tight">
            {format(start, "d")}
          </div>
          <div className="text-sm font-medium mt-1 text-white/80">
            {format(start, "MMMM")}
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Chips that sit over the cover ── */
const TONES: Record<ChipTone, string> = {
  brand: "bg-white/90 text-[#2e0052]",
  live: "bg-[#4b0082] text-white",
  danger: "bg-red-600 text-white",
  muted: "bg-neutral-900/70 text-white",
  warn: "bg-amber-300 text-amber-950",
};

export const CategoryChip = ({ category }: { category: EventCategory }) => {
  const Icon = CATEGORY_META[category].icon;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-white/90 backdrop-blur px-2.5 py-1 text-[11px] font-medium text-[#2e0052]">
      <Icon className="w-3 h-3" />
      {category}
    </span>
  );
};

export const StatusChip = ({ event }: { event: EventItem }) => {
  const chip = statusChip(event);
  if (!chip) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full backdrop-blur px-2.5 py-1 text-[11px] font-medium",
        TONES[chip.tone],
      )}
    >
      {chip.tone === "live" && (
        <span className="relative flex w-1.5 h-1.5">
          <span className="absolute inset-0 rounded-full bg-white motion-safe:animate-ping opacity-70" />
          <span className="relative rounded-full bg-white w-1.5 h-1.5" />
        </span>
      )}
      {chip.label}
    </span>
  );
};

/* ── Capacity bar ── */
export const CapacityMeter = ({
  event,
  className,
}: {
  event: Pick<EventItem, "capacity" | "goingCount" | "isFull" | "spotsLeft">;
  className?: string;
}) => {
  const pct = fillPercent(event);
  return (
    <div className={cn("flex items-center gap-3", className)}>
      {pct === null ? (
        <span className="flex-1 text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
          {event.goingCount} going
        </span>
      ) : (
        <>
          <div
            className="flex-1 h-1.5 rounded-full bg-violet-100 dark:bg-white/10 overflow-hidden"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Spots taken"
          >
            <div
              className={cn(
                "h-full rounded-full",
                event.isFull
                  ? "bg-amber-500"
                  : "bg-gradient-to-r from-[#7c3aed] to-[#c084fc]",
              )}
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums w-9 text-right">
            {pct}%
          </span>
        </>
      )}
      <span
        className={cn(
          "text-[15px] font-semibold tabular-nums whitespace-nowrap",
          event.isFull
            ? "text-amber-600 dark:text-amber-400"
            : "text-[#4b0082] dark:text-[#d9b8ff]",
        )}
      >
        {spotsLabel(event)}
      </span>
    </div>
  );
};

/* ── Pill tabs (like the reference) ── */
export const TabPill = ({
  active,
  onClick,
  children,
  count,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  count?: number;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={cn(
      "h-10 px-4 rounded-full text-sm font-medium inline-flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500",
      active
        ? "bg-[#4b0082] text-white dark:bg-[#9d4edd] dark:text-white shadow-sm shadow-violet-900/20"
        : "bg-white text-neutral-700 border border-neutral-200 hover:border-violet-300 dark:bg-[#111111] dark:text-neutral-300 dark:border-neutral-800 dark:hover:border-[#9d4edd]/60",
    )}
  >
    {children}
    {count !== undefined && (
      <span
        className={cn(
          "text-[11px] rounded-full px-1.5 py-0.5 tabular-nums leading-none",
          active
            ? "bg-white/20 text-white"
            : "bg-violet-50 text-[#4b0082] dark:bg-white/10 dark:text-[#d9b8ff]",
        )}
      >
        {count}
      </span>
    )}
  </button>
);

/* ── Pager: page size + numbered pages ── */
const pageList = (page: number, pages: number): (number | "gap")[] => {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const out: (number | "gap")[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(pages - 1, page + 1);
  if (start > 2) out.push("gap");
  for (let i = start; i <= end; i++) out.push(i);
  if (end < pages - 1) out.push("gap");
  out.push(pages);
  return out;
};

export const EventsPager = ({
  page,
  pages,
  total,
  pageSize,
  onPage,
  onPageSize,
}: {
  page: number;
  pages: number;
  total: number;
  pageSize: number;
  onPage: (p: number) => void;
  onPageSize: (n: number) => void;
}) => {
  const btn =
    "min-w-9 h-9 px-2 rounded-full inline-flex items-center justify-center text-sm cursor-pointer transition-colors " +
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 " +
    "disabled:opacity-40 disabled:pointer-events-none";
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6">
      <label className="flex items-center gap-2 text-sm text-neutral-500 dark:text-neutral-400">
        Showing
        <select
          value={pageSize}
          onChange={(e) => onPageSize(Number(e.target.value))}
          className="h-9 rounded-full px-3 text-sm bg-white dark:bg-[#111111] border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-violet-500/40"
        >
          {[8, 12, 24].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
        out of {total}
      </label>

      {pages > 1 && (
        <nav className="flex items-center gap-1.5" aria-label="Pagination">
          <button
            className={cn(btn, "bg-white dark:bg-[#111111] border border-neutral-200 dark:border-neutral-800")}
            disabled={page <= 1}
            onClick={() => onPage(page - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          {pageList(page, pages).map((p, i) =>
            p === "gap" ? (
              <span key={`g${i}`} className="px-1 text-neutral-400">
                …
              </span>
            ) : (
              <button
                key={p}
                onClick={() => onPage(p)}
                aria-current={p === page ? "page" : undefined}
                className={cn(
                  btn,
                  p === page
                    ? "bg-[#4b0082] text-white dark:bg-[#9d4edd] font-medium"
                    : "text-neutral-600 dark:text-neutral-300 hover:bg-violet-50 dark:hover:bg-white/10",
                )}
              >
                {p}
              </button>
            ),
          )}
          <button
            className={cn(btn, "bg-white dark:bg-[#111111] border border-neutral-200 dark:border-neutral-800")}
            disabled={page >= pages}
            onClick={() => onPage(page + 1)}
            aria-label="Next page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </nav>
      )}
    </div>
  );
};

/* ── Small labelled row used in the detail sidebar ── */
export const InfoRow = ({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) => (
  <div className="flex gap-3">
    <span className="mt-0.5 w-8 h-8 shrink-0 rounded-full flex items-center justify-center bg-violet-50 text-[#4b0082] dark:bg-[#9d4edd]/15 dark:text-[#d9b8ff]">
      {icon}
    </span>
    <div className="min-w-0">
      <p className="text-xs text-neutral-500 dark:text-neutral-400">{title}</p>
      <div className="text-sm font-medium text-neutral-900 dark:text-white break-words">
        {children}
      </div>
    </div>
  </div>
);

export const CheckTick = () => <Check className="w-4 h-4" />;
