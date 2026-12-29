import { useCallback, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Bookmark,
  CloudUpload,
  FileX2,
  FolderOpen,
  Search,
  ShieldCheck,
  ArrowUpDown,
  Check,
  Shapes,
  type LucideIcon,
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../../../../components/ui/dropdown-menu";
import { menu, item } from "../../Notes/Dropdown";
import { cn } from "../../../../lib/utils";
import {
  useBookmarks,
  useDebounced,
  useModerationStats,
  useMyResources,
  useResources,
  useToggleBookmark,
} from "../hooks/libraryHooks";
import type { PaginatedResources, ResourceCategory, ResourceSort } from "../types/libraryTypes";
import { CATEGORY_META, CATEGORY_ORDER, SORT_OPTIONS } from "../utils/libraryUtils";
import {
  EmptyBlock,
  GhostButton,
  Pagination,
  PrimaryButton,
} from "./LibraryBits";
import { ModerationPanel } from "./ModerationPanel";
import { ResourceCard, ResourceCardSkeleton, ResourceGrid } from "./ResourceCard";
import { ResourcePage } from "./ResourceModal";
import { UploadResourceModal } from "./UploadResourceModal";

import { PageHeader, SearchBar, EmptyPanel, primaryBtn } from "../../Notes/LeafUI";

type View = "explore" | "saved" | "mine" | "moderation";

/* An icon button that opens a list of choices. The dot shows a choice is applied. */
const IconMenu = ({ label, icon: Icon, value, options, onChange }: { label: string; icon: LucideIcon; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void }) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <button type="button" aria-label={label} title={`${label}: ${options.find((o) => o.value === value)?.label}`} className="relative shrink-0 w-11 flex items-center justify-center rounded-xl border border-[#d16bcc] bg-[#a2509f] text-white! cursor-pointer hover:bg-[#b25aae]">
        <Icon className="w-4 h-4" />
        {value !== options[0].value && <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-white" />}
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className={`${menu} min-w-[200px]`}>
      <p className="px-3 py-1.5 text-xs text-neutral-500">{label}</p>
      {options.map((o) => (
        <DropdownMenuItem key={o.value} onSelect={() => onChange(o.value)} className={`${item} justify-between`}>
          {o.label}
          {o.value === value && <Check className="w-4 h-4 text-[#d16bcc]" />}
        </DropdownMenuItem>
      ))}
    </DropdownMenuContent>
  </DropdownMenu>
);

/* A paginated list of cards with loading / empty states. */
const ResourceList = ({
  query,
  page,
  onPage,
  onOpen,
  onBookmark,
  showStatus,
  empty,
  searching,
}: {
  query: { data?: PaginatedResources; isPlaceholderData: boolean; isLoading: boolean; isError: boolean; isFetching: boolean };
  page: number;
  onPage: (p: number) => void;
  onOpen: (id: string) => void;
  onBookmark?: (id: string) => void;
  showStatus?: boolean;
  empty: React.ReactNode;
  searching?: boolean;
}) => {
  if (query.isLoading || query.isPlaceholderData || searching)
    return (
      <ResourceGrid>
        {Array.from({ length: 8 }).map((_, i) => (
          <ResourceCardSkeleton key={i} />
        ))}
      </ResourceGrid>
    );

  if (query.isError)
    return (
      <EmptyBlock
        icon={<FileX2 className="w-5 h-5" />}
        title="Couldn’t load resources"
        text="Check your connection and try again."
      />
    );

  const items = query.data?.resources ?? [];
  if (!items.length) return <>{empty}</>;

  return (
    <>
      <div className={cn("transition-opacity", query.isFetching && "opacity-60")}>
        <ResourceGrid>
          {items.map((r) => (
            <ResourceCard
              key={r._id}
              resource={r}
              onOpen={onOpen}
              onToggleBookmark={onBookmark}
              showStatus={showStatus}
            />
          ))}
        </ResourceGrid>
      </div>
      <Pagination page={page} totalPages={query.data?.totalPages ?? 1} onChange={onPage} />
    </>
  );
};

export const LibraryPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const openId = searchParams.get("resource");

  const [view, setView] = useState<View>("explore");
  const [uploadOpen, setUploadOpen] = useState(false);

  /* Explore state */
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<ResourceCategory | "">("");
  const [sort, setSort] = useState<ResourceSort>("recent");
  const [page, setPage] = useState(1);
  const [savedPage, setSavedPage] = useState(1);
  const [minePage, setMinePage] = useState(1);

  const q = useDebounced(search.trim());

  const moderation = useModerationStats(); // succeeds only for admins
  const isAdmin = moderation.isSuccess;
  const bookmark = useToggleBookmark();

  const hasFilters = !!(q || category);

  const list = useResources({
    q,
    category,
    sort,
    page,
    limit: 12,
  });
  const saved = useBookmarks(savedPage, view === "saved");
  const mine = useMyResources(minePage, view === "mine");

const openResource = useCallback(
    (id: string) => {
      const next = new URLSearchParams(searchParams);
      next.set("resource", id);
      setSearchParams(next, { replace: false });
    },
    [searchParams, setSearchParams],
  );
  const closeResource = useCallback(() => {
    const next = new URLSearchParams(searchParams);
    next.delete("resource");
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const toggleBookmark = (id: string) => bookmark.mutate(id);

  const update = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setPage(1);
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setPage(1);
  };

const tabs: { key: View; label: string; icon: React.ReactNode }[] = [
    { key: "explore", label: "Explore", icon: <FolderOpen className="w-4 h-4" /> },
    { key: "saved", label: "Saved", icon: <Bookmark className="w-4 h-4" /> },
    { key: "mine", label: "My uploads", icon: <CloudUpload className="w-4 h-4" /> },
    ...(isAdmin
      ? [{ key: "moderation" as View, label: "Moderation", icon: <ShieldCheck className="w-4 h-4" /> }]
      : []),
  ];

  const pendingBadge = isAdmin ? (moderation.data?.pending ?? 0) + (moderation.data?.flagged ?? 0) : 0;

  if (openId) return <ResourcePage key={openId} resourceId={openId} onClose={closeResource} />;

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 pb-10">
      <PageHeader title="Library" subtitle="Study materials shared by students" action={<button type="button" onClick={() => setUploadOpen(true)} className={primaryBtn}>Add Resource</button>} />

      {/* View tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-neutral-200 dark:border-neutral-800">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setView(t.key)}
            className={cn(
              "relative inline-flex items-center gap-2 px-4 h-11 text-sm font-medium whitespace-nowrap cursor-pointer transition",
              view === t.key
                ? "text-[#4b0082] dark:text-[#d9b8ff]"
                : "text-neutral-500 hover:text-neutral-900 dark:hover:text-white",
            )}
          >
            {t.icon}
            {t.label}
            {t.key === "moderation" && pendingBadge > 0 && (
              <span className="rounded-full bg-red-500 text-white text-[10px] px-1.5 font-mono">
                {pendingBadge}
              </span>
            )}
            {view === t.key && (
              <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-[#4b0082] dark:bg-[#9d4edd]" />
            )}
          </button>
        ))}
      </div>

      {/* ───────── Explore ───────── */}
      {view === "explore" && (
        <div className="space-y-4">
          <div className="flex items-stretch gap-2">
          <div className="flex-1 min-w-0">
            <SearchBar value={search} onChange={update(setSearch)} placeholder="Search library..." />
          </div>
            <IconMenu label="Category" icon={Shapes} value={category} onChange={(v) => update(setCategory)(v as ResourceCategory | "")} options={[{ value: "", label: "All categories" }, ...CATEGORY_ORDER.map((k) => ({ value: k, label: CATEGORY_META[k].label }))]} />
            <IconMenu label="Order by" icon={ArrowUpDown} value={sort} onChange={(v) => update(setSort)(v as ResourceSort)} options={SORT_OPTIONS.map((s) => ({ value: s.value, label: s.label }))} />
          </div>

          {/* Results */}
          <section>
            <ResourceList
              searching={search.trim() !== q}
              query={list}
              page={page}
              onPage={setPage}
              onOpen={openResource}
              onBookmark={toggleBookmark}
              empty={
                <EmptyPanel
                  icon={hasFilters ? Search : FolderOpen}
                  title={hasFilters ? "No matching resources" : "The Library is empty"}
                  text={hasFilters ? "Try another word or category." : "Be the first to share notes, past questions or slides."}
                  action={hasFilters ? <GhostButton onClick={clearFilters}>Clear filters</GhostButton> : <button type="button" onClick={() => setUploadOpen(true)} className={primaryBtn}>Add Resource</button>}
                />
              }
            />
          </section>
        </div>
      )}

      {/* ───────── Saved ───────── */}
      {view === "saved" && (
        <ResourceList
          query={saved}
          page={savedPage}
          onPage={setSavedPage}
          onOpen={openResource}
          onBookmark={toggleBookmark}
          empty={
            <EmptyBlock
              icon={<Bookmark className="w-5 h-5" />}
              title="No saved resources yet"
              text="Tap the bookmark on any resource to keep it here for later."
              action={<GhostButton onClick={() => setView("explore")}>Explore the Library</GhostButton>}
            />
          }
        />
      )}

      {/* ───────── My uploads ───────── */}
      {view === "mine" && (
        <ResourceList
          query={mine}
          page={minePage}
          onPage={setMinePage}
          onOpen={openResource}
          onBookmark={toggleBookmark}
          showStatus
          empty={
            <EmptyBlock
              icon={<CloudUpload className="w-5 h-5" />}
              title="You haven’t shared anything yet"
              text="Upload notes, past questions or slides. They go live once a moderator approves them."
              action={
                <PrimaryButton onClick={() => setUploadOpen(true)}>
                  <CloudUpload className="w-4 h-4" /> Share a resource
                </PrimaryButton>
              }
            />
          }
        />
      )}

      {/* ───────── Moderation ───────── */}
      {view === "moderation" && isAdmin && <ModerationPanel onOpen={openResource} />}

      <UploadResourceModal open={uploadOpen} onClose={() => setUploadOpen(false)} />
    </div>
  );
};