import { Hash, Plus } from "lucide-react";
import { cn } from "../../../../lib/utils";
import { useTrendingTags } from "../hooks/usePosts";
import { useEnterSpace } from "../hooks/useSpaces";
import { styles, tint } from "../utils/communityUtils";
import type { SpaceList } from "../types/communityTypes";

/** Right column: circles to join and trending hashtags. */
export const DiscoverPanel = ({ suggested, onOpen, onTag }: {
  suggested: SpaceList["discover"]; onOpen: (id: string) => void; onTag: (tag: string) => void;
}) => {
  const tags = useTrendingTags();
  const { join } = useEnterSpace();
  return (
    <aside className="hidden xl:block space-y-4 sticky top-4">
      <section className={cn(styles.panel, "p-4 space-y-3")}>
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Recommended</h2>
          <button type="button" className="text-xs rounded-full border border-neutral-200 dark:border-neutral-800 px-3 py-1 cursor-pointer" onClick={() => onOpen("explore")}>See all</button>
        </div>
        {!suggested.length && <p className="text-sm text-neutral-500">No new circles to suggest yet.</p>}
        {suggested.slice(0, 3).map((s) => (
          <div key={s.id} className="flex items-center gap-2.5 rounded-full bg-neutral-100 dark:bg-white/5 p-1.5">
            <span style={{ background: tint(s.name) }} className="w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-xs font-semibold text-white">{s.name.slice(0, 2).toUpperCase()}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{s.name}</p>
              <p className="text-xs text-neutral-500">{s.members} studying</p>
            </div>
            <button type="button" aria-label={`Join ${s.name}`} disabled={join.isPending} onClick={() => join.mutate({ id: s.id }, { onSuccess: (r) => onOpen(r.id) })}
              className="w-9 h-9 shrink-0 rounded-full bg-[#4b0082] dark:bg-[#7c3aed] text-white flex items-center justify-center cursor-pointer disabled:opacity-40">
              <Plus className="w-4 h-4" />
            </button>
          </div>
        ))}
      </section>
      <section className={cn(styles.panel, "p-4 space-y-1")}>
        <h2 className="font-semibold pb-1">Trending</h2>
        {!tags.data?.tags.length && <p className="text-sm text-neutral-500">Nothing trending yet.</p>}
        {tags.data?.tags.map((t) => (
          <button key={t.tag} type="button" onClick={() => onTag(t.tag)} className={cn(styles.quiet, "w-full justify-between")}>
            <span className="flex items-center gap-1 min-w-0"><Hash className="w-3.5 h-3.5" /><span className="truncate">{t.tag}</span></span>
            <span className="text-xs">{t.count}</span>
          </button>
        ))}
      </section>
    </aside>
  );
};
