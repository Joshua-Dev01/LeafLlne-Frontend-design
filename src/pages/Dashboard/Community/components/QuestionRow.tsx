import { formatDistanceToNow } from "date-fns";
import { Check } from "lucide-react";
import { cn } from "../../../../lib/utils";
import type { Post } from "../types/communityTypes";
import { parts } from "../utils/questionUtils";
import { Tags } from "./Tags";

export const QuestionRow = ({ post, onOpen, onTag }: { post: Post; onOpen: () => void; onTag: (t: string) => void }) => {
  const { title, body, tags } = parts(post);
  return (
    <article className="flex flex-col sm:flex-row gap-3 sm:gap-5 py-5">
      <div className="flex sm:w-24 shrink-0 sm:flex-col sm:items-end gap-2 text-xs text-neutral-500">
        <span className="py-1">{post.likeCount} votes</span>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-md border px-2 py-1",
            post.solvedCommentId
              ? "border-emerald-600 bg-emerald-600 text-white"
              : post.commentCount
                ? "border-emerald-600 text-emerald-600"
                : "border-transparent",
          )}
        >
          {post.solvedCommentId && <Check className="w-3 h-3" />}
          {post.commentCount} answers
        </span>
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <button type="button" onClick={onOpen} className="block text-left font-medium text-[15px] leading-snug break-words text-neutral-900 dark:text-white hover:text-[#a2509f] cursor-pointer">
          {title}
        </button>
        {body && <p className="line-clamp-2 text-sm text-neutral-500 break-words">{body}</p>}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Tags tags={tags} onTag={onTag} />
          <p className="ml-auto text-xs text-neutral-500">
            <span className="font-medium text-neutral-700 dark:text-neutral-200">{post.author.name}</span>{" "}
            asked {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
          </p>
        </div>
      </div>
    </article>
  );
};