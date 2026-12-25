import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { Bookmark, Link2, MessageCircle, Sprout } from "lucide-react";
import { usePostActions } from "../hooks/usePosts";
import { useConfirm } from "./ConfirmDialog";
import { Comments } from "./Comments";
import type { Post } from "../types/communityTypes";
import { kindOf, styles } from "../utils/communityUtils";
import { cn } from "../../../../lib/utils";
import { Face } from "../../Events/components/eventShared";

export const PostCard = ({ post, onTag }: { post: Post; onTag: (tag: string) => void }) => {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const [ask, dialog] = useConfirm();
  const { like, save, report, edit, remove, solve } = usePostActions(post.id);
  const share = () =>
    navigator.clipboard.writeText(post.text || post.image || "").then(() => toast.success("Post copied"), () => toast.error("Couldn’t copy"));

  const kind = kindOf(post.category);

  return (
    <article style={{ borderLeft: `4px solid ${kind.color}` }} className={cn(styles.panel, "p-4 space-y-3")}>
      {post.image && <img src={post.image} alt="Attached to this post" loading="lazy" className="w-full h-44 object-cover rounded-xl" />}
      <header className="flex items-center gap-3">
        <Face name={post.author.name} src={post.author.picture} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold truncate">{post.author.name}</p>
          <p className="text-xs text-neutral-500">
            {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })} {post.edited && " · edited"}
            <span className="ml-2 inline-flex items-center gap-1 font-semibold" style={{ color: kind.color }}>
              <kind.icon className="w-3 h-3" /> {post.solvedCommentId ? "Solved" : kind.label}
            </span>
          </p>
        </div>
        {post.mine ? (
          <div className="flex">
            <button type="button" className={styles.quiet} onClick={() => setDraft(post.text)}>Edit</button>
            <button type="button" className={cn(styles.quiet, "hover:!text-red-600")} onClick={() => ask({ title: "Delete this post?", text: "The post and all its comments will be gone for good.", action: "Delete", run: () => remove.mutate() })}>Delete</button>
          </div>
        ) : (
          <button type="button" className={styles.quiet} disabled={report.isPending} onClick={() => report.mutate()}>Report</button>
        )}
      </header>

      {draft !== null ? (
        <div className="space-y-2">
          <textarea value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={2000} rows={4} aria-label="Edit post" className={styles.field} />
          <div className="flex justify-end gap-2">
            <button type="button" className={styles.quiet} onClick={() => setDraft(null)}>Cancel</button>
            <button type="button" className={styles.primary} disabled={edit.isPending} onClick={() => edit.mutate(draft, { onSuccess: () => setDraft(null) })}>Save</button>
          </div>
        </div>
      ) : (
        <p className="whitespace-pre-line break-words text-[15px] leading-relaxed">
          {post.text.split(/(#\w{2,30}|https?:\/\/\S+)/g).map((part, i) =>
            /^#\w/.test(part) ? (
              <button key={i} type="button" className="text-[#7c3aed] cursor-pointer hover:underline" onClick={() => onTag(part.slice(1))}>{part}</button>
            ) : /^https?:/.test(part) ? (
              <a key={i} href={part} target="_blank" rel="noreferrer nofollow" className="text-[#7c3aed] underline break-all">{part}</a>
            ) : (
              part
            ),
          )}
        </p>
      )}

      <footer className="flex items-center justify-between">
        <button type="button" aria-label="Helpful" aria-pressed={post.liked} className={cn(styles.quiet, post.liked && "text-emerald-600 font-semibold")} disabled={like.isPending} onClick={() => like.mutate()}>
          <Sprout key={String(post.liked)} className={cn("w-4 h-4", post.liked && "motion-safe:animate-bounce [animation-iteration-count:2]")} /> Helpful · {post.likeCount}
        </button>
        <button type="button" aria-label="Comments" aria-expanded={open} className={styles.quiet} onClick={() => setOpen(!open)}>
          <MessageCircle className="w-4 h-4" /> {post.commentCount}
        </button>
        <button type="button" className={styles.quiet} onClick={share}><Link2 className="w-4 h-4" /> Copy</button>
        <button type="button" aria-label="Save" aria-pressed={post.saved} className={cn(styles.quiet, post.saved && "text-[#7c3aed]")} disabled={save.isPending} onClick={() => save.mutate()}>
          <Bookmark className={cn("w-4 h-4", post.saved && "fill-current")} />
        </button>
      </footer>
      {open && (
        <Comments
          postId={post.id}
          solvedId={post.solvedCommentId}
          onSolve={post.mine && post.category === "Question" ? (id) => solve.mutate(id) : undefined}
        />
      )}
      {dialog}
    </article>
  );
};
