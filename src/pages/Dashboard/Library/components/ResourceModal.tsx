import { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  FileText,
  Sparkles,
  Bookmark,
  Download,
  ExternalLink,
  FileWarning,
  Flag,
  Link2,
  Loader2,
  Maximize2,
  MoreHorizontal,
  Trash2,
} from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { toast } from "sonner";
import { cn } from "../../../../lib/utils";
import { handleResponse } from "../../../../utils/handleErrors";
import { getDownloadApi } from "../api/libraryApi";
import {
  useDeleteResource,
  usePreview,
  useResource,
  useToggleBookmark,
} from "../hooks/libraryHooks";
import type { PreviewResponse } from "../types/libraryTypes";
import {
  CATEGORY_META,
  formatBytes,
  timeAgo,
  downloadFromUrl,
  uploaderName,
} from "../utils/libraryUtils";
import { Skeleton } from "../../../../components/ui/skeleton";
import { card } from "../../Notes/LeafUI";
import { AiPanel } from "./AiPanel";
import {
  GhostButton,
  ModalShell,
  PersonAvatar,
  StatusBadge,
} from "./LibraryBits";
import { ReportDialog } from "./ReportDialog";

const menuItem =
  "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-neutral-700 dark:text-neutral-200 cursor-pointer select-none outline-none data-[highlighted]:bg-neutral-100 dark:data-[highlighted]:bg-white/5 data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed";

/* ── Document viewer ── */
const Viewer = ({
  preview,
  loading,
  failed,
}: {
  preview?: PreviewResponse;
  loading: boolean;
  failed: boolean;
}) => {
  const frame = "w-full h-full rounded-2xl bg-white";

  if (loading)
    return (
      <div className="h-full flex items-center justify-center text-neutral-500 gap-2">
        <Loader2 className="w-5 h-5 animate-spin" /> Loading preview…
      </div>
    );

  if (failed || !preview)
    return (
      <div className="h-full flex flex-col items-center justify-center text-center gap-2 p-6 text-neutral-500">
        <FileWarning className="w-8 h-8" />
        <p className="text-sm">Preview isn’t available for this file.</p>
      </div>
    );

  if (preview.previewMode === "image")
    return (
      <div className="h-full overflow-auto flex items-start justify-center p-2">
        <img src={preview.url} alt={preview.fileName} className="max-w-full rounded-lg" />
      </div>
    );

  const src = preview.previewMode === "office" ? preview.viewerUrl : preview.url;
  return (
    <iframe
      title={preview.fileName}
      src={src}
      allowFullScreen
      className={frame}
    />
  );
};

const iconBtn =
  "h-10 w-10 shrink-0 flex items-center justify-center rounded-full cursor-pointer text-neutral-600 dark:text-neutral-300 hover:bg-black/5 dark:hover:bg-white/10";

/* ── Page ── */
interface Props {
  resourceId: string | null;
  onClose: () => void;
}

export const ResourcePage = ({ resourceId, onClose }: Props) => {
  const { data: r, isLoading, isError } = useResource(resourceId);
  const previewQ = usePreview(resourceId);
  const bookmark = useToggleBookmark();
  const [tab, setTab] = useState<"document" | "ai">("document");
  const viewerRef = useRef<HTMLElement>(null);
  const [reporting, setReporting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const del = useDeleteResource(() => {
    setConfirmDelete(false);
    onClose();
  });

  const handleDownload = async () => {
    if (!r) return;
    setDownloading(true);
    try {
      const { downloadUrl, fileName } = await getDownloadApi(r._id);
      await downloadFromUrl(downloadUrl, fileName);
    } catch (e: unknown) {
      // API errors carry a response; errors from the file host are plain Errors.
      if (typeof e === "object" && e !== null && "response" in e) {
        handleResponse({ error: e });
      } else {
        toast.error(e instanceof Error ? e.message : "Download failed. Please try again.");
      }
    } finally {
      setDownloading(false);
    }
  };

  const handleShare = async () => {
    if (!r) return;
    const url = `${window.location.origin}/dashboard/library?resource=${r._id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Couldn't copy the link");
    }
  };

  const meta = r ? CATEGORY_META[r.category] : null;
  const isApproved = r?.status === "approved";
  const canAskAi = isApproved || r?.isOwner;
  const extraTags =
    r?.tags?.filter((t) => t.toLowerCase() !== r.subject?.toLowerCase()) ?? [];

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-2 pb-12">
      <button type="button" onClick={onClose} className="flex md:hidden items-center gap-1.5 text-sm cursor-pointer text-neutral-500 hover:text-neutral-900 dark:hover:text-white">
        <ArrowLeft className="w-4 h-4" /> Back to Library
      </button>

      {isLoading ? (
        <div className="space-y-4" aria-busy="true">
          <Skeleton className="h-44 w-full rounded-2xl" />
          <Skeleton className="h-[60vh] w-full rounded-2xl" />
        </div>
      ) : isError || !r ? (
        <div className={`${card} flex flex-col items-center gap-3 p-10 text-center`}>
          <AlertTriangle className="w-8 h-8 text-amber-500" />
          <p className="text-neutral-700 dark:text-neutral-200">This resource couldn’t be found. It may have been removed.</p>
        </div>
      ) : (
        <>
          <header className="space-y-2">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-500">
                  {r.courseCode && (
                    <span className="font-mono font-medium text-[#a2509f] dark:text-[#d16bcc]">
                      {r.courseCode}
                    </span>
                  )}
                  {[meta?.label]
                    .filter(Boolean)
                    .map((x, i) => (
                      <span key={i}>· {x}</span>
                    ))}
                  {!isApproved && <StatusBadge status={r.status} />}
                </div>
                <h1 className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-white break-words">
                  {r.title}
                </h1>
              </div>

              <DropdownMenu.Root modal={false}>
                <DropdownMenu.Trigger
                  aria-label="Resource actions"
                  className="h-9 w-9 shrink-0 flex items-center justify-center rounded-md border border-neutral-200 dark:border-white/10 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/5 data-[state=open]:border-[#a2509f] cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#a2509f]/50"
                >
                  {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <MoreHorizontal className="w-4 h-4" />}
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={6}
                    className="z-50 w-56 rounded-lg border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#0b0b0b] p-1 shadow-xl shadow-black/10 dark:shadow-black/60"
                  >
                    <DropdownMenu.Item
                      className={menuItem}
                      disabled={!r.canDownload || downloading}
                      onSelect={handleDownload}
                    >
                      <Download className="w-4 h-4" />
                      {r.canDownload ? "Download" : "Downloads disabled"}
                      <span className="ml-auto font-mono text-[11px] text-neutral-400">
                        {formatBytes(r.fileSize)}
                      </span>
                    </DropdownMenu.Item>
                    {isApproved && (
                      <>
                        <DropdownMenu.Item className={menuItem} onSelect={() => bookmark.mutate(r._id)}>
                          <Bookmark
                            className={cn("w-4 h-4", r.isBookmarked && "fill-[#a2509f] text-[#a2509f]")}
                          />
                          {r.isBookmarked ? "Remove from saved" : "Save"}
                        </DropdownMenu.Item>
                        <DropdownMenu.Item className={menuItem} onSelect={handleShare}>
                          <Link2 className="w-4 h-4" /> Copy share link
                        </DropdownMenu.Item>
                      </>
                    )}
                    {(r.isOwner || isApproved) && (
                      <>
                        <DropdownMenu.Separator className="my-1 h-px bg-neutral-200 dark:bg-white/10" />
                        <DropdownMenu.Item
                          className={cn(menuItem, "text-red-600 dark:text-red-400 data-[highlighted]:bg-red-50 dark:data-[highlighted]:bg-red-500/10")}
                          onSelect={() => (r.isOwner ? setConfirmDelete(true) : setReporting(true))}
                        >
                          {r.isOwner ? <Trash2 className="w-4 h-4" /> : <Flag className="w-4 h-4" />}
                          {r.isOwner ? "Delete" : "Report"}
                        </DropdownMenu.Item>
                      </>
                    )}
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-500">
              <PersonAvatar resource={r} size={20} />
              <span className="font-medium text-neutral-800 dark:text-neutral-100">{uploaderName(r)}</span>
              <span>· {timeAgo(r.createdAt)}</span>
            </div>

            {r.description && r.description.trim().toLowerCase() !== r.subject?.toLowerCase() && (
              <p className="text-sm leading-6 whitespace-pre-wrap text-neutral-600 dark:text-neutral-400">
                {r.description}
              </p>
            )}
            {extraTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {extraTags.map((t) => (
                  <span key={t} className="text-xs rounded px-2 py-0.5 border border-neutral-200 dark:border-white/10 text-neutral-500">
                    #{t}
                  </span>
                ))}
              </div>
            )}

            {r.status === "rejected" && r.rejectionReason && (
              <p className="text-sm rounded-md px-3 py-2 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300">
                <strong>Not approved:</strong> {r.rejectionReason}
              </p>
            )}
          </header>

          <div role="tablist" className="flex w-fit gap-1 p-1 rounded-full bg-[#f0f4f9] dark:bg-[#1e1f20]">
            {([["document", "Document", FileText], ["ai", "AI tools", Sparkles]] as const).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={cn(
                  "flex items-center gap-2 h-10 px-5 rounded-full text-sm font-medium transition cursor-pointer",
                  tab === key
                    ? "bg-white text-neutral-900 shadow-sm dark:bg-[#37393b] dark:text-white"
                    : "text-neutral-500 hover:text-neutral-900 dark:hover:text-white",
                )}
              >
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </div>

          {tab === "document" && (
            <section ref={viewerRef} className="flex flex-col gap-2 rounded-3xl bg-[#f0f4f9] dark:bg-[#1e1f20] p-2 sm:p-3 h-[80vh]">
              <div className="flex items-center gap-2 pl-3">
                <FileText className="w-4 h-4 shrink-0 text-[#4285f4]" />
                <p className="mr-auto min-w-0 truncate text-sm text-neutral-700 dark:text-neutral-200">
                  {previewQ.data?.fileName ?? r.title}
                </p>
                <button
                  type="button"
                  aria-label="Full screen"
                  className={iconBtn}
                  onClick={() =>
                    document.fullscreenElement
                      ? document.exitFullscreen()
                      : viewerRef.current?.requestFullscreen?.()
                  }
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
                {previewQ.data && (
                  <a href={previewQ.data.url} target="_blank" rel="noopener noreferrer" aria-label="Open in new tab" className={iconBtn}>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
              <div className="flex-1 min-h-0">
                <Viewer preview={previewQ.data} loading={previewQ.isLoading} failed={previewQ.isError} />
              </div>
            </section>
          )}

          {/* Stays mounted so the chat and quiz survive switching tabs */}
          <div className={tab === "ai" ? "block" : "hidden"}>
            {canAskAi ? <AiPanel key={r._id} resourceId={r._id} /> : <p className="text-sm text-neutral-500 p-4">AI tools are available once this resource is live.</p>}
          </div>
        </>
      )}

      {r && (
        <ReportDialog
          open={reporting}
          resourceId={r._id}
          resourceTitle={r.title}
          onClose={() => setReporting(false)}
        />
      )}

      {/* Delete confirmation */}
      <ModalShell
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        className="sm:max-w-sm"
        zIndex="z-[60]"
      >
        <div className="p-5 space-y-3">
          <h3 className="font-semibold text-lg text-neutral-900 dark:text-white">
            Delete this resource?
          </h3>
          <p className="text-sm text-neutral-500">
            “{r?.title}” will be permanently removed from the Library, along with its bookmarks.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <GhostButton onClick={() => setConfirmDelete(false)}>Cancel</GhostButton>
            <button
              disabled={del.isPending}
              onClick={() => r && del.mutate(r._id)}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-lg text-sm font-medium bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 cursor-pointer"
            >
              {del.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Delete
            </button>
          </div>
        </div>
      </ModalShell>
    </div>
  );
};