import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  FileText,
  Info,
  Sparkles,
  Bookmark,
  Download,
  ExternalLink,
  Eye,
  FileWarning,
  Flag,
  Link2,
  Loader2,
  Trash2,
} from "lucide-react";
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
  compactNumber,
  fileTypeLabel,
  formatBytes,
  timeAgo,
  downloadFromUrl,
  uploaderName,
} from "../utils/libraryUtils";
import { Skeleton } from "../../../../components/ui/skeleton";
import { card, primaryBtn } from "../../Notes/LeafUI";
import { AiPanel } from "./AiPanel";
import {
  GhostButton,
  ModalShell,
  PersonAvatar,
  StatusBadge,
} from "./LibraryBits";
import { ReportDialog } from "./ReportDialog";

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
  const frame = "w-full h-full rounded-xl bg-white";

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
    <div className="h-full flex flex-col gap-2">
      <iframe
        title={preview.fileName}
        src={src}
        className={cn(frame, "flex-1 border border-neutral-200 dark:border-neutral-800")}
      />
      <a
        href={preview.url}
        target="_blank"
        rel="noopener noreferrer"
        className="self-end inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-[#4b0082] dark:hover:text-[#d9b8ff]"
      >
        <ExternalLink className="w-3.5 h-3.5" /> Open in new tab
      </a>
    </div>
  );
};

/* ── Page ── */
interface Props {
  resourceId: string | null;
  onClose: () => void;
}

export const ResourcePage = ({ resourceId, onClose }: Props) => {
  const { data: r, isLoading, isError } = useResource(resourceId);
  const previewQ = usePreview(resourceId);
  const bookmark = useToggleBookmark();
  const [tab, setTab] = useState<"document" | "details" | "ai">("document");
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

  return (
    <div className="max-w-5xl mx-auto space-y-4 pb-10">
      <button type="button" onClick={onClose} className="flex items-center gap-1.5 text-sm cursor-pointer text-neutral-500 hover:text-neutral-900 dark:hover:text-white">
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
          <header className={`${card} p-5 sm:p-6 space-y-4`}>
            <div className="flex flex-wrap items-center gap-2 text-xs">
                    {r.courseCode && (
                      <span className="rounded-md px-2 py-1 font-mono font-medium bg-violet-50 text-[#4b0082] dark:bg-[#9d4edd]/15 dark:text-[#d9b8ff]">
                        {r.courseCode}
                        {r.subject ? ` · ${r.subject}` : ""}
                      </span>
                    )}
                    {meta && (
                      <span className="rounded-md px-2 py-1 bg-neutral-100 dark:bg-[#1f1f1f] text-neutral-600 dark:text-neutral-300">
                        {meta.label}
                      </span>
                    )}
                    {!isApproved && <StatusBadge status={r.status} />}
                    {r.session && <span className="text-neutral-500">{r.session} session</span>}
                    {r.level && <span className="text-neutral-500">{r.level} Level</span>}
                  </div>
            <h1 className="text-2xl font-semibold leading-snug text-neutral-900 dark:text-white">{r.title}</h1>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-neutral-500">
                <span className="inline-flex items-center gap-2">
                  <PersonAvatar resource={r} size={28} />
                  <span>
                    <span className="font-medium text-neutral-800 dark:text-neutral-100">
                      {uploaderName(r)}
                    </span>{" "}
                    · {timeAgo(r.createdAt)}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Eye className="w-4 h-4" /> {compactNumber(r.viewCount)} views
                </span>
                <span className="inline-flex items-center gap-1">
                  <Bookmark className="w-4 h-4" /> {compactNumber(r.bookmarkCount)} saves
                </span>
                <span className="inline-flex items-center gap-1">
                  <Download className="w-4 h-4" /> {compactNumber(r.downloadCount)}
                </span>
                {r.pageCount ? <span>{r.pageCount} pages</span> : null}
                <span className="font-mono text-xs">
                  {fileTypeLabel(r.fileType)} · {formatBytes(r.fileSize)}
                </span>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2">
                {r.canDownload ? (
                  <button type="button" className={`${primaryBtn} inline-flex items-center gap-2`} onClick={handleDownload} disabled={downloading}>
                    {downloading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                    Download ({formatBytes(r.fileSize)})
                  </button>
                ) : (
                  <span className="inline-flex items-center h-10 px-3 rounded-lg text-xs bg-neutral-100 dark:bg-[#1f1f1f] text-neutral-500">
                    Downloads disabled by uploader
                  </span>
                )}
                {isApproved && (
                  <GhostButton onClick={() => bookmark.mutate(r._id)}>
                    <Bookmark
                      className={cn(
                        "w-4 h-4",
                        r.isBookmarked && "fill-[#4b0082] text-[#4b0082] dark:fill-[#9d4edd] dark:text-[#9d4edd]",
                      )}
                    />
                    {r.isBookmarked ? "Saved" : "Save"}
                  </GhostButton>
                )}
                {isApproved && (
                  <GhostButton onClick={handleShare}>
                    <Link2 className="w-4 h-4" /> Share
                  </GhostButton>
                )}
                <div className="ml-auto flex items-center gap-2">
                  {r.isOwner && (
                    <GhostButton
                      onClick={() => setConfirmDelete(true)}
                      className="text-red-600 dark:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" /> Delete
                    </GhostButton>
                  )}
                  {isApproved && !r.isOwner && (
                    <button
                      onClick={() => setReporting(true)}
                      className="inline-flex items-center gap-1.5 text-sm text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                    >
                      <Flag className="w-4 h-4" /> Report
                    </button>
                  )}
                </div>
              </div>

{r.status === "rejected" && r.rejectionReason && (
                <p className="text-sm rounded-lg px-3 py-2 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300">
                  <strong>Not approved:</strong> {r.rejectionReason}
                </p>
              )}
</header>

          <div role="tablist" className="flex gap-2">
            {([["document", "Document", FileText], ["details", "Details", Info], ["ai", "AI tools", Sparkles]] as const).map(([key, label, Icon]) => (
              <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm cursor-pointer ${tab === key ? "bg-[#a2509f] text-white!" : "text-neutral-500 hover:bg-neutral-100 dark:hover:bg-white/5"}`}>
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </div>

          {tab === "document" && (
            <div className={`${card} h-[75vh] p-2`}>
              <Viewer preview={previewQ.data} loading={previewQ.isLoading} failed={previewQ.isError} />
            </div>
          )}

          {tab === "details" && (
            <div className={`${card} p-5 sm:p-6 space-y-4`}>
              <p className="text-sm leading-7 whitespace-pre-wrap text-neutral-600 dark:text-neutral-300">{r.description || "No description was added."}</p>
              <div className="flex flex-wrap gap-1.5">
                {r.tags?.map((t) => (
                  <span key={t} className="text-xs rounded-full px-2.5 py-1 bg-[#a2509f]/15 text-[#d16bcc]">#{t}</span>
                ))}
              </div>
            </div>
          )}

          {/* Stays mounted so the chat and quiz survive switching tabs */}
          <div className={tab === "ai" ? `${card} p-3` : "hidden"}>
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