import { useState } from "react";
import { Compass, Hash, Lock, Plus, Reply, Send, Settings, Trash2, X } from "lucide-react";
import { cn } from "../../../../lib/utils";
import { useEnterSpace, useMessages, useSpace, useSpaceActions, useSpaceList } from "../hooks/useSpaces";
import { SpaceModal } from "./SpaceModals";
import type { Author, Channel, Message, Space } from "../types/communityTypes";

const panel = "bg-[#0d1f3c] text-violet-50";
const label = "px-2 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-400";
const field = "min-w-0 rounded-lg bg-white/10 text-white px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-[#9d4edd]";
const item = "w-full flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-left cursor-pointer hover:bg-white/10";
const active = "bg-black/30 text-white font-medium";

const Avatar = ({ user }: { user: Author }) =>
  user.picture ? (
    <img src={user.picture} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover" />
  ) : (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#d9b8ff] text-sm font-semibold text-[#4b0082]">{user.name[0]}</span>
  );

function Chat({ space, channel }: { space: Space; channel: Channel }) {
  const { list, send, remove } = useMessages(space.id, channel.id);
  const [text, setText] = useState("");
  const [reply, setReply] = useState<Message | null>(null);
  const [doomed, setDoomed] = useState<string | null>(null);
  const locked = channel.adminOnly && !space.isAdmin;

  const submit = () => {
    if (!text.trim() || send.isPending) return;
    send.mutate({ text: text.trim(), replyTo: reply?.id }, { onSuccess: () => { setText(""); setReply(null); } });
  };

  return (
    <section className="flex min-w-0 flex-1 flex-col bg-[#0a1931] text-violet-50">
      {/* reversed column keeps the view pinned to the newest message */}
      <div className="flex flex-1 flex-col-reverse gap-4 overflow-y-auto p-4">
        {list.isLoading && <p className="text-sm text-neutral-500">Loading messages…</p>}
        {list.isError && <button type="button" onClick={() => list.refetch()} className="text-sm">Couldn’t load. Tap to retry.</button>}
        {list.data && !list.data.messages.length && <p className="text-center text-sm text-neutral-500">No messages yet. Say hello.</p>}
        {[...(list.data?.messages ?? [])].reverse().map((m) => {
          const mine = m.author.id === space.me;
          return (
            <div key={m.id} className={cn("group flex items-start gap-3", mine && "flex-row-reverse")}>
              <Avatar user={m.author} />
              <div className={cn("flex max-w-[75%] flex-col gap-1", mine && "items-end")}>
                <div className={cn("rounded-xl px-4 py-3 text-sm whitespace-pre-wrap break-words", mine ? "bg-[#a2509f] text-white" : panel)}>
                  {m.reply && (
                    <div className="mb-2 border-l-2 border-violet-400 pl-2 text-xs opacity-70">
                      <b className="block">{m.reply.name}</b>
                      <span className="line-clamp-1">{m.reply.text}</span>
                    </div>
                  )}
                  {m.text}
                </div>
                <span className="text-[11px] text-neutral-400">
                  {!mine && `${m.author.name} · `}
                  {new Date(m.createdAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
                </span>
              </div>
              <div className="flex gap-1 self-center text-neutral-400 md:opacity-0 group-hover:opacity-100 focus-within:opacity-100">
                {!locked && <button type="button" aria-label="Reply" onClick={() => setReply(m)} className="p-1 cursor-pointer"><Reply className="h-4 w-4" /></button>}
                {m.canDelete && <button type="button" aria-label="Delete" onClick={() => setDoomed(m.id)} className="p-1 cursor-pointer"><Trash2 className="h-4 w-4" /></button>}
              </div>
            </div>
          );
        })}
      </div>
      {reply && (
        <div className="flex items-center justify-between px-4 text-xs text-neutral-500">
          Replying to {reply.author.name}
          <button type="button" aria-label="Cancel reply" onClick={() => setReply(null)}><X className="h-4 w-4" /></button>
        </div>
      )}
      <div className="flex gap-2 p-3">
        <input value={text} disabled={locked} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder={locked ? "Only admins can post here" : `Message #${channel.name}`} className={cn(field, "flex-1")} />
        <button type="button" aria-label="Send" onClick={submit} disabled={locked || send.isPending} className="rounded-lg bg-[#a2509f] px-3 text-white disabled:opacity-50"><Send className="h-4 w-4" /></button>
      </div>
      {doomed && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <div className={cn(panel, "w-full max-w-xs rounded-xl p-5")}>
            <p className="font-medium">Delete this message?</p>
            <div className="mt-4 flex justify-end gap-2 text-sm">
              <button type="button" onClick={() => setDoomed(null)} className="rounded-lg px-3 py-2">Cancel</button>
              <button type="button" onClick={() => { remove.mutate(doomed); setDoomed(null); }} className="rounded-lg bg-red-600 px-3 py-2 text-white">Delete</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

const art = ["from-[#a2509f] via-purple-700 to-indigo-900", "from-pink-500 via-violet-700 to-slate-900", "from-sky-500 via-indigo-700 to-purple-950", "from-orange-400 via-rose-600 to-purple-900"];
const orb = "grid h-11 w-11 shrink-0 place-items-center rounded-full font-semibold cursor-pointer transition-all hover:rounded-2xl";

export const CommunityHome = () => {
  const spaces = useSpaceList();
  const [spaceId, setSpaceId] = useState<string | null>(null); // null = Discover
  const [channelId, setChannelId] = useState("");
  const [modal, setModal] = useState<"create" | "settings" | null>(null);
  const [newChannel, setNewChannel] = useState("");
  const space = useSpace(spaceId).data;
  const channel = space?.channels.find((c) => c.id === channelId) ?? space?.channels[0];
  const { join } = useEnterSpace();
  const { addChannel } = useSpaceActions(spaceId ?? "");
  const me = space?.members.find((m) => m.id === space.me);
  const enter = (id: string) => { setSpaceId(id); spaces.refetch(); };

  return (
    <div className="flex h-[calc(100dvh-7rem)] overflow-hidden rounded-2xl bg-[#0a1931] text-violet-50">
      <nav className="flex w-16 shrink-0 flex-col items-center gap-3 overflow-y-auto bg-[#111111] py-3">
        <button type="button" aria-label="Discover" onClick={() => setSpaceId(null)} className={cn(orb, !spaceId ? "bg-[#a2509f]" : "bg-white/10")}><Compass className="h-5 w-5" /></button>
        <div className="flex min-h-0 flex-1 flex-col items-center gap-3 overflow-y-auto p-1">
          {spaces.data?.mine.map((sp) => (
            <button key={sp.id} type="button" title={sp.name} aria-label={sp.name} onClick={() => setSpaceId(sp.id)} className={cn(orb, "overflow-hidden bg-gradient-to-br from-[#4b0082] to-[#a2509f]", sp.id === spaceId && "rounded-2xl ring-2 ring-white")}>
              {sp.picture ? <img src={sp.picture} alt="" className="h-full w-full object-cover" /> : sp.name[0]}
            </button>
          ))}
        </div>
        <button type="button" aria-label="Create space" onClick={() => setModal("create")} className={cn(orb, "bg-white/10")}><Plus className="h-5 w-5" /></button>
        <button type="button" aria-label="Space settings" disabled={!space} onClick={() => setModal("settings")} className={cn(orb, "bg-white/10 disabled:opacity-30")}><Settings className="h-5 w-5" /></button>
      </nav>

      {!spaceId ? (
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="grid min-h-40 place-items-center rounded-2xl bg-gradient-to-r from-[#0d1f3c] via-[#4b0082] to-[#a2509f] p-6 text-center text-2xl font-bold">Find your community<br />on LeafLine</div>
          <h2 className="mt-6 mb-3 text-lg font-semibold">Featured communities</h2>
          {spaces.isLoading && <p className="text-sm opacity-60">Loading…</p>}
          {spaces.data && !spaces.data.discover.length && <p className="text-sm opacity-60">No new spaces to join yet.</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            {spaces.data?.discover.map((s, i) => (
              <button key={s.id} type="button" onClick={() => join.mutate({ id: s.id }, { onSuccess: (r) => enter(r!.id) })} className={cn("flex h-44 flex-col justify-end rounded-2xl border border-white/20 bg-gradient-to-br p-4 text-left cursor-pointer transition-transform hover:-translate-y-1", art[i % art.length])}>
                {s.picture && <img src={s.picture} alt="" className="mb-2 h-12 w-12 rounded-xl object-cover" />}
                <span className="text-xl font-semibold">{s.name}</span>
                <span className="text-xs opacity-75">{s.members} {s.members === 1 ? "member" : "members"} · Join</span>
              </button>
            ))}
          </div>
        </main>
      ) : !space || !channel ? (
        <p className="grid flex-1 place-items-center text-sm opacity-60">Loading…</p>
      ) : (
        <>
          <aside className="hidden sm:block w-52 shrink-0 overflow-y-auto bg-[#0d1f3c] p-2">
            <p className="px-2 py-2 font-semibold">{space.name}</p>
            <p className={label}>Chat channels</p>
            {space.channels.map((c) => (
              <button key={c.id} type="button" onClick={() => setChannelId(c.id)} className={cn(item, c.id === channel.id && active)}>
                {c.adminOnly ? <Lock className="h-4 w-4" /> : <Hash className="h-4 w-4" />} {c.name}
              </button>
            ))}
            {space.isAdmin && (
              <input value={newChannel} onChange={(e) => setNewChannel(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && newChannel.trim()) addChannel.mutate(newChannel.trim(), { onSuccess: () => setNewChannel("") }); }} placeholder="+ New channel" className={cn(field, "mt-1 w-full")} />
            )}
          </aside>

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="m-3 mb-0 rounded-2xl bg-gradient-to-r from-[#4b0082] to-[#0d1f3c] p-4">
              <p className="truncate text-xl font-bold uppercase tracking-wide">{space.name}</p>
              <p className="text-xs opacity-70">#{channel.name} · {space.members.length} members</p>
              <select aria-label="Channel" value={channel.id} onChange={(e) => setChannelId(e.target.value)} className={cn(field, "mt-2 w-full bg-[#0d1f3c] sm:hidden")}>
                {space.channels.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </header>
            <div className="flex min-h-0 flex-1"><Chat key={channel.id} space={space} channel={channel} /></div>
          </div>

          <aside className="hidden lg:block w-56 shrink-0 overflow-y-auto bg-[#0d1f3c] p-3">
            {me && (
              <div className="flex flex-col items-center gap-2 py-3">
                <div className="rounded-full p-1 ring-2 ring-[#9d4edd] [&>*]:h-20 [&>*]:w-20"><Avatar user={me} /></div>
                <p className="font-semibold">{me.name}</p>
              </div>
            )}
            {([["Moderators", true], ["Members", false]] as const).map(([title, mods]) => (
              <div key={title}>
                <p className={label}>{title}</p>
                {space.members.filter((m) => (m.role !== "member") === mods).map((m) => (
                  <div key={m.id} className="mb-2 flex items-center gap-2 rounded-lg bg-[#4b0082]/30 p-2 text-sm"><Avatar user={m} /><span className="truncate">{m.name}</span></div>
                ))}
              </div>
            ))}
          </aside>
        </>
      )}
      {modal && (modal === "create" || space) && (
        <SpaceModal space={modal === "settings" ? space : undefined} onClose={() => setModal(null)} onDone={(id) => { setModal(null); setSpaceId(id); }} />
      )}
    </div>
  );
};
