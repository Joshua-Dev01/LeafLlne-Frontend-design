import { useState } from "react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { Heart, MessageCircle, Trash2 } from "lucide-react";
import { apiDelete, apiGet, apiPost } from "../../../../services/apiCall";
import { getUserProfile } from "../../../../features/auth/profile/api/profileApi";
import { PrimaryButton, fieldClass } from "../../Library/components/LibraryBits";
import { cn } from "../../../../lib/utils";
import { Face, card, fail } from "./eventShared";

type Comment = {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string | null;
  text: string;
  likes: string[];
  replyCount?: number;
  createdAt: string;
};

const Composer = ({ eventId, parentId, onDone }: { eventId: string; parentId?: string; onDone: () => void }) => {
  const [text, setText] = useState("");
  const send = useMutation({
    mutationFn: () => apiPost(`/events/${eventId}/comments`, { text: text.trim(), ...(parentId && { parentId }) }),
    onSuccess: () => {
      setText("");
      onDone();
    },
    onError: fail,
  });
  return (
    <div className="flex gap-2 items-end">
      <textarea
        value={text}
        maxLength={1000}
        rows={parentId ? 1 : 2}
        onChange={(e) => setText(e.target.value)}
        placeholder={parentId ? "Write a reply" : "Ask a question or say something"}
        aria-label={parentId ? "Reply" : "Comment"}
        className={cn(fieldClass, "h-auto py-2 resize-none")}
      />
      <PrimaryButton className="rounded-md" disabled={!text.trim() || send.isPending} onClick={() => send.mutate()}>
        {parentId ? "Reply" : "Post"}
      </PrimaryButton>
    </div>
  );
};

const Item = ({ eventId, c, me, reply }: { eventId: string; c: Comment; me?: string; reply?: boolean }) => {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const base = `/events/${eventId}/comments/${c.id}`;
  const refresh = () => qc.invalidateQueries({ queryKey: ["event-comments", eventId] });
  const like = useMutation({ mutationFn: () => apiPost(`${base}/like`, {}), onSuccess: refresh, onError: fail });
  const remove = useMutation({ mutationFn: () => apiDelete(base), onSuccess: refresh, onError: fail });
  const replies = useQuery({
    queryKey: ["event-comments", eventId, c.id],
    queryFn: () => apiGet<{ replies: Comment[] }>(`${base}/replies?limit=50`),
    enabled: open && !reply,
  });
  const liked = !!me && c.likes.includes(me);
  const action = "inline-flex items-center gap-1 cursor-pointer hover:text-[#4b0082] dark:hover:text-[#d9b8ff]";

  return (
    <li className="flex gap-3">
      <Face name={c.userName} src={c.userAvatar} />
      <div className="min-w-0 flex-1 space-y-1.5">
        <p className="text-sm font-medium text-neutral-900 dark:text-white">
          {c.userName}
          <span className="ml-2 text-xs font-normal text-neutral-500">
            {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
          </span>
        </p>
        <p className="text-sm text-neutral-700 dark:text-neutral-300 whitespace-pre-line break-words">{c.text}</p>
        <div className="flex gap-4 text-xs text-neutral-500">
          <button type="button" aria-pressed={liked} className={action} disabled={like.isPending} onClick={() => like.mutate()}>
            <Heart className={cn("w-3.5 h-3.5", liked && "fill-current text-pink-600")} /> {c.likes.length || "Like"}
          </button>
          {!reply && (
            <button type="button" aria-expanded={open} className={action} onClick={() => setOpen(!open)}>
              <MessageCircle className="w-3.5 h-3.5" />
              {c.replyCount ? `${c.replyCount} ${c.replyCount === 1 ? "reply" : "replies"}` : "Reply"}
            </button>
          )}
          {me === c.userId && (
            <button type="button" className={action} disabled={remove.isPending} onClick={() => remove.mutate()}>
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>
          )}
        </div>
        {open && !reply && (
          <div className="space-y-3 border-l-2 border-violet-200 dark:border-[#9d4edd]/40 pl-3 pt-1">
            <ul className="space-y-3">
              {replies.data?.replies.map((r) => <Item key={r.id} eventId={eventId} c={r} me={me} reply />)}
            </ul>
            <Composer eventId={eventId} parentId={c.id} onDone={refresh} />
          </div>
        )}
      </div>
    </li>
  );
};

export const EventDiscussion = ({ eventId }: { eventId: string }) => {
  const qc = useQueryClient();
  const profile = useQuery({ queryKey: ["my-profile-id"], queryFn: getUserProfile });
  const user = profile.data?.user as { _id?: string; id?: string } | undefined;
  const list = useInfiniteQuery({
    queryKey: ["event-comments", eventId],
    queryFn: ({ pageParam }) =>
      apiGet<{ comments: Comment[]; page: number; pages: number }>(`/events/${eventId}/comments?page=${pageParam}`),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page < last.pages ? last.page + 1 : undefined),
  });
  const comments = list.data?.pages.flatMap((p) => p.comments) ?? [];

  return (
    <div className="space-y-4">
      <Composer eventId={eventId} onDone={() => qc.invalidateQueries({ queryKey: ["event-comments", eventId] })} />
      {list.isLoading ? (
        <p className="text-sm text-neutral-500">Loading comments…</p>
      ) : list.isError ? (
        <p className="text-sm text-red-600">Couldn’t load comments. Refresh to try again.</p>
      ) : !comments.length ? (
        <p className={cn(card, "border-dashed p-6 text-center text-sm text-neutral-500")}>No comments yet. Start the conversation.</p>
      ) : (
        <ul className="space-y-5">
          {comments.map((c) => <Item key={c.id} eventId={eventId} c={c} me={user?._id ?? user?.id} />)}
        </ul>
      )}
      {list.hasNextPage && (
        <button type="button" className="text-sm font-medium text-[#4b0082] dark:text-[#d9b8ff] cursor-pointer" onClick={() => list.fetchNextPage()}>
          Show older comments
        </button>
      )}
    </div>
  );
};