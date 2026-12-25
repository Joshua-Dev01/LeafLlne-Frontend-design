import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useSpace, useSpaceList } from "../hooks/useSpaces";
import { CircleHeader } from "./CircleHeader";
import { SideNav } from "./SideNav";
import { DiscoverPanel } from "./DiscoverPanel";
import { ChatPanel } from "./ChatPanel";
import { CommunityPage } from "./CommunityPage";
import { ExploreSpaces } from "./ExploreSpaces";
import { MemberList } from "./MemberList";
import { styles } from "../utils/communityUtils";
import { cn } from "../../../../lib/utils";

export const CommunityHome = () => {
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const view = params.get("space");
  const spaceId = view && view !== "explore" ? view : null;
  const [showMembers, setShowMembers] = useState(false);

  const list = useSpaceList();
  const space = useSpace(spaceId);
  const s = space.data;
  const channel = s?.channels.find((c) => c.id === params.get("channel")) ?? s?.channels.find((c) => c.name === "general") ?? s?.channels[0];
  const open = (id: string) => { setParams({ space: id }); qc.invalidateQueries({ queryKey: ["spaces"] }); };
  return (
    <div className="max-w-[1250px] mx-auto pb-8 grid gap-4 items-start lg:grid-cols-[210px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)_270px] text-neutral-900 dark:text-neutral-100">
      <SideNav view={view} circles={list.data?.mine ?? []} onFeed={() => setParams({})} onOpen={open} />
      <main className="min-w-0">
      {!view ? (
        <CommunityPage circles={list.data?.mine.length ?? 0} />
      ) : view === "explore" ? (
        <ExploreSpaces list={list.data} open={open} />
      ) : !s || !channel ? (
        <p className="p-5 text-sm text-neutral-500">{space.isError ? "Couldn’t open this circle. You may no longer be a member." : "Loading circle…"}</p>
      ) : (
        <div>
          <CircleHeader
            space={s}
            channel={channel}
            onSelect={(channelId) => setParams({ space: s.id, channel: channelId })}
            onMembers={() => setShowMembers(!showMembers)}
            onLeft={() => open("explore")}
          />
          <div className={cn(styles.panel, "flex h-[60dvh] min-h-[380px] overflow-hidden")}>
            <section className={cn("flex-1 min-w-0 flex-col sm:flex", showMembers ? "hidden" : "flex")}>
              <ChatPanel key={channel.id} space={s} channel={channel} />
            </section>
            {showMembers && <MemberList space={s} />}
          </div>
        </div>
      )}
      </main>
      <DiscoverPanel suggested={list.data?.discover ?? []} onOpen={open} onTag={(tag) => setParams({ tab: "latest", tag })} />
    </div>
  );
};
