import { useEffect, useRef, useState } from "react";
import { Reply, Send, Trash2, X } from "lucide-react";
import { useConfirm } from "./ConfirmDialog";
import { useMessages } from "../hooks/useSpaces";
import type { Channel, Message, Space } from "../types/communityTypes";
import { styles } from "../utils/communityUtils";
import { Face } from "../../Events/components/eventShared";

export const ChatPanel = ({ space, channel }: { space: Space; channel: Channel }) => {
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const { list: q, send, remove } = useMessages(space.id, channel.id);
  const messages = q.data?.messages ?? [];
  const last = messages[messages.length - 1]?.id;
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [last]);
  const [ask, dialog] = useConfirm();
  const submit = () =>
    send.mutate({ text, replyTo: replyTo?.id }, { onSuccess: () => { setText(""); setReplyTo(null); } });
  const locked = channel.adminOnly && !space.isAdmin;

  return (
    <>
      <ol className="flex-1 min-h-0 overflow-y-auto px-2 py-3">
        {q.isError && <li className="p-3 text-sm text-red-600">Couldn’t load messages.</li>}
        {q.isSuccess && !messages.length && <li className="p-3 text-sm text-neutral-500">This is the start of #{channel.name}.</li>}
        {messages.map((m) => (
          <li key={m.id} className="group flex gap-3 rounded-md px-2 py-1.5 hover:bg-neutral-100 dark:hover:bg-white/5">
            <Face name={m.author.name} src={m.author.picture} />
            <div className="min-w-0 flex-1">
              {m.reply && <p className="truncate text-xs text-neutral-500">↪ {m.reply.name}: {m.reply.text}</p>}
              <p className="text-sm font-semibold">
                {m.author.name}
                <time className="ml-2 text-xs font-normal text-neutral-500">{new Date(m.createdAt).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}</time>
              </p>
              <p className="text-sm whitespace-pre-wrap break-words">{m.text}</p>
            </div>
            <div className="flex self-start md:opacity-0 group-hover:opacity-100 focus-within:opacity-100">
              <button type="button" aria-label="Reply" className={styles.icon} onClick={() => setReplyTo(m)}><Reply className="w-4 h-4" /></button>
              {m.canDelete && <button type="button" aria-label="Delete message" className={styles.icon} onClick={() => ask({ title: "Delete this message?", text: "Everyone in the circle will lose it.", action: "Delete", run: () => remove.mutate(m.id) })}><Trash2 className="w-4 h-4" /></button>}
            </div>
          </li>
        ))}
        <div ref={end} />
      </ol>
      <form className="p-3 pt-0 space-y-1" onSubmit={(e) => { e.preventDefault(); if (text.trim() && !send.isPending) submit(); }}>
        {replyTo && (
          <button type="button" className="flex items-center gap-1 text-xs text-neutral-500 cursor-pointer" onClick={() => setReplyTo(null)}>
            Replying to {replyTo.author.name} <X className="w-3 h-3" />
          </button>
        )}
        <div className="flex gap-2">
          <input className={styles.input} value={text} onChange={(e) => setText(e.target.value)} disabled={locked} maxLength={2000}
            placeholder={locked ? "Only admins can post here" : `Message #${channel.name}`} aria-label="Message" />
          <button className={styles.primary} aria-label="Send" disabled={locked || !text.trim() || send.isPending}><Send className="w-4 h-4" /></button>
        </div>
      </form>
      {dialog}
    </>
  );
};
