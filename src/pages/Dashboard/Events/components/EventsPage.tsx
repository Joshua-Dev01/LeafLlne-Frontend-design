import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpDown,
  CalendarCheck,
  CalendarPlus,
  CalendarX2,
  Filter,
  Plus,
  Search,
  Users,
  WifiOff,
  X,
} from "lucide-react";
import { Pagination } from "../../Library/components/LibraryBits";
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
import { EventFormModal } from "./EventFormModal";
import { Menu, MenuChoices, MenuItem } from "../../projects/components/menu";

type Tab = "discover" | "going" | "hosting" | "following" | "past";
type View = "grid" | "list";
const ALL = "__all__"; // radio items need a non-empty value

export const EventsPage = () => {
  const navigate = useNavigate();

  const [tab, setTab] = useState<Tab>("discover");
  const [view, setView] = useState<View>("grid");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [mode, setMode] = useState("");
  const [when, setWhen] = useState("");
  const [sort, setSort] = useState<EventSort>("date");
  const [page, setPage] = useState(1);
  const pageSize = 12;
  const [form, setForm] = useState<{ event?: EventItem } | null>(null);

  const q = useDebounced(search.trim());
  const hasFilters = !!(q || category || mode || when);
  const interest = useToggleInterest();

  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const focusSearch = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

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

  /* ── Render pieces ── */
  const create = { label: "Create event", run: () => setForm({}) };
  const browse = { label: "Browse events", run: () => changeTab("discover") };
  const EMPTY = {
    discover: { icon: CalendarPlus, title: "No events yet", text: "Create an event to get started.", action: create },
    going: { icon: CalendarCheck, title: "You haven’t RSVP’d yet", text: "Events you’re going to show up here.", action: browse },
    hosting: { icon: CalendarPlus, title: "You’re not hosting any events", text: "Host a study session or a campus meet-up.", action: create },
    following: { icon: Users, title: "Nothing from organizers you follow", text: "Follow an organizer to see their events.", action: browse },
    past: { icon: CalendarX2, title: "No past events yet", text: "Finished events are listed here.", action: null },
  };
  const empty = active.isError
    ? { icon: WifiOff, title: "Couldn’t load events", text: "Check your connection and try again.", action: { label: "Try again", run: () => active.refetch() } }
    : hasFilters
      ? { icon: Search, title: "No events match", text: "Try a different search or clear the filters.", action: { label: "Clear filters", run: clearFilters } }
      : EMPTY[tab];

  // true while the user is still typing, or the new results haven't arrived
  const loading = active.isLoading || search.trim() !== q || active.isPlaceholderData;
  const showList = !loading && !active.isError && items.length > 0;
  const Item = view === "grid" ? EventCard : EventRow;
  const Wrap = view === "grid" ? EventGrid : EventList;

  const choices = <T extends string>(options: readonly { value: T; label: string }[]) =>
    options.map((o) => ({ value: o.value || ALL, label: o.label }));
  const pick = (v: string) => (v === ALL ? "" : v);
  const filterCount = [category, mode, when].filter(Boolean).length + (tab !== "discover" ? 1 : 0);

  return (
    <div className="max-w-6xl mx-auto space-y-6 py-2 pb-12">
      {/* ── Header ── */}
      <header className="flex flex-wrap items-center gap-6">
        <svg aria-hidden="true" viewBox="0 0 100 80" className="hidden sm:block w-24 h-20 fill-none stroke-neutral-300 dark:stroke-neutral-600">
          <path d="M5 52 50 30l45 22-45 24Z" />
          <path d="M5 52v3l45 24 45-24v-3" />
          <path d="M28 20h44v34H28Z" className="stroke-[#a2509f]" />
          <path d="M28 30h44M39 15v10M61 15v10M38 40h6M48 40h6M58 40h6" className="stroke-[#a2509f]" />
        </svg>
        <div className="mr-auto space-y-1">
          <h1 className="flex items-center gap-2 text-xl font-semibold text-neutral-900 dark:text-white">
            Events
            {showList && (
              <span className="rounded-full bg-neutral-100 dark:bg-white/10 px-2 py-0.5 font-mono text-xs text-neutral-500">
                {total}
              </span>
            )}
          </h1>
          <p className="text-sm text-neutral-500">See what’s happening on campus and host your own</p>
        </div>
        <button
          onClick={() => setForm({})}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-lg text-sm font-medium text-white bg-[#a2509f] hover:bg-[#8f438c] cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create event
        </button>
      </header>

      <div className="space-y-2">
        {/* ── Search bar with filters ── */}
        <div className="flex gap-2">
        <div className="flex-1 min-w-0 flex items-center gap-3 h-12 rounded-xl bg-neutral-100 dark:bg-[#1c1c1c] pl-4 pr-2 focus-within:ring-1 focus-within:ring-[#a2509f]">
          <Search className="w-4 h-4 shrink-0 text-neutral-500" />
          <input
            ref={searchRef}
            value={search}
            onChange={(e) => resetPage(setSearch)(e.target.value)}
            placeholder="Search events..."
            aria-label="Search events"
            className="min-w-0 flex-1 bg-transparent text-sm text-neutral-900 dark:text-white outline-none"
          />
          {search && (
            <button aria-label="Clear search" onClick={() => resetPage(setSearch)("")} className="p-1.5 text-neutral-500 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          )}
          <span aria-hidden="true" className="hidden sm:flex gap-1">
            {[navigator.userAgent.includes("Mac") ? "⌘" : "Ctrl", "F"].map((k) => (
              <kbd key={k} className="min-w-6 rounded border border-neutral-300 dark:border-white/10 px-1.5 py-0.5 text-center text-[11px] text-neutral-500">
                {k}
              </kbd>
            ))}
          </span>
        </div>

          <Menu
            label="Filter events"
            triggerClassName="!h-12 !w-12 !px-0 !justify-center !rounded-xl !border-[#d16bcc] !bg-[#a2509f] !text-white"
            trigger={<><Filter className="w-4 h-4" />{filterCount > 0 && <span className="text-xs">{filterCount}</span>}</>}
          >
            <MenuChoices
              title="Show"
              value={tab}
              onChange={(v) => changeTab(v as Tab)}
              options={[
                { value: "discover", label: "Discover" },
                { value: "going", label: "Going" },
                { value: "hosting", label: "Hosting" },
                { value: "following", label: "Following" },
                { value: "past", label: "Past" },
              ]}
            />
            <MenuChoices
              title="Category"
              value={category || ALL}
              onChange={(v) => resetPage(setCategory)(pick(v))}
              options={[{ value: ALL, label: "All" }, ...EVENT_CATEGORIES.map((c) => ({ value: c, label: c }))]}
            />
            {tab !== "past" && (
              <MenuChoices title="Date" value={when || ALL} onChange={(v) => resetPage(setWhen)(pick(v))} options={choices(WHEN_OPTIONS)} />
            )}
            <MenuChoices title="Format" value={mode || ALL} onChange={(v) => resetPage(setMode)(pick(v))} options={choices(MODE_OPTIONS)} />
            <MenuChoices
              title="Layout"
              value={view}
              onChange={(v) => setView(v as View)}
              options={[{ value: "grid", label: "Grid" }, { value: "list", label: "List" }]}
            />
            {hasFilters && (
              <MenuItem onSelect={clearFilters}>
                <X className="w-4 h-4" /> Clear filters
              </MenuItem>
            )}
          </Menu>
        {tab === "discover" && (
          <Menu
            label="Sort events"
            triggerClassName="!h-12 !w-12 !px-0 !justify-center !rounded-xl !border-[#d16bcc] !bg-[#a2509f] !text-white"
            trigger={<ArrowUpDown className="w-4 h-4" />}
          >
            <MenuChoices
              title="Sort by"
              value={sort}
              onChange={(v) => resetPage(setSort)(v as EventSort)}
              options={choices(SORT_OPTIONS)}
            />
          </Menu>
        )}
        </div>

        {/* ── Results ── */}
        <div className="relative overflow-hidden py-4 min-h-[360px]">
          {loading ? (
            <Wrap>
              {Array.from({ length: 6 }).map((_, i) =>
                view === "grid" ? <EventCardSkeleton key={i} /> : <EventRowSkeleton key={i} />,
              )}
            </Wrap>
          ) : showList ? (
            <Wrap>
              {items.map((e) => (
                <Item key={e.id} event={e} onOpen={openEvent} onToggleInterest={(id) => interest.mutate(id)} />
              ))}
            </Wrap>
          ) : (
            <div className="flex min-h-[320px] flex-col items-center justify-center text-center">
              <empty.icon aria-hidden="true" className="pointer-events-none absolute -right-8 -bottom-10 w-52 h-52 text-neutral-900/[0.04] dark:text-white/[0.04]" />
              <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-neutral-200/70 dark:bg-[#0d0d0d]">
                <empty.icon className="w-9 h-9 text-neutral-500" />
              </span>
              <h2 className="mt-6 font-semibold text-neutral-900 dark:text-white">{empty.title}</h2>
              <p className="mt-2 text-sm text-neutral-500">{empty.text}</p>
              {empty.action && (
                <button
                  onClick={empty.action.run}
                  className="relative mt-6 h-10 px-5 rounded-lg text-sm font-medium text-white bg-[#a2509f] hover:bg-[#8f438c] cursor-pointer"
                >
                  {empty.action.label}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {showList && <Pagination page={page} totalPages={pages} onChange={setPage} />}

      {/* ── Modals ── */}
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