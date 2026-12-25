import { useState } from "react";
import { X } from "lucide-react";
import { useConfirm } from "./ConfirmDialog";
import { useComments } from "../hooks/usePosts";
import type { PostComment } from "../types/communityTypes";
import { styles } from "../utils/communityUtils";
import { cn } from "../../../../lib/utils";
import { Face } from "../../Events/components/eventShared";

export const Comments = ({ postId, solvedId, onSolve }: { postId: string; solvedId: string | null; onSolve?: (id: string | null) => void }) => {
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<PostComment | null>(null);
  const { list: q, add, remove } = useComments(postId);
  const [ask, dialog] = useConfirm();
  const submit = () =>
    add.mutate({ text, parentId: replyTo?.id }, { onSuccess: () => { setText(""); setReplyTo(null); } });
  const all = q.data?.comments ?? [];
  const row = (c: PostComment, reply = false) => (
    <div key={c.id} className={cn("flex gap-2.5", reply && "ml-11")}>
      <Face name={c.author.name} src={c.author.picture} />
      <div className="min-w-0 flex-1">
        <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 px-3 py-2">
          <p className="text-sm font-semibold">
            {c.author.name}
            {c.id === solvedId && <span className="ml-2 text-xs text-emerald-600">✓ Solved it</span>}
          </p>
          <p className="text-sm whitespace-pre-line break-words">{c.text}</p>
        </div>
        <div className="flex gap-1 text-xs">
          <button type="button" className={cn(styles.quiet, "text-xs")} onClick={() => setReplyTo(c)}>Reply</button>
          {onSolve && !c.mine && (
            <button type="button" className={cn(styles.quiet, "text-xs")} onClick={() => onSolve(c.id === solvedId ? null : c.id)}>
              {c.id === solvedId ? "Unmark" : "This solved it"}
            </button>
          )}
          {c.mine && <button type="button" className={cn(styles.quiet, "text-xs")} onClick={() => ask({ title: "Delete this comment?", text: "Its replies will be removed too.", action: "Delete", run: () => remove.mutate(c.id) })}>Delete</button>}
        </div>
      </div>
    </div>
  );
  return (
    <div className="space-y-3 border-t border-neutral-200 dark:border-neutral-800 pt-3">
      {q.isLoading && <p className="text-sm text-neutral-500">Loading comments…</p>}
      {q.isError && <p className="text-sm text-red-600">Couldn’t load comments.</p>}
      {all.filter((c) => !c.parentId).map((c) => (
        <div key={c.id} className="space-y-2">
          {row(c)}
          {all.filter((r) => r.parentId === c.id).map((r) => row(r, true))}
        </div>
      ))}
      {replyTo && (
        <button type="button" className={styles.quiet} onClick={() => setReplyTo(null)}>
          Replying to {replyTo.author.name} <X className="w-3.5 h-3.5" />
        </button>
      )}
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim() && !add.isPending) submit(); }}>
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="Add a comment" aria-label="Comment" className={styles.field} />
        <button className={styles.primary} disabled={!text.trim() || add.isPending}>Send</button>
      </form>
      {dialog}
    </div>
  );
};
