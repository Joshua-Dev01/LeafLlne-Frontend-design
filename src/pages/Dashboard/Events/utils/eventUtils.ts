import {
  Briefcase,
  Dumbbell,
  GraduationCap,
  Globe,
  MapPin,
  Palette,
  PartyPopper,
  Sparkles,
  Trophy,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import {
  addDays,
  differenceInCalendarDays,
  endOfDay,
  endOfMonth,
  format,
  isSameDay,
  isSameYear,
  startOfDay,
} from "date-fns";
import type { EventCategory, EventItem, EventMode } from "../types/eventTypes";

/* ── Category look (all within the Leafline violet family) ── */
export const CATEGORY_META: Record<
  EventCategory,
  { icon: LucideIcon; gradient: string }
> = {
  Academic: { icon: GraduationCap, gradient: "linear-gradient(135deg,#2e0052 0%,#5d1a8e 100%)" },
  "Campus Life": { icon: Users, gradient: "linear-gradient(135deg,#4b0082 0%,#7c3aed 100%)" },
  Career: { icon: Briefcase, gradient: "linear-gradient(135deg,#1e0638 0%,#4b0082 100%)" },
  Competition: { icon: Trophy, gradient: "linear-gradient(135deg,#5d1a8e 0%,#c026d3 100%)" },
  Social: { icon: PartyPopper, gradient: "linear-gradient(135deg,#7c3aed 0%,#e879f9 100%)" },
  Cultural: { icon: Palette, gradient: "linear-gradient(135deg,#4b0082 0%,#a855f7 100%)" },
  Sports: { icon: Dumbbell, gradient: "linear-gradient(135deg,#2e0052 0%,#7c3aed 100%)" },
  Other: { icon: Sparkles, gradient: "linear-gradient(135deg,#3b0764 0%,#6d28d9 100%)" },
};

export const MODE_META: Record<EventMode, { label: string; icon: LucideIcon }> = {
  physical: { label: "In person", icon: MapPin },
  online: { label: "Online", icon: Video },
  hybrid: { label: "In person and online", icon: Globe },
};

/* ── Dates ── */
const d = (v: string | Date) => (v instanceof Date ? v : new Date(v));

export const dayLabel = (v: string | Date) => {
  const date = d(v);
  return format(date, isSameYear(date, new Date()) ? "EEE d MMM" : "EEE d MMM yyyy");
};

export const timeLabel = (v: string | Date) => format(d(v), "h:mm a");

/** "Fri 20 Nov, 2:00 PM" */
export const startLabel = (e: Pick<EventItem, "startTime">) =>
  `${dayLabel(e.startTime)}, ${timeLabel(e.startTime)}`;

/** Full schedule line used on the detail view. */
export const scheduleLabel = (e: Pick<EventItem, "startTime" | "endTime">) => {
  const start = d(e.startTime);
  if (!e.endTime) return startLabel(e);
  const end = d(e.endTime);
  if (isSameDay(start, end))
    return `${dayLabel(start)}, ${timeLabel(start)} to ${timeLabel(end)}`;
  return `${dayLabel(start)}, ${timeLabel(start)} to ${dayLabel(end)}, ${timeLabel(end)}`;
};

/** "Today" / "Tomorrow" / "In 3 days" — only for the coming week. */
export const relativeStart = (e: Pick<EventItem, "startTime">): string | null => {
  const days = differenceInCalendarDays(d(e.startTime), new Date());
  if (days < 0 || days > 7) return null;
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `In ${days} days`;
};

export const toLocalInput = (iso?: string) =>
  iso ? format(new Date(iso), "yyyy-MM-dd'T'HH:mm") : "";

export const toIso = (local: string) => new Date(local).toISOString();

/* ── Status chip shown over the cover ── */
export type ChipTone = "brand" | "live" | "danger" | "muted" | "warn";

export const statusChip = (e: EventItem): { label: string; tone: ChipTone } | null => {
  if (e.status === "cancelled") return { label: "Cancelled", tone: "danger" };
  if (e.status === "ended") return { label: "Ended", tone: "muted" };
  if (e.status === "live") return { label: "Happening now", tone: "live" };
  if (e.isFull) return { label: "Full", tone: "warn" };
  const rel = relativeStart(e);
  return rel ? { label: rel, tone: "brand" } : null;
};

/* ── Capacity ── */
export const fillPercent = (e: Pick<EventItem, "capacity" | "goingCount">) =>
  e.capacity ? Math.min(100, Math.round((e.goingCount / e.capacity) * 100)) : null;

export const spotsLabel = (e: Pick<EventItem, "capacity" | "isFull" | "spotsLeft">) => {
  if (!e.capacity) return "Open";
  if (e.isFull) return "Full";
  return `${e.spotsLeft} left`;
};

export const placeLabel = (e: Pick<EventItem, "mode" | "location">) => {
  if (e.mode === "online") return "Online";
  if (e.mode === "hybrid") return e.location ? `${e.location} and online` : "In person and online";
  return e.location || "Location to be announced";
};

export const initialsOf = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?";

/* ── Filters ── */
export const WHEN_OPTIONS = [
  { value: "", label: "Any date" },
  { value: "today", label: "Today" },
  { value: "week", label: "Next 7 days" },
  { value: "month", label: "This month" },
];

export const whenRange = (when: string): { from?: string; to?: string } => {
  const now = new Date();
  if (when === "today")
    return { from: startOfDay(now).toISOString(), to: endOfDay(now).toISOString() };
  if (when === "week")
    return { from: startOfDay(now).toISOString(), to: endOfDay(addDays(now, 7)).toISOString() };
  if (when === "month")
    return { from: startOfDay(now).toISOString(), to: endOfMonth(now).toISOString() };
  return {};
};

export const SORT_OPTIONS = [
  { value: "date", label: "Soonest first" },
  { value: "latest", label: "Newly posted" },
  { value: "popular", label: "Most popular" },
];

export const MODE_OPTIONS = [
  { value: "", label: "Any format" },
  { value: "physical", label: "In person" },
  { value: "online", label: "Online" },
  { value: "hybrid", label: "Hybrid" },
];

/** Client-side filter for tabs whose endpoint returns a plain array. */
export const filterEvents = (
  events: EventItem[],
  f: { q: string; category: string; mode: string; when: string },
) => {
  const q = f.q.toLowerCase();
  const { from, to } = whenRange(f.when);
  return events.filter((e) => {
    if (f.category && e.category !== f.category) return false;
    if (f.mode && e.mode !== f.mode) return false;
    if (from && new Date(e.startTime) < new Date(from)) return false;
    if (to && new Date(e.startTime) > new Date(to)) return false;
    if (
      q &&
      !`${e.title} ${e.description} ${e.location ?? ""} ${e.creatorName}`
        .toLowerCase()
        .includes(q)
    )
      return false;
    return true;
  });
};

/** Upcoming first (soonest), then finished events (most recent first). */
export const upcomingFirst = (events: EventItem[]) => {
  const open = events
    .filter((e) => e.status !== "ended")
    .sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime));
  const done = events
    .filter((e) => e.status === "ended")
    .sort((a, b) => +new Date(b.startTime) - +new Date(a.startTime));
  return [...open, ...done];
};
