import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowLeft, MessageCircleQuestion, Search, X } from "lucide-react";
import { cn } from "../../../../lib/utils";
import { useFeed, useRefreshFeed } from "../hooks/usePosts";
import { AskDrawer } from "./AskDrawer ";
import { QuestionDetail } from "./QuestionDetail";
import { QuestionRow } from "./QuestionRow";
import { primaryBtn, quietBtn } from "../utils/questionUtils";

const FILTERS = [
  { id: "latest", label: "Newest" },
  { id: "unanswered", label: "Unanswered" },
  { id: "trending", label: "Trending" },
  { id: "saved", label: "Saved" },
  { id: "mine", label: "Mine" },
];

export const CommunityPage = () => {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") ?? "latest";
  const tag = params.get("tag") ?? "";
  const postId = params.get("post");
  const [search, setSearch] = useState("");
  const [asking, setAsking] = useState(false);
  const feed = useFeed(tab === "unanswered" ? "latest" : tab, tag);
  const refresh = useRefreshFeed();

  const posts = feed.data?.pages.flatMap((p) => p.posts) ?? [];
  const needle = search.trim().toLowerCase();
  const shown = posts.filter(
    (p) => (tab !== "unanswered" || !p.commentCount) && (!needle || p.text.toLowerCase().includes(needle)),
  );
  const open = posts.find((p) => p.id === postId);
  const view = (next: Record<string, string>) => setParams({ tab, ...(tag && { tag }), ...next });
  const byTag = (t: string) => setParams({ tab: "latest", tag: t });
  const skeleton = (
    <div aria-busy="true" className="space-y-5 py-5 animate-pulse">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex gap-5">
          <div className="hidden sm:block h-12 w-24 rounded bg-neutral-100 dark:bg-white/5" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-2/3 rounded bg-neutral-200 dark:bg-white/10" />
            <div className="h-3 w-full rounded bg-neutral-100 dark:bg-white/5" />
            <div className="h-5 w-1/4 rounded bg-neutral-100 dark:bg-white/5" />
          </div>
        </div>
      ))}
    </div>
  );

  if (postId)
    return (
      <div className="space-y-4">
        <button type="button" onClick={() => view({})} className={cn(quietBtn, "inline-flex items-center gap-1.5")}>
          <ArrowLeft className="w-4 h-4" /> All questions
        </button>
        {open ? (
          <QuestionDetail key={open.id} post={open} onTag={byTag} onDeleted={() => view({})} />
        ) : feed.isLoading ? (
          skeleton
        ) : (
          <p className="text-sm text-neutral-500">This question isn’t in the current list. Go back and open it again.</p>
        )}
      </div>
    );

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Questions</h1>
          <p className="text-sm text-neutral-500">Ask your coursemates and help each other</p>
        </div>
        <button type="button" className={primaryBtn} onClick={() => setAsking(true)}>Ask question</button>
      </header>

      <label className="flex items-center gap-3 h-11 rounded-xl bg-neutral-100 dark:bg-[#1c1c1c] px-4 focus-within:ring-1 focus-within:ring-[#a2509f]">
        <Search className="w-4 h-4 text-neutral-500" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search questions..." aria-label="Search questions" className="flex-1 min-w-0 bg-transparent text-sm outline-none" />
      </label>

      <div className="flex flex-wrap items-center gap-1 border-b border-neutral-200 dark:border-white/10">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" aria-pressed={tab === f.id} onClick={() => setParams({ tab: f.id, ...(tag && { tag }) })} className={cn("-mb-px border-b-2 px-3 py-2 text-sm cursor-pointer", tab === f.id ? "border-[#a2509f] text-neutral-900 dark:text-white" : "border-transparent text-neutral-500")}>
            {f.label}
          </button>
        ))}
        {tag && (
          <button type="button" onClick={() => setParams({ tab })} className="ml-auto inline-flex items-center gap-1 text-xs text-[#a2509f] cursor-pointer">
            {tag} <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="divide-y divide-neutral-200 dark:divide-white/10">
        {feed.isLoading ? (
          skeleton
        ) : feed.isError ? (
          <button type="button" className="w-full py-10 text-sm cursor-pointer" onClick={() => feed.refetch()}>Couldn’t load questions. Tap to retry.</button>
        ) : !shown.length ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <MessageCircleQuestion className="w-9 h-9 text-neutral-400" />
            <p className="font-medium">No questions found</p>
            <button type="button" className={primaryBtn} onClick={() => setAsking(true)}>Ask question</button>
          </div>
        ) : (
          shown.map((p) => <QuestionRow key={p.id} post={p} onTag={byTag} onOpen={() => view({ post: p.id })} />)
        )}
      </div>

      {feed.hasNextPage && (
        <button type="button" className={cn(quietBtn, "w-full py-3")} disabled={feed.isFetchingNextPage} onClick={() => feed.fetchNextPage()}>
          Load more
        </button>
      )}

      <AskDrawer open={asking} onClose={() => setAsking(false)} onPosted={() => { setAsking(false); setParams({}); refresh(); }} />
    </div>
  );
};