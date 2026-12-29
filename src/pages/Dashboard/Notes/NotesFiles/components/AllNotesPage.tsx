import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { PageHeader, SearchBar, EmptyPanel, CardsSkeleton, useDebounced } from "../../LeafUI";
import { useQuery } from "@tanstack/react-query";
import {
  FileText,
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  Check,
  ChevronDown,
  LayoutGrid,
  Rows3,
} from "lucide-react";

import { getAllNotes } from "../api/notesFlies.api";
import { getSubjects } from "../../api/subject.api";
import NotesTable from "./NotesTable";
import NotesGridView from "./NotesGridView";
import DeleteNote from "./DeleteNote";
import EditNoteModal from "./Editnotemodal";
import AddNoteModal from "./Addnotemodal";
import type { Note } from "../interface/notes";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../../../components/ui/dropdown-menu";
import NotesTableSkeleton from "./Notestableskeleton";

const PAGE_SIZE = 6;

type SortOption = {
  label: string;
  sortBy: "title" | "updatedAt" | "createdAt";
  order: "asc" | "desc";
};

const SORT_OPTIONS: SortOption[] = [
  { label: "Date modified (Newest)", sortBy: "updatedAt", order: "desc" },
  { label: "Date modified (Oldest)", sortBy: "updatedAt", order: "asc" },
  { label: "Date created (Newest)", sortBy: "createdAt", order: "desc" },
  { label: "Date created (Oldest)", sortBy: "createdAt", order: "asc" },
  { label: "Name (A–Z)", sortBy: "title", order: "asc" },
  { label: "Name (Z–A)", sortBy: "title", order: "desc" },
];

export default function AllNotesPage() {
  const { subjectId } = useParams();
  const [subjectFilter, setSubjectFilter] = useState<string | undefined>(subjectId);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortOption>(SORT_OPTIONS[0]);
  const [viewMode, setViewMode] = useState<"table" | "grid">("grid");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editTarget, setEditTarget] = useState<Note | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Note | null>(null);

  const { data: subjects } = useQuery({ queryKey: ["subjects"], queryFn: getSubjects });

  const query = useDebounced(search).trim();

  const { data, isLoading, isPlaceholderData } = useQuery({
    queryKey: ["notes", "all", subjectFilter, query, page, sort.sortBy, sort.order],
    queryFn: () =>
      getAllNotes({
        subjectId: subjectFilter,
        search: query,
        page,
        limit: PAGE_SIZE,
        sortBy: sort.sortBy,
        order: sort.order,
      }),
    placeholderData: (prev) => prev,
  });

  const notes = data?.notes ?? [];
  const busy = isLoading || isPlaceholderData || query !== search.trim();
  const courseName = subjects?.find((s) => s._id === subjectFilter)?.name ?? "All courses";
  const totalPages = data?.totalPages ?? 1;
  const totalNotes = data?.total ?? 0;

  const toggleSelect = (id: string) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const toggleSelectAll = () =>
    setSelectedIds((prev) => (prev.length === notes.length ? [] : notes.map((n) => n._id)));

  const pageNumbers = useMemo(() => {
    if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (page <= 3) return [1, 2, 3, "...", totalPages];
    if (page >= totalPages - 2) return [1, "...", totalPages - 2, totalPages - 1, totalPages];
    return [1, "...", page, "...", totalPages];
  }, [page, totalPages]);

  return (
    <div className="space-y-6">
      <PageHeader title="Study Notes" subtitle={totalNotes ? `${totalNotes} ${totalNotes === 1 ? "note" : "notes"} across your courses` : "Your lecture notes, summaries and files"} action={<AddNoteModal subjectId={subjectFilter} />} />

      <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search notes..." />

      <div className="flex flex-wrap items-center justify-end gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="mr-auto flex items-center gap-2 text-sm px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#292929] text-neutral-700 dark:text-neutral-200">
              {courseName}
              <ChevronDown className="w-4 h-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="rounded-xl bg-white dark:bg-[#1d1d1d] border border-neutral-200 dark:border-white/10 min-w-[220px] max-h-72 overflow-y-auto">
            {[{ _id: undefined, name: "All courses" }, ...(subjects ?? [])].map((s) => (
              <DropdownMenuItem key={s._id ?? "all"} onClick={() => { setSubjectFilter(s._id); setPage(1); }} className="flex justify-between gap-2 px-4 py-2 text-sm cursor-pointer">
                {s.name}
                {subjectFilter === s._id && <Check className="w-4 h-4 text-[#d16bcc]" />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex items-center gap-1 p-1 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#141414]">
          <button
            onClick={() => setViewMode("grid")}
            aria-label="Grid view"
            className={`p-2 rounded-lg transition ${
              viewMode === "grid"
                ? "bg-purple-100 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400"
                : "text-neutral-400 dark:text-neutral-500 hover:text-neutral-600 dark:hover:text-neutral-300"
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode("table")}
            aria-label="Table view"
            className={`p-2 rounded-lg transition ${
              viewMode === "table"
                ? "bg-purple-100 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400"
                : "text-neutral-400 dark:text-neutral-500 hover:text-neutral-600 dark:hover:text-neutral-300"
            }`}
          >
            <Rows3 className="w-4 h-4" />
          </button>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-1.5 text-sm px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#141414] text-neutral-600 dark:text-neutral-300 hover:border-purple-300 dark:hover:border-purple-500/50 transition">
              <ArrowUpDown className="w-3.5 h-3.5" />
              Sort
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="rounded-xl bg-white dark:bg-[#1b1b1b] overflow-hidden border border-neutral-200 dark:border-purple-900/30 shadow-xl min-w-[200px]"
          >
            {SORT_OPTIONS.map((opt) => (
              <DropdownMenuItem
                key={opt.label}
                onClick={() => {
                  setSort(opt);
                  setPage(1);
                }}
                className="flex items-center justify-between gap-2 px-4 py-2 text-sm text-neutral-700 dark:text-gray-200 hover:bg-purple-50 dark:hover:bg-purple-500/10 cursor-pointer transition"
              >
                {opt.label}
                {sort.label === opt.label && <Check className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {busy ? (
        viewMode === "grid" ? <CardsSkeleton /> : <NotesTableSkeleton />
      ) : notes.length === 0 ? (
        <EmptyPanel icon={FileText} title={subjectFilter || search ? "No matching notes" : "No notes yet"} text={subjectFilter || search ? "Try another course or search term." : "Write a note or upload a file to get started."} action={<AddNoteModal subjectId={subjectFilter} />} />
      ) : viewMode === "grid" ? (
        <NotesGridView
          notes={notes}
          onEdit={(note) => setEditTarget(note)}
          onDelete={(note) => setDeleteTarget(note)}
        />
      ) : (
        <NotesTable
          notes={notes}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
          onToggleSelectAll={toggleSelectAll}
          onEdit={(note) => setEditTarget(note)}
          onDelete={(note) => setDeleteTarget(note)}
        />
      )}

      {!busy && notes.length > 0 && (
        <div className="flex items-center justify-between flex-wrap gap-3">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Showing <span className="font-semibold text-neutral-800 dark:text-white">{(page - 1) * PAGE_SIZE + 1}-{Math.min(page * PAGE_SIZE, totalNotes)}</span> of{" "}
            <span className="font-semibold text-neutral-800 dark:text-white">{totalNotes}</span> notes
          </p>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-purple-900/30 text-xs text-neutral-600 dark:text-neutral-300 disabled:opacity-40 hover:border-purple-300 dark:hover:border-purple-500/50 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Previous
            </button>

            {pageNumbers.map((n, i) =>
              n === "..." ? (
                <span key={`dots-${i}`} className="px-2 text-neutral-400 text-xs">…</span>
              ) : (
                <button
                  key={n}
                  onClick={() => setPage(n as number)}
                  className={`w-8 h-8 rounded-lg text-xs font-semibold transition ${
                    page === n
                      ? "bg-purple-600 text-white"
                      : "text-neutral-500 dark:text-neutral-400 hover:bg-purple-50 dark:hover:bg-purple-500/10"
                  }`}
                >
                  {n}
                </button>
              )
            )}

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-purple-900/30 text-xs text-neutral-600 dark:text-neutral-300 disabled:opacity-40 hover:border-purple-300 dark:hover:border-purple-500/50 transition"
            >
              Next <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <EditNoteModal note={editTarget} open={!!editTarget} onClose={() => setEditTarget(null)} />
      <DeleteNote note={deleteTarget} open={!!deleteTarget} onClose={() => setDeleteTarget(null)} />
    </div>
  );
}
