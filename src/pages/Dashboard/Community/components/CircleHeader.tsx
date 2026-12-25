import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Hash, LogOut, Megaphone, Plus, Ticket, Timer, Users } from "lucide-react";
import { cn } from "../../../../lib/utils";
import { useSpaceActions } from "../hooks/useSpaces";
import { leaf, styles, tint } from "../utils/communityUtils";
import type { Channel, Space } from "../types/communityTypes";
import { useConfirm } from "./ConfirmDialog";

const FocusSprint = ({ endsAt, onStart }: { endsAt: string | null; onStart: () => void }) => {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = endsAt ? Math.max(0, Math.ceil((new Date(endsAt).getTime() - now) / 1000)) : 0;
  if (!left)
    return (
      <button type="button" onClick={onStart} className="h-9 px-3 rounded-md bg-white text-[#4b0082] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer">
        <Timer className="w-4 h-4" /> Start focus sprint
      </button>
    );
  return (
    <span role="timer" className="h-9 px-3 rounded-md bg-black/30 text-sm font-semibold inline-flex items-center gap-2 tabular-nums">
      <span className="w-2 h-2 rounded-full bg-emerald-300 motion-safe:animate-pulse" />
      Studying together · {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
    </span>
  );
};

export const CircleHeader = ({ space, channel, onSelect, onMembers, onLeft }: {
  space: Space; channel: Channel; onSelect: (id: string) => void; onMembers: () => void; onLeft: () => void;
}) => {
  const { addChannel, leave, focus } = useSpaceActions(space.id);
  const [topic, setTopic] = useState<string | null>(null);
  const [ask, dialog] = useConfirm();
  const action = "h-9 px-3 rounded-md bg-white/15 hover:bg-white/25 text-sm inline-flex items-center gap-2 cursor-pointer";

  return (
    <header>
      <div style={{ background: tint(space.name) }} className={cn(leaf, "p-4 sm:p-5 text-white flex flex-wrap items-center gap-3")}>
        <div className="mr-auto min-w-0">
          <h1 className="text-xl sm:text-2xl font-semibold truncate">{space.name}</h1>
          <p className="text-sm text-white/80">{space.members.length} studying here</p>
        </div>
        <FocusSprint endsAt={space.focusEndsAt} onStart={() => focus.mutate()} />
        <button type="button" className={action} onClick={onMembers}><Users className="w-4 h-4" /> People</button>
        {space.inviteCode && (
          <button type="button" className={action} onClick={() => navigator.clipboard.writeText(space.inviteCode!).then(() => toast.success("Invite code copied"), () => toast.error(`Invite code: ${space.inviteCode}`))}>
            <Ticket className="w-4 h-4" /> Invite
          </button>
        )}
        {!space.isOwner && (
          <button type="button" className={action} onClick={() => ask({ title: `Leave ${space.name}?`, text: "You’ll need to join again to see its conversations.", action: "Leave", run: () => leave.mutate(undefined, { onSuccess: onLeft }) })}>
            <LogOut className="w-4 h-4" /> Leave
          </button>
        )}
      </div>
      <div className="flex gap-1.5 overflow-x-auto py-2">
        {space.channels.map((c) => (
          <button key={c.id} type="button" aria-pressed={c.id === channel.id} onClick={() => onSelect(c.id)}
            className={cn("shrink-0 h-8 px-3 rounded-md text-sm inline-flex items-center gap-1.5 cursor-pointer", c.id === channel.id ? "bg-[#4b0082] text-white" : "border border-neutral-200 dark:border-neutral-800 text-neutral-500")}>
            {c.adminOnly ? <Megaphone className="w-3.5 h-3.5" /> : <Hash className="w-3.5 h-3.5" />} {c.name}
          </button>
        ))}
        {space.isAdmin && (topic === null ? (
          <button type="button" aria-label="Add a topic" className={styles.icon} onClick={() => setTopic("")}><Plus className="w-4 h-4" /></button>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); if (topic.trim()) addChannel.mutate(topic, { onSuccess: () => setTopic(null) }); }}>
            <input autoFocus value={topic} onChange={(e) => setTopic(e.target.value)} onBlur={() => !topic && setTopic(null)} placeholder="New topic, then Enter" aria-label="New topic" maxLength={30} className={cn(styles.input, "h-8 w-48")} />
          </form>
        ))}
      </div>
      {dialog}
    </header>
  );
};
