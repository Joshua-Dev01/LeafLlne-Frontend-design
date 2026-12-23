import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  CalendarCheck,
  CalendarPlus,
  CalendarX2,
  LayoutGrid,
  List,
  Plus,
  Search,
  Users,
  WifiOff,
  X,
} from "lucide-react";
import { cn } from "../../../../lib/utils";
import { EmptyBlock, GhostButton, PrimaryButton } from "../../Library/components/LibraryBits";
import { useDebounced } from "../../Library/hooks/libraryHooks";
import {
  useEvents,
  useFollowingEvents,
  useGoingEvents,
  useMyEvents,
  useToggleInterest,
} from "../hooks/eventHooks";
import {
  EVENT_CATEGORIES,
  type EventItem,
  type EventListParams,
  type EventSort,
} from "../types/eventTypes";
import {
  MODE_OPTIONS,
  SORT_OPTIONS,
  WHEN_OPTIONS,
  filterEvents,
  upcomingFirst,
  whenRange,
} from "../utils/eventUtils";
import {
  EventCard,
  EventCardSkeleton,
  EventGrid,
  EventList,
  EventRow,
  EventRowSkeleton,
} from "./EventCard";
import { EventsPager, TabPill } from "./EventBits";
import { EventDetailModal } from "./EventDetailModal";
import { EventFormModal } from "./EventFormModal";

type Tab = "discover" | "going" | "hosting" | "following" | "past";
type View = "grid" | "list";

const pill =
  "h-10 rounded-full px-4 text-sm bg-white dark:bg-[#111111] border border-neutral-200 dark:border-neutral-800 " +
  "text-neutral-800 dark:text-neutral-100 cursor-pointer outline-none transition-colors dark:[color-scheme:dark] " +
  "hover:border-violet-300 dark:hover:border-[#9d4edd]/60 focus-visible:ring-2 focus-visible:ring-violet-500/40";

export const EventsPage = () => {
  const navigate = useNavigate();
  const { eventId } = useParams<{ eventId?: string }>();

  const [tab, setTab] = useState<Tab>("discover");
  const [view, setView] = useState<View>("grid");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [mode, setMode] = useState("");
  const [when, setWhen] = useState("");
  const [sort, setSort] = useState<EventSort>("date");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [form, setForm] = useState<{ event?: EventItem } | null>(null);

  const q = useDebounced(search.trim());
  const hasFilters = !!(q || category || mode || when);
  const interest = useToggleInterest();

  /* ── Data ── */
  const range = useMemo(() => whenRange(when), [when]);

  const serverParams: EventListParams = {
    status: tab === "past" ? "ended" : "active",
    search: q || undefined,
    category: category || undefined,
    mode: mode || undefined,
    ...(tab === "past" ? {} : range),
    sort: tab === "past" ? "date" : sort,
    page,
    limit: pageSize,
  };

  const discover = useEvents(serverParams, tab === "discover");
  const past = useEvents(serverParams, tab === "past");
  const following = useFollowingEvents(page, pageSize, tab === "following");
  const going = useGoingEvents();
  const mine = useMyEvents();

  const goingAll = useMemo(
    () => upcomingFirst((going.data ?? []).filter((e) => e.status !== "ended")),
    [going.data],
  );
  const hostingAll = useMemo(() => upcomingFirst(mine.data ?? []), [mine.data]);

  const clientFilter = { q, category, mode, when };
  const goingList = useMemo(
    () => filterEvents(goingAll, clientFilter),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [goingAll, q, category, mode, when],
  );
  const hostingList = useMemo(
    () => filterEvents(hostingAll, clientFilter),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hostingAll, q, category, mode, when],
  );
  const followingList = useMemo(
    () => filterEvents(following.data?.events ?? [], clientFilter),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [following.data, q, category, mode, when],
  );

  const active =
    tab === "discover"
      ? discover
      : tab === "past"
        ? past
        : tab === "following"
          ? following
          : tab === "going"
            ? going
            : mine;

  let items: EventItem[] = [];
  let total = 0;
  let pages = 1;

  if (tab === "discover" || tab === "past") {
    const data = tab === "discover" ? discover.data : past.data;
    items = data?.events ?? [];
    total = data?.total ?? 0;
    pages = data?.pages ?? 1;
  } else if (tab === "following") {
    items = followingList;
    total = following.data?.total ?? 0;
    pages = following.data?.pages ?? 1;
  } else {
    const all = tab === "going" ? goingList : hostingList;
    total = all.length;
    pages = Math.max(1, Math.ceil(all.length / pageSize));
    items = all.slice((page - 1) * pageSize, page * pageSize);
  }

  /* ── Actions ── */
  const resetPage = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setPage(1);
  };
  const changeTab = (t: Tab) => {
    setTab(t);
    setPage(1);
  };
  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setMode("");
    setWhen("");
    setPage(1);
  };
  const openEvent = (id: string) => navigate(`/dashboard/events/${id}`);
  const closeEvent = () => navigate("/dashboard/events");

  /* ── Render pieces ── */
  const emptyState = () => {
    if (hasFilters)
      return (
        <EmptyBlock
          icon={<Search className="w-5 h-5" />}
          title="No events match your filters"
          text="Try a different date or category, or clear the filters to see everything."
          action={<GhostButton onClick={clearFilters}>Clear filters</GhostButton>}
        />
      );
    const create = (
      <PrimaryButton onClick={() => setForm({})}>
        <Plus className="w-4 h-4" /> Create event
      </PrimaryButton>
    );
    switch (tab) {
      case "going":
        return (
          <EmptyBlock
            icon={<CalendarCheck className="w-5 h-5" />}
            title="You haven’t RSVP’d to anything yet"
            text="Tap “I’m going” on an event and it will show up here."
            action={<GhostButton onClick={() => changeTab("discover")}>Browse events</GhostButton>}
          />
        );
      case "hosting":
        return (
          <EmptyBlock
            icon={<CalendarPlus className="w-5 h-5" />}
            title="You’re not hosting any events"
            text="Run a study session, society meeting or a campus mixer and invite everyone."
            action={create}
          />
        );
      case "following":
        return (
          <EmptyBlock
            icon={<Users className="w-5 h-5" />}
            title="Nothing from organizers you follow"
            text="Follow an organizer from any event page and their events will appear here."
            action={<GhostButton onClick={() => changeTab("discover")}>Find organizers</GhostButton>}
          />
        );
      case "past":
        return (
          <EmptyBlock
            icon={<CalendarX2 className="w-5 h-5" />}
            title="No past events yet"
            text="Events that have finished will be listed here."
          />
        );
      default:
        return (
          <EmptyBlock
            icon={<CalendarPlus className="w-5 h-5" />}
            title="No events coming up"
            text="Nothing is scheduled right now. Be the first to host something."
            action={create}
          />
        );
    }
  };

  const content = () => {
    if (active.isLoading)
      return view === "grid" ? (
        <EventGrid>
          {Array.from({ length: Math.min(pageSize, 8) }).map((_, i) => (
            <EventCardSkeleton key={i} />
          ))}
        </EventGrid>
      ) : (
        <EventList>
          {Array.from({ length: 5 }).map((_, i) => (
            <EventRowSkeleton key={i} />
          ))}
        </EventList>
      );

    if (active.isError)
      return (
        <EmptyBlock
          icon={<WifiOff className="w-5 h-5" />}
          title="Couldn’t load events"
          text="Check your connection and try again."
          action={<GhostButton onClick={() => active.refetch()}>Try again</GhostButton>}
        />
      );

    if (!items.length) return emptyState();

    const Item = view === "grid" ? EventCard : EventRow;
    const Wrap = view === "grid" ? EventGrid : EventList;
    return (
      <div className={cn("transition-opacity", active.isFetching && "opacity-60")}>
        <Wrap>
          {items.map((e) => (
            <Item
              key={e.id}
              event={e}
              onOpen={openEvent}
              onToggleInterest={(id) => interest.mutate(id)}
            />
          ))}
        </Wrap>
      </div>
    );
  };

  const showPager = !active.isLoading && !active.isError && items.length > 0;

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 pb-10 px-1">
      {/* ── Header ── */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-neutral-900 dark:text-white">
            Events
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 max-w-xl">
            See what’s happening on campus, RSVP in a tap, and host your own.
          </p>
        </div>
        <PrimaryButton onClick={() => setForm({})}>
          <Plus className="w-4 h-4" /> Create event
        </PrimaryButton>
      </div>

      {/* ── Tabs ── */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" role="group" aria-label="Event lists">
        <TabPill active={tab === "discover"} onClick={() => changeTab("discover")}>
          Discover
        </TabPill>
        <TabPill
          active={tab === "going"}
          onClick={() => changeTab("going")}
          count={going.data ? goingAll.length : undefined}
        >
          Going
        </TabPill>
        <TabPill
          active={tab === "hosting"}
          onClick={() => changeTab("hosting")}
          count={mine.data ? hostingAll.length : undefined}
        >
          Hosting
        </TabPill>
        <TabPill active={tab === "following"} onClick={() => changeTab("following")}>
          Following
        </TabPill>
        <TabPill active={tab === "past"} onClick={() => changeTab("past")}>
          Past
        </TabPill>
      </div>

      {/* ── Toolbar ── */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative w-full sm:w-72">
          <input
            value={search}
            onChange={(e) => resetPage(setSearch)(e.target.value)}
            placeholder="Search events, places or hosts"
            aria-label="Search events"
            className={cn(pill, "w-full pr-10 placeholder:text-neutral-400 cursor-text")}
          />
          {search ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => resetPage(setSearch)("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
          )}
        </div>

        <select
          value={category}
          onChange={(e) => resetPage(setCategory)(e.target.value)}
          className={pill}
          aria-label="Category"
        >
          <option value="">All categories</option>
          {EVENT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        {tab !== "past" && (
          <select
            value={when}
            onChange={(e) => resetPage(setWhen)(e.target.value)}
            className={pill}
            aria-label="Date"
          >
            {WHEN_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        )}

        <select
          value={mode}
          onChange={(e) => resetPage(setMode)(e.target.value)}
          className={pill}
          aria-label="Format"
        >
          {MODE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        {tab === "discover" && (
          <select
            value={sort}
            onChange={(e) => resetPage(setSort)(e.target.value as EventSort)}
            className={pill}
            aria-label="Sort by"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        )}

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-medium text-[#4b0082] dark:text-[#d9b8ff] hover:underline cursor-pointer px-1"
          >
            Clear filters
          </button>
        )}

        <div
          className="ml-auto inline-flex p-1 rounded-full bg-white dark:bg-[#111111] border border-neutral-200 dark:border-neutral-800"
          role="group"
          aria-label="Layout"
        >
          {(
            [
              ["grid", LayoutGrid, "Grid view"],
              ["list", List, "List view"],
            ] as const
          ).map(([v, Icon, label]) => (
            <button
              key={v}
              type="button"
              aria-label={label}
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors",
                view === v
                  ? "bg-[#4b0082] text-white dark:bg-[#9d4edd]"
                  : "text-neutral-500 hover:text-neutral-900 dark:hover:text-white",
              )}
            >
              <Icon className="w-4 h-4" />
            </button>
          ))}
        </div>
      </div>

      {/* ── List ── */}
      {content()}

      {showPager && (
        <EventsPager
          page={page}
          pages={pages}
          total={total}
          pageSize={pageSize}
          onPage={setPage}
          onPageSize={(n) => {
            setPageSize(n);
            setPage(1);
          }}
        />
      )}

      {/* ── Modals ── */}
      <EventDetailModal
        eventId={eventId}
        onClose={closeEvent}
        onEdit={(event) => setForm({ event })}
      />
      <EventFormModal
        open={!!form}
        event={form?.event}
        onClose={() => setForm(null)}
        onSaved={(event) => {
          setForm(null);
          openEvent(event.id);
        }}
      />
    </div>
  );
};
