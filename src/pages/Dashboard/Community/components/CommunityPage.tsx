import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { LayoutGrid, List, X } from "lucide-react";
import { cn } from "../../../../lib/utils";
import { EventSelect } from "../../Events/components/EventSelect";
import { useFeed, useRefreshFeed } from "../hooks/usePosts";
import { TABS, styles } from "../utils/communityUtils";
import { Composer } from "./Composer";
import { PostCard } from "./PostCard";
import { ProfileCard } from "./ProfileCard";

export const CommunityPage = ({ circles }: { circles: number }) => {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") ?? "latest";
  const tag = params.get("tag") ?? "";
  const [grid, setGrid] = useState(true);
  const feed = useFeed(tab, tag);
  const refresh = useRefreshFeed();
  const posts = feed.data?.pages.flatMap((p) => p.posts) ?? [];

  return (
    <div className="space-y-4">
      <ProfileCard circles={circles} />
      <Composer onPosted={() => { setParams({}); refresh(); }} />

      <section className={cn(styles.panel, "p-3 space-y-3")}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <EventSelect label="Show" value={tab} onChange={(value) => setParams({ tab: value })} options={TABS.map((t) => ({ value: t.id, label: t.label, icon: t.icon }))} className="bg-transparent dark:bg-transparent" />
          <div className="flex gap-1 rounded-full border border-neutral-200 dark:border-neutral-800 p-1" role="group" aria-label="Layout">
            {[true, false].map((isGrid) => (
              <button key={String(isGrid)} type="button" aria-label={isGrid ? "Grid view" : "List view"} aria-pressed={grid === isGrid} onClick={() => setGrid(isGrid)}
                className={cn("w-8 h-8 rounded-full flex items-center justify-center cursor-pointer", grid === isGrid ? "bg-[#4b0082] text-white" : "text-neutral-500")}>
                {isGrid ? <LayoutGrid className="w-4 h-4" /> : <List className="w-4 h-4" />}
              </button>
            ))}
          </div>
        </div>
        {tag && (
          <button type="button" className={styles.quiet} onClick={() => setParams({ tab })}>
            #{tag} <X className="w-4 h-4" />
          </button>
        )}
        {feed.isLoading && <div className="h-40 rounded-2xl bg-neutral-100 dark:bg-white/5 motion-safe:animate-pulse" />}
        {feed.isError && <button type="button" className="w-full p-6 text-sm cursor-pointer" onClick={() => feed.refetch()}>Couldn’t load the feed. Tap to retry.</button>}
        {feed.isSuccess && !posts.length && <p className="p-8 text-center text-sm text-neutral-500">No posts here yet.</p>}
        <div className={cn("grid gap-3 items-start", grid && "md:grid-cols-2")}>
          {posts.map((p) => <PostCard key={p.id} post={p} onTag={(t) => setParams({ tab: "latest", tag: t.toLowerCase() })} />)}
        </div>
        {feed.hasNextPage && <button type="button" className={cn(styles.primary, "w-full")} disabled={feed.isFetchingNextPage} onClick={() => feed.fetchNextPage()}>Show more</button>}
      </section>
    </div>
  );
};
