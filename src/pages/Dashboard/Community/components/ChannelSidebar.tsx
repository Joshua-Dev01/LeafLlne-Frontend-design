import { useState } from "react";
import { toast } from "sonner";
import { Hash, Megaphone, Plus } from "lucide-react";
import { useSpaceActions } from "../hooks/useSpaces";
import type { Channel, Space } from "../types/communityTypes";
import { styles } from "../utils/communityUtils";
import { cn } from "../../../../lib/utils";

export const ChannelSidebar = ({ space: s, channel, menu, onSelect, onLeft }: {
  space: Space; channel: Channel; menu: boolean; onSelect: (channelId: string) => void; onLeft: () => void;
}) => {
  const [newChannel, setNewChannel] = useState("");
  const { addChannel, leave } = useSpaceActions(s.id);

  return (
          <aside className={cn("w-52 shrink-0 flex-col bg-neutral-50 dark:bg-[#171717] md:flex", menu ? "flex" : "hidden")}>
            <p className="h-12 shrink-0 flex items-center px-3 font-semibold border-b border-neutral-200 dark:border-neutral-800"><span className="truncate">{s.name}</span></p>
            <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
              <p className={styles.heading}>Text channels</p>
              {s.channels.map((c) => (
                <button key={c.id} type="button" aria-pressed={c.id === channel.id} onClick={() => { onSelect(c.id); }}
                  className={cn("w-full flex items-center gap-2 rounded-md px-2 py-1.5 text-sm cursor-pointer", c.id === channel.id ? "bg-violet-100 dark:bg-[#7c3aed]/25 font-semibold" : "text-neutral-500 hover:bg-neutral-200 dark:hover:bg-white/5")}>
                  {c.adminOnly ? <Megaphone className="w-4 h-4" /> : <Hash className="w-4 h-4" />} <span className="truncate">{c.name}</span>
                </button>
              ))}
              {s.isAdmin && (
                <form className="flex gap-1 pt-2" onSubmit={(e) => { e.preventDefault(); if (newChannel.trim()) addChannel.mutate(newChannel, { onSuccess: () => setNewChannel("") }); }}>
                  <input className={styles.input} value={newChannel} onChange={(e) => setNewChannel(e.target.value)} placeholder="New channel" aria-label="New channel name" maxLength={30} />
                  <button className={styles.icon} aria-label="Add channel"><Plus className="w-4 h-4" /></button>
                </form>
              )}
            </div>
            <div className="p-2 space-y-1 text-sm">
              {s.inviteCode && (
                <button type="button" className={cn(styles.primary, "w-full")} onClick={() => navigator.clipboard.writeText(s.inviteCode!).then(() => toast.success("Invite code copied"), () => toast.error(`Invite code: ${s.inviteCode}`))}>Copy invite code</button>
              )}
              {!s.isOwner && <button type="button" className="w-full py-1.5 text-red-600 cursor-pointer" onClick={() => leave.mutate(undefined, { onSuccess: onLeft })}>Leave server</button>}
            </div>
          </aside>
  );
};
