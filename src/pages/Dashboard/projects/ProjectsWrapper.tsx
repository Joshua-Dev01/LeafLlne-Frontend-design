import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Filter, Folder, Plus, Search, X } from "lucide-react";
import { cn } from "../../../lib/utils";
import { Pagination } from "../Library/components/LibraryBits";
import { useDebounced } from "../Library/hooks/libraryHooks";
import { useProjectMutations, useProjectSummary, useProjects } from "./api/useProject";
import { InvitationsBanner } from "./components/OverviewWidgets";
import { ProjectFormModal } from "./components/ProjectFormModal";
import type { ListParams } from "./interface/ProjectType";
import { CATEGORIES } from "./utils/projectTheme";
import { ProjectCard } from "./components/Projectcard";
import { Menu, MenuChoices, MenuItem } from "./components/menu";

type Tab = NonNullable<ListParams["tab"]>;

const GRID = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6";
const ALL = "__all__";
const primary =
  "inline-flex items-center justify-center gap-2 h-10 px-5 rounded-lg text-sm font-medium text-white bg-[#a2509f] hover:bg-[#8f438c] cursor-pointer"; // radio items need a non-empty value, so "no filter" uses this

const STATUS_OPTIONS = [
  { value: "not-started", label: "Not started" },
  { value: "in-progress", label: "In progress" },
  { value: "completed", label: "Completed" },
];
const DEADLINE_OPTIONS = [
  { value: "overdue", label: "Overdue" },
  { value: "7d", label: "Next 7 days" },
  { value: "30d", label: "Next 30 days" },
  { value: "none", label: "No deadline" },
];
const SORT_OPTIONS = [
  { value: "recent", label: "Recent activity" },
  { value: "deadline", label: "Nearest deadline" },
  { value: "progress", label: "Most progress" },
  { value: "title", label: "Title (A–Z)" },
];

const ProjectsWrapper = () => {
  const navigate = useNavigate();
  // Tab, filters, sort and page live in the URL so Back works and views can be shared
  const [sp, setSp] = useSearchParams();
  const update = (patch: Record<string, string>) => {
    const next = new URLSearchParams(sp);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setSp(next, { replace: true });
  };

  const tab = (sp.get("tab") as Tab) || "all";
  const category = sp.get("category") ?? "";
  const status = (sp.get("status") ?? "") as ListParams["status"];
  const deadline = (sp.get("deadline") ?? "") as ListParams["deadline"];
  const sort = (sp.get("sort") ?? "recent") as NonNullable<ListParams["sort"]>;
  const page = Number(sp.get("page")) || 1;

  const setTab = (v: Tab) => update({ tab: v === "all" ? "" : v, page: "" });
  const setCategory = (v: string) => update({ category: v, page: "" });
  const setStatus = (v: ListParams["status"]) => update({ status: v ?? "", page: "" });
  const setDeadline = (v: ListParams["deadline"]) => update({ deadline: v ?? "", page: "" });
  const setSort = (v: NonNullable<ListParams["sort"]>) => update({ sort: v === "recent" ? "" : v, page: "" });
  const setPage = (p: number) => update({ page: p <= 1 ? "" : String(p) });

  const [search, setSearch] = useState(sp.get("q") ?? "");
  const [creating, setCreating] = useState(false);

  const q = useDebounced(search.trim());
  useEffect(() => {
    if ((sp.get("q") ?? "") !== q) update({ q, page: "" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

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

  const params: ListParams = { tab, q, category, status, deadline, sort, page, limit: 9 };
  const list = useProjects(params);
  const summary = useProjectSummary();
  const { restore } = useProjectMutations();

  const restoringId: string | null = restore.isPending ? ((restore.variables as string) ?? null) : null;

  const hasFilters = !!(q || category || status || deadline);
  const clearFilters = () => {
    setSearch("");
    update({ q: "", category: "", status: "", deadline: "", page: "" });
  };

  const activeFilters = [category, status, deadline].filter(Boolean).length;

  const limit = summary.data?.limit;
  const atLimit = !!limit && limit.max !== null && limit.used >= limit.max;

  const startCreate = () => {
    if (atLimit && limit)
      return void toast.error(
        `You've reached the ${limit.plan} plan limit of ${limit.max} active projects. Archive or delete a project, or upgrade your plan.`,
      );
    setCreating(true);
  };

  const counts = list.data?.counts;
  const tabs: { key: Tab; label: string; count?: number }[] = useMemo(
    () => [
      { key: "all", label: "All projects", count: counts?.all },
      { key: "mine", label: "My projects", count: counts?.mine },
      { key: "team", label: "Team projects", count: counts?.team },
      { key: "archived", label: "Archived", count: counts?.archived },
    ],
    [counts],
  );

  const projects = list.data?.projects ?? [];
  // true while the user is still typing, or the new results haven't arrived
  const searching = search.trim() !== q || list.isPlaceholderData;
  const isMac = navigator.userAgent.includes("Mac");

  const filterOptions = (all: string, list: { value: string; label: string }[]) => [
    { value: ALL, label: all },
    ...list,
  ];
  const pick = (v: string) => (v === ALL ? "" : v);
  return (
    <div className="max-w-6xl mx-auto space-y-6 py-2 pb-12">
      <header className="flex flex-wrap items-center gap-6">
        <svg aria-hidden="true" viewBox="0 0 100 80" className="hidden sm:block w-24 h-20 fill-none stroke-neutral-300 dark:stroke-neutral-600">
          <path d="M5 52 50 30l45 22-45 24Z" />
          <path d="M5 52v3l45 24 45-24v-3" />
          <path d="M28 44 50 33l22 11-22 12Z" className="stroke-[#a2509f]" />
          <path d="M28 44v12l22 12 22-12V44M50 56v12" className="stroke-[#a2509f]" />
          <path d="M18 28 48 10v12L18 40Z" />
        </svg>
        <div className="mr-auto space-y-1">
          <h1 className="text-xl font-semibold text-neutral-900 dark:text-white">Projects</h1>
          <p className="text-sm text-neutral-500">Manage all your own and team projects</p>
        </div>
        {projects.length > 0 && (
          <button onClick={startCreate} className={primary}>
            <Plus className="w-4 h-4" /> New project
          </button>
        )}
      </header>

      <InvitationsBanner />

      <div className="space-y-2">
        <div className="flex items-center gap-3 h-12 rounded-xl bg-neutral-100 dark:bg-[#1c1c1c] pl-4 pr-2 focus-within:ring-1 focus-within:ring-[#a2509f]">
          <Search className="w-4 h-4 shrink-0 text-neutral-500" />
          <input
            ref={searchRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            aria-label="Search projects"
            className="min-w-0 flex-1 bg-transparent text-sm text-neutral-900 dark:text-white outline-none"
          />
          {search && (
            <button aria-label="Clear search" onClick={() => setSearch("")} className="p-1.5 text-neutral-500 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          )}
          <Menu
            label="Filter and sort projects"
            triggerClassName="h-9 px-2.5 border-transparent"
            trigger={<><Filter className="w-4 h-4" />{activeFilters > 0 && <span className="text-xs">{activeFilters}</span>}</>}
          >
            <MenuChoices
              title="Show"
              value={tab}
              onChange={(v) => setTab(v as Tab)}
              options={tabs.map((t) => ({ value: t.key, label: t.label, hint: t.count }))}
            />
            <MenuChoices
              title="Status"
              value={status || ALL}
              onChange={(v) => setStatus(pick(v) as ListParams["status"])}
              options={filterOptions("Any status", STATUS_OPTIONS)}
            />
            <MenuChoices
              title="Deadline"
              value={deadline || ALL}
              onChange={(v) => setDeadline(pick(v) as ListParams["deadline"])}
              options={filterOptions("Any time", DEADLINE_OPTIONS)}
            />
            <MenuChoices
              title="Category"
              value={category || ALL}
              onChange={(v) => setCategory(pick(v))}
              options={filterOptions("All categories", CATEGORIES.map((c) => ({ value: c, label: c })))}
            />
            <MenuChoices title="Sort by" value={sort} onChange={(v) => setSort(v as typeof sort)} options={SORT_OPTIONS} />
            {hasFilters && (
              <MenuItem onSelect={clearFilters}>
                <X className="w-4 h-4" /> Clear filters
              </MenuItem>
            )}
          </Menu>
          <span aria-hidden="true" className="hidden sm:flex gap-1">
            {[isMac ? "⌘" : "Ctrl", "F"].map((k) => (
              <kbd key={k} className="min-w-6 rounded border border-neutral-300 dark:border-white/10 px-1.5 py-0.5 text-center text-[11px] text-neutral-500">
                {k}
              </kbd>
            ))}
          </span>
        </div>

        <div className="relative overflow-hidden rounded-xl bg-neutral-50 dark:bg-[#141414] p-5 min-h-[360px]">
          {list.isLoading || searching ? (
            <div className={GRID} aria-busy="true" aria-label="Loading projects">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="animate-pulse pt-4">
                  <div className="h-4 w-2/5 rounded-t-2xl bg-neutral-200 dark:bg-white/10" />
                  <div className="rounded-2xl rounded-tl-none bg-neutral-100 dark:bg-white/5 p-5 space-y-4">
                    <div className="h-3 w-1/3 rounded bg-neutral-200 dark:bg-white/10" />
                    <div className="h-4 w-2/3 rounded bg-neutral-200 dark:bg-white/10" />
                    <div className="h-1 rounded bg-neutral-200 dark:bg-white/10" />
                    <div className="h-6 w-1/2 rounded bg-neutral-200 dark:bg-white/10" />
                  </div>
                </div>
              ))}
            </div>
          ) : list.isError || projects.length === 0 ? (
            <div className="flex min-h-[320px] flex-col items-center justify-center text-center">
              <Folder aria-hidden="true" className="pointer-events-none absolute -right-8 -bottom-10 w-52 h-52 text-neutral-900/[0.04] dark:text-white/[0.04]" />
              <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-neutral-200/70 dark:bg-[#0d0d0d]">
                <Folder className="w-9 h-9 text-neutral-500" />
              </span>
              <h2 className="mt-6 font-semibold text-neutral-900 dark:text-white">
                {list.isError
                  ? "Couldn't load your projects"
                  : hasFilters
                    ? "No projects match"
                    : tab === "archived"
                      ? "Nothing archived"
                      : "No projects yet"}
              </h2>
              <p className="mt-2 text-sm text-neutral-500">
                {list.isError
                  ? "Check your connection and try again."
                  : hasFilters
                    ? "Try a different search or clear the filters."
                    : "Create a project to get started."}
              </p>
              <button
                onClick={list.isError ? () => list.refetch() : hasFilters ? clearFilters : startCreate}
                className={cn(primary, "relative mt-6")}
              >
                {list.isError ? "Try again" : hasFilters ? "Clear filters" : "New project"}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className={GRID}>
                {projects.map((p) => (
                  <ProjectCard
                    key={p._id}
                    project={p}
                    onRestore={(id) => restore.mutate(id)}
                    restoring={restoringId === p._id}
                  />
                ))}
              </div>
              <Pagination page={page} totalPages={list.data?.pages ?? 1} onChange={setPage} />
            </div>
          )}
        </div>
      </div>

      <ProjectFormModal
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={(p) => navigate(`/dashboard/projects/${p._id}`)}
      />
    </div>
  );
};

export default ProjectsWrapper;