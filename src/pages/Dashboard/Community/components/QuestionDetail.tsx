import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { ArrowUp, Bookmark, Check } from "lucide-react";
import { cn } from "../../../../lib/utils";
import { Face } from "../../Events/components/eventShared";
import { useComments, usePostActions } from "../hooks/usePosts";
import type { Post, PostComment } from "../types/communityTypes";
import { useConfirm } from "./ConfirmDialog";
import { field, parts, primaryBtn, quietBtn } from "../utils/questionUtils";
import { Tags } from "./Tags";

const vote = "h-10 w-10 rounded-full border border-neutral-200 dark:border-white/10 flex items-center justify-center cursor-pointer";

export const QuestionDetail = ({ post, onTag, onDeleted }: { post: Post; onTag: (t: string) => void; onDeleted: () => void }) => {
  const { title, body, tags } = parts(post);
  const { like, save, report, edit, remove, solve } = usePostActions(post.id);
  const { list, add, remove: removeAnswer } = useComments(post.id);
  const [ask, dialog] = useConfirm();
  const [answer, setAnswer] = useState("");
  const [draft, setDraft] = useState<string | null>(null);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [reply, setReply] = useState("");

  const all = list.data?.comments ?? [];
  // the accepted answer goes first
  const answers = all
    .filter((c) => !c.parentId)
    .sort((a, b) => Number(b.id === post.solvedCommentId) - Number(a.id === post.solvedCommentId));
  const canAccept = post.mine && post.category === "Question";

  const removeBtn = (c: PostComment) =>
    c.mine && (
      <button type="button" className={quietBtn} onClick={() => ask({ title: "Delete this?", text: "Replies to it will be removed too.", action: "Delete", run: () => removeAnswer.mutate(c.id) })}>
        Delete
      </button>
    );

  return (
    <article className="space-y-8">
      <header className="space-y-2 border-b border-neutral-200 dark:border-white/10 pb-4">
        <h1 className="text-xl font-semibold leading-snug break-words">{title}</h1>
        <p className="text-xs text-neutral-500">
          {post.author.name} asked {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
          {post.edited && " · edited"}
        </p>
      </header>

      <div className="flex gap-4">
        <div className="flex flex-col items-center gap-2">
          <button type="button" aria-label="Upvote" aria-pressed={post.liked} disabled={like.isPending} onClick={() => like.mutate()} className={cn(vote, post.liked && "border-[#a2509f] bg-[#a2509f] text-white")}>
            <ArrowUp className="w-4 h-4" />
          </button>
          <span className="font-mono text-sm">{post.likeCount}</span>
          <button type="button" aria-label="Save" aria-pressed={post.saved} disabled={save.isPending} onClick={() => save.mutate()} className={cn(vote, post.saved && "text-[#a2509f]")}>
            <Bookmark className={cn("w-4 h-4", post.saved && "fill-current")} />
          </button>
        </div>

        <div className="min-w-0 flex-1 space-y-4">
          {draft !== null ? (
            <div className="space-y-2">
              <textarea value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={2000} rows={8} aria-label="Edit question" className={field} />
              <div className="flex gap-3">
                <button type="button" className={primaryBtn} disabled={edit.isPending} onClick={() => edit.mutate(draft, { onSuccess: () => setDraft(null) })}>Save</button>
                <button type="button" className={quietBtn} onClick={() => setDraft(null)}>Cancel</button>
              </div>
            </div>
          ) : (
            body && <p className="whitespace-pre-line break-words text-[15px] leading-7">{body}</p>
          )}
          {post.image && <img src={post.image} alt="Attached to this question" className="max-h-96 rounded-lg" />}
          <Tags tags={tags} onTag={onTag} />
          <div className="flex gap-4">
            {post.mine ? (
              <>
                <button type="button" className={quietBtn} onClick={() => setDraft(post.text)}>Edit</button>
                <button type="button" className={quietBtn} onClick={() => ask({ title: "Delete this question?", text: "The question and its answers will be gone for good.", action: "Delete", run: () => remove.mutate(undefined, { onSuccess: onDeleted }) })}>Delete</button>
              </>
            ) : (
              <button type="button" className={quietBtn} disabled={report.isPending} onClick={() => report.mutate()}>Report</button>
            )}
          </div>
        </div>
      </div>

      <section className="space-y-2">
        <h2 className="font-semibold">{answers.length} {answers.length === 1 ? "answer" : "answers"}</h2>
        {list.isLoading && <div className="h-24 rounded-lg bg-neutral-100 dark:bg-white/5 animate-pulse" />}
        {list.isError && <p className="text-sm text-red-600">Couldn’t load the answers.</p>}

        <div className="divide-y divide-neutral-200 dark:divide-white/10">
          {answers.map((c) => {
            const accepted = c.id === post.solvedCommentId;
            return (
              <div key={c.id} className="flex gap-4 py-5">
                <div className="w-10 shrink-0 flex justify-center">
                  {canAccept ? (
                    <button type="button" aria-label={accepted ? "Unaccept answer" : "Accept answer"} aria-pressed={accepted} onClick={() => solve.mutate(accepted ? null : c.id)} className={cn(vote, accepted ? "border-emerald-600 bg-emerald-600 text-white" : "text-neutral-400 hover:text-emerald-600")}>
                      <Check className="w-4 h-4" />
                    </button>
                  ) : (
                    accepted && <Check aria-label="Accepted answer" className="w-6 h-6 text-emerald-600" />
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-3">
                  <p className="whitespace-pre-line break-words text-[15px] leading-7">{c.text}</p>
                  <div className="flex items-center gap-3">
                    <Face name={c.author.name} src={c.author.picture} />
                    <span className="text-sm font-medium">{c.author.name}</span>
                    <button type="button" className={cn(quietBtn, "ml-auto")} onClick={() => { setReplyTo(replyTo === c.id ? null : c.id); setReply(""); }}>Comment</button>
                    {removeBtn(c)}
                  </div>
                  {all.filter((r) => r.parentId === c.id).map((r) => (
                    <p key={r.id} className="flex gap-2 border-t border-neutral-100 dark:border-white/5 pt-2 text-xs leading-5 text-neutral-600 dark:text-neutral-400">
                      <span className="min-w-0 flex-1 break-words">{r.text} <span className="text-[#a2509f]">– {r.author.name}</span></span>
                      {removeBtn(r)}
                    </p>
                  ))}
                  {replyTo === c.id && (
                    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (reply.trim() && !add.isPending) add.mutate({ text: reply, parentId: c.id }, { onSuccess: () => setReplyTo(null) }); }}>
                      <input autoFocus value={reply} onChange={(e) => setReply(e.target.value)} maxLength={1000} aria-label="Comment" placeholder="Add a comment" className={field} />
                      <button className={primaryBtn} disabled={!reply.trim() || add.isPending}>Send</button>
                    </form>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (answer.trim() && !add.isPending) add.mutate({ text: answer }, { onSuccess: () => setAnswer("") }); }}>
        <h2 className="font-semibold">Your answer</h2>
        <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} maxLength={1000} rows={5} aria-label="Your answer" className={field} />
        <button className={primaryBtn} disabled={!answer.trim() || add.isPending}>Post answer</button>
      </form>
      {dialog}
    </article>
  );
};