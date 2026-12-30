import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import {
  Bookmark,
  CalendarDays,
  Check,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  MapPin,
  Pencil,
  Pin,
  Send,
  Share2,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "../../../../lib/utils";
import {
  EmptyBlock,
  GhostButton,
  PrimaryButton,
  fieldClass,
} from "../../Library/components/LibraryBits";
import { calendarFileUrl } from "../apis/eventsApi";
import {
  useCancelEvent,
  useDeleteEvent,
  useDeleteUpdate,
  useEvent,
  useEventShare,
  useEventUpdates,
  useOrganizer,
  usePostUpdate,
  useReinstateEvent,
  useToggleFollow,
  useToggleGoing,
  useToggleInterest,
} from "../hooks/eventHooks";
import type { EventItem } from "../types/eventTypes";
import { MODE_META, initialsOf, placeLabel, scheduleLabel } from "../utils/eventUtils";
import { CapacityMeter, CategoryChip, EventCover, InfoRow, StatusChip } from "./EventBits";
import { EventFormModal } from "./EventFormModal";
import { EventDiscussion } from "./EventDiscussion";
import { Attendees, CoHosts } from "./EventPeople";
import { Materials, Ratings } from "./EventExtras";
import { CheckInCard, PhotoRecap } from "./EventAttendance";

/* ── Updates from the hosts ── */
const UpdatesSection = ({ event }: { event: EventItem }) => {
  const updates = useEventUpdates(event.id);
  const post = usePostUpdate(event.id);
  const remove = useDeleteUpdate(event.id);
  const [text, setText] = useState("");
  const [pinned, setPinned] = useState(false);
  const [notify, setNotify] = useState(true);

  const list = updates.data?.updates ?? [];
  const canPost = event.viewer.isHost && event.status !== "ended";

  const submit = () => {
    if (!text.trim()) return;
    post.mutate(
      { text: text.trim(), pinned, notify },
      {
        onSuccess: () => {
          setText("");
          setPinned(false);
        },
      },
    );
  };

  return (
    <section aria-labelledby="updates-title" className="space-y-3">
      <h3 id="updates-title" className="text-base font-semibold text-neutral-900 dark:text-white">
        Updates from the host
      </h3>

      {canPost && (
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-3 space-y-3">
          <textarea
            value={text}
            maxLength={1000}
            onChange={(e) => setText(e.target.value)}
            placeholder="Share a change of room, what to bring, or a reminder"
            aria-label="Write an update"
            className={cn(fieldClass, "h-20 py-2 resize-none")}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-neutral-600 dark:text-neutral-300">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notify}
                  onChange={(e) => setNotify(e.target.checked)}
                  className="accent-[#4b0082]"
                />
                Notify attendees
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                  className="accent-[#4b0082]"
                />
                Pin to top
              </label>
            </div>
            <PrimaryButton className="h-9" onClick={submit} disabled={post.isPending || !text.trim()}>
              {post.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Post update
            </PrimaryButton>
          </div>
        </div>
      )}

      {updates.isLoading ? (
        <div className="h-16 rounded-xl bg-neutral-100 dark:bg-white/5 motion-safe:animate-pulse" />
      ) : list.length === 0 ? (
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          No updates yet. If the host shares anything, you’ll see it here.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {list.map((u) => (
            <li
              key={u.id}
              className={cn(
                "rounded-xl p-3 border text-sm",
                u.pinned
                  ? "border-violet-200 bg-violet-50/70 dark:border-[#9d4edd]/40 dark:bg-[#9d4edd]/10"
                  : "border-neutral-200 dark:border-neutral-800",
              )}
            >
              <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                <span className="inline-flex items-center gap-1.5">
                  {u.pinned && <Pin className="w-3 h-3 text-[#4b0082] dark:text-[#d9b8ff]" />}
                  <span className="font-medium text-neutral-800 dark:text-neutral-200">
                    {u.authorName}
                  </span>
                  {formatDistanceToNow(new Date(u.createdAt), { addSuffix: true })}
                </span>
                {event.viewer.isHost && (
                  <button
                    type="button"
                    aria-label="Delete update"
                    disabled={remove.isPending}
                    onClick={() => remove.mutate(u.id)}
                    className="w-6 h-6 rounded flex items-center justify-center hover:bg-neutral-200/70 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <p className="mt-1.5 text-neutral-800 dark:text-neutral-100 whitespace-pre-line break-words">
                {u.text}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

/* ── Share + calendar ── */
const ShareAndCalendar = ({ event }: { event: EventItem }) => {
  const share = useEventShare(event.id, true);
  const link = `${window.location.origin}/dashboard/events/${event.id}`;
  const text = `Check out "${event.title}" on LeafLine!`;
  const closed = event.status === "ended" || event.status === "cancelled";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn’t copy the link. Copy it from the address bar instead.");
    }
  };

  const chip =
    "h-9 px-3 rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer " +
    "border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200 " +
    "hover:border-violet-300 dark:hover:border-[#9d4edd]/60 hover:text-[#4b0082] dark:hover:text-[#d9b8ff] transition-colors";

  return (
    <div className="space-y-4">
      {!closed && (
        <div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-2">Add to calendar</p>
          <div className="flex flex-wrap gap-2">
            {share.data?.calendar.google && (
              <a className={chip} href={share.data.calendar.google} target="_blank" rel="noreferrer">
                Google
              </a>
            )}
            {share.data?.calendar.outlook && (
              <a className={chip} href={share.data.calendar.outlook} target="_blank" rel="noreferrer">
                Outlook
              </a>
            )}
            <a className={chip} href={calendarFileUrl(event.id)} download>
              <Download className="w-3.5 h-3.5" /> Apple (.ics)
            </a>
          </div>
        </div>
      )}
      <div>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-2">Share</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={chip} onClick={copy}>
            <Copy className="w-3.5 h-3.5" /> Copy link
          </button>
          <a
            className={chip}
            target="_blank"
            rel="noreferrer"
            href={`https://wa.me/?text=${encodeURIComponent(`${text} ${link}`)}`}
          >
            WhatsApp
          </a>
          <a
            className={chip}
            target="_blank"
            rel="noreferrer"
            href={`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`}
          >
            Telegram
          </a>
        </div>
      </div>
    </div>
  );
};

/* ── Host tools ── */
const HostTools = ({
  event,
  onEdit,
  onDeleted,
}: {
  event: EventItem;
  onEdit: (e: EventItem) => void;
  onDeleted: () => void;
}) => {
  const cancel = useCancelEvent(event.id);
  const reinstate = useReinstateEvent(event.id);
  const del = useDeleteEvent();
  const [mode, setMode] = useState<"idle" | "cancel" | "delete">("idle");
  const [reason, setReason] = useState("");
  const ended = event.status === "ended";
  const cancelled = !!event.cancelledAt;

  return (
    <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-3">
      <p className="text-sm font-semibold text-neutral-900 dark:text-white">Host tools</p>

      {mode === "idle" && (
        <div className="flex flex-col gap-2">
          <GhostButton className="h-9 justify-start" onClick={() => onEdit(event)}>
            <Pencil className="w-4 h-4" /> Edit event
          </GhostButton>
          {!ended && !cancelled && (
            <GhostButton className="h-9 justify-start" onClick={() => setMode("cancel")}>
              <X className="w-4 h-4" /> Cancel event
            </GhostButton>
          )}
          {!ended && cancelled && (
            <GhostButton
              className="h-9 justify-start"
              disabled={reinstate.isPending}
              onClick={() => reinstate.mutate()}
            >
              {reinstate.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              Reinstate event
            </GhostButton>
          )}
          {event.viewer.isCreator && (
            <GhostButton
              className="h-9 justify-start text-red-600 dark:text-red-400"
              onClick={() => setMode("delete")}
            >
              <Trash2 className="w-4 h-4" /> Delete event
            </GhostButton>
          )}
        </div>
      )}

      {mode === "cancel" && (
        <div className="space-y-2.5">
          <p className="text-sm text-neutral-600 dark:text-neutral-300">
            Everyone who is going or interested will be notified.
          </p>
          <textarea
            value={reason}
            maxLength={500}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason (optional)"
            aria-label="Reason for cancelling"
            className={cn(fieldClass, "h-20 py-2 resize-none")}
          />
          <div className="flex gap-2">
            <PrimaryButton
              className="h-9 flex-1 bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700"
              disabled={cancel.isPending}
              onClick={() => cancel.mutate(reason.trim(), { onSuccess: () => setMode("idle") })}
            >
              {cancel.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Cancel event
            </PrimaryButton>
            <GhostButton className="h-9" onClick={() => setMode("idle")}>
              Keep it
            </GhostButton>
          </div>
        </div>
      )}

      {mode === "delete" && (
        <div className="space-y-2.5">
          <p className="text-sm text-neutral-600 dark:text-neutral-300">
            This permanently deletes the event and all its comments. This can’t be undone.
          </p>
          <div className="flex gap-2">
            <PrimaryButton
              className="h-9 flex-1 bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700"
              disabled={del.isPending}
              onClick={() => del.mutate(event.id, { onSuccess: onDeleted })}
            >
              {del.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Delete event
            </PrimaryButton>
            <GhostButton className="h-9" onClick={() => setMode("idle")}>
              Keep it
            </GhostButton>
          </div>
        </div>
      )}
    </div>
  );
};

/* Time left, drawn over the cover */
const Countdown = ({ to }: { to: string | Date }) => {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.floor((new Date(to).getTime() - now) / 1000);
  if (left <= 0) return null;
  const parts = [["Days", Math.floor(left / 86400)], ["Hours", Math.floor(left / 3600) % 24], ["Minutes", Math.floor(left / 60) % 60], ["Seconds", left % 60]] as const;
  return (
    <div className="absolute inset-0 flex items-center justify-center gap-5 bg-black/35 text-white">
      {parts.map(([label, n]) => (
        <span key={label} className="text-center">
          <b className="block text-xl tabular-nums tracking-widest">{String(n).padStart(2, "0")}</b>
          <span className="text-[10px] uppercase">{label}</span>
        </span>
      ))}
    </div>
  );
};

/* ── Detail body ── */
const DetailBody = ({
  event: e,
  onDeleted,
  onEdit,
}: {
  event: EventItem;
  onDeleted: () => void;
  onEdit: (e: EventItem) => void;
}) => {
  const going = useToggleGoing();
  const interest = useToggleInterest();
  const organizer = useOrganizer(e.createdBy, true);
  const follow = useToggleFollow(e.createdBy);

  const [panel, setPanel] = useState<"details" | "discussion" | "updates" | "people" | "materials" | "ratings" | "photos">("details");
  const closed = e.status === "ended" || e.status === "cancelled";
  const ModeIcon = MODE_META[e.mode].icon;
  const busy = going.isPending || interest.isPending;

  return (
    <article className="space-y-6">
        {/* Cover */}
        <div className="relative h-40 sm:h-52 rounded-2xl overflow-hidden bg-violet-50 dark:bg-white/5">
          <div className={cn("w-full h-full", closed && "grayscale-[0.6] opacity-80")}>
            <EventCover event={e} />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/45 to-transparent pointer-events-none" />
          {!closed && <Countdown to={e.startTime} />}
          <div className="absolute left-4 bottom-4 flex flex-wrap gap-2">
            <CategoryChip category={e.category} />
            <StatusChip event={e} />
          </div>
        </div>

        <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] gap-8">
          {/* Main column */}
          <div className="space-y-6 min-w-0">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-4">
                <h1 className="text-lg font-semibold leading-snug text-neutral-900 dark:text-white break-words min-w-0">{e.title}</h1>
                <span className="shrink-0 w-12 rounded-lg bg-[#a2509f] py-1.5 text-center text-white leading-tight">
                  <span className="block text-[10px] uppercase">{new Date(e.startTime).toLocaleString(undefined, { month: "short" })}</span>
                  <b className="block text-base">{new Date(e.startTime).getDate()}</b>
                </span>
              </div>

              <div className="flex items-center gap-3">
                {organizer.data?.picture ? (
                  <img
                    src={organizer.data.picture}
                    alt=""
                    className="w-9 h-9 rounded-full object-cover"
                  />
                ) : (
                  <span className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold bg-violet-100 text-[#4b0082] dark:bg-[#9d4edd]/25 dark:text-[#d9b8ff]">
                    {initialsOf(e.creatorName)}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-neutral-900 dark:text-white truncate">
                    {e.creatorName}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {organizer.data
                      ? `${organizer.data.followersCount} follower${organizer.data.followersCount === 1 ? "" : "s"}`
                      : "Host"}
                  </p>
                </div>
                {!e.viewer.isHost && organizer.data && (
                  <GhostButton
                    className="h-8 px-3 text-xs rounded-md !text-black !bg-white"
                    aria-pressed={organizer.data.isFollowing}
                    disabled={follow.isPending}
                    onClick={() => follow.mutate(organizer.data.isFollowing)}
                  >
                    {organizer.data.isFollowing ? "Following" : "Follow"}
                  </GhostButton>
                )}
              </div>
            </div>

            {e.cancelledAt && (
              <div
                className="rounded-xl border border-red-200 bg-red-50 text-red-900 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200 p-3.5 text-sm"
                role="status"
              >
                <p className="font-medium">This event was cancelled.</p>
                {e.cancelReason && <p className="mt-1">{e.cancelReason}</p>}
              </div>
            )}

            <section className="space-y-4">
              <div className="flex gap-6 overflow-x-auto border-b border-neutral-200 dark:border-neutral-800" role="group" aria-label="Event sections">
                {(
                  [
                    "details",
                    "discussion",
                    "updates",
                    "materials",
                    "photos",
                    ...(e.status === "ended" ? (["ratings"] as const) : []),
                    ...(e.viewer.isHost ? (["people"] as const) : []),
                  ] as const
                ).map((k) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={panel === k}
                    onClick={() => setPanel(k)}
                    className={cn(
                      "-mb-px pb-2.5 border-b-2 text-sm font-medium cursor-pointer",
                      panel === k
                        ? "border-[#7c3aed] text-[#4b0082] dark:text-[#d9b8ff]"
                        : "border-transparent text-neutral-500 hover:text-neutral-900 dark:hover:text-white",
                    )}
                  >
                    {k === "people" ? "Attendees" : k[0].toUpperCase() + k.slice(1)}
                  </button>
                ))}
              </div>
              {panel === "details" && <p className="text-sm leading-7 text-neutral-600 dark:text-neutral-300 whitespace-pre-line break-words">{e.description}</p>}
              {panel === "discussion" && <EventDiscussion eventId={e.id} />}
              {panel === "updates" && <UpdatesSection event={e} />}
              {panel === "materials" && <Materials event={e} />}
              {panel === "ratings" && e.status === "ended" && <Ratings eventId={e.id} />}
              {panel === "photos" && <PhotoRecap eventId={e.id} />}
              {panel === "people" && e.viewer.isHost && <Attendees event={e} />}
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-4 lg:sticky lg:top-4 self-start">
            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-4">
              <InfoRow icon={<CalendarDays className="w-4 h-4" />} title="When">
                {scheduleLabel(e)}
              </InfoRow>
              <InfoRow icon={<MapPin className="w-4 h-4" />} title="Where">
                <span className="inline-flex items-center gap-1.5">
                  <ModeIcon className="w-3.5 h-3.5 text-neutral-400" />
                  {placeLabel(e)}
                </span>
                {e.onlineLink && !closed && (
                  <a
                    href={e.onlineLink}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#4b0082] dark:text-[#d9b8ff] hover:underline"
                  >
                    Open meeting link <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </InfoRow>
              <InfoRow icon={<Users className="w-4 h-4" />} title="Who’s going">
                <CapacityMeter event={e} className="mt-1 w-full min-w-[200px]" />
                {e.waitlistCount > 0 && (
                  <span className="block mt-1 text-xs font-normal text-neutral-500 dark:text-neutral-400">
                    {e.waitlistCount} on the waitlist
                  </span>
                )}
                {e.interestedCount > 0 && (
                  <span className="block mt-1 text-xs font-normal text-neutral-500 dark:text-neutral-400">
                    {e.interestedCount} interested
                  </span>
                )}
              </InfoRow>

              {/* RSVP */}
              {closed ? (
                <p className="text-sm text-neutral-500 dark:text-neutral-400 rounded-lg bg-neutral-100 dark:bg-white/5 px-3 py-2.5">
                  {e.status === "cancelled"
                    ? "RSVPs are closed because this event was cancelled."
                    : "This event has ended."}
                </p>
              ) : (
                <div className="space-y-2">
                  {e.viewer.isGoing ? (
                    <>
                      <div className="flex items-center gap-2 rounded-lg px-3 h-10 text-sm font-medium bg-violet-50 text-[#4b0082] dark:bg-[#9d4edd]/15 dark:text-[#d9b8ff]">
                        <Check className="w-4 h-4" /> You’re going
                      </div>
                      <GhostButton className="w-full" disabled={busy} onClick={() => going.mutate(e.id)}>
                        {going.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                        Cancel RSVP
                      </GhostButton>
                    </>
                  ) : e.viewer.isWaitlisted ? (
                    <>
                      <div className="rounded-lg px-3 py-2.5 text-sm font-medium bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                        You’re number {e.viewer.waitlistPosition} on the waitlist. We’ll notify you if a spot opens.
                      </div>
                      <GhostButton className="w-full" disabled={busy} onClick={() => going.mutate(e.id)}>
                        {going.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                        Leave waitlist
                      </GhostButton>
                    </>
                  ) : (
                    <PrimaryButton className="w-full" disabled={busy} onClick={() => going.mutate(e.id)}>
                      {going.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                      {e.isFull ? "Join waitlist" : "I’m going"}
                    </PrimaryButton>
                  )}

                  <GhostButton
                    className="w-full"
                    aria-pressed={e.viewer.isInterested}
                    disabled={busy}
                    onClick={() => interest.mutate(e.id)}
                  >
                    <Bookmark
                      className={cn(
                        "w-4 h-4",
                        e.viewer.isInterested && "fill-[#4b0082] text-[#4b0082] dark:fill-[#d9b8ff] dark:text-[#d9b8ff]",
                      )}
                    />
                    {e.viewer.isInterested ? "Interested" : "Mark as interested"}
                  </GhostButton>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-neutral-900 dark:text-white mb-3">
                <Share2 className="w-4 h-4" /> Share and save
              </p>
              <ShareAndCalendar event={e} />
            </div>

            <CheckInCard event={e} />

            <CoHosts event={e} />

            {e.viewer.isHost && <HostTools event={e} onEdit={onEdit} onDeleted={onDeleted} />}
          </aside>
        </div>
    </article>
  );
};

/* ── Page ── */
export const EventDetailPage = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const query = useEvent(eventId);
  const [editing, setEditing] = useState<EventItem>();
  const top = useRef<HTMLDivElement>(null);
  const back = () => navigate("/dashboard/events");

  useEffect(() => {
    top.current?.scrollIntoView();
  }, [eventId]);

  return (
    <div ref={top} className="max-w-[1200px] mx-auto space-y-5 pb-10 px-1">
      {query.isLoading && (
        <div className="flex flex-col gap-4 motion-safe:animate-pulse" aria-busy="true">
          <div className="h-56 sm:h-80 rounded-xl bg-neutral-200/70 dark:bg-white/10" />
          <div className="h-8 w-2/3 rounded bg-neutral-200/70 dark:bg-white/10" />
          <div className="h-4 w-1/3 rounded bg-neutral-200/70 dark:bg-white/10" />
        </div>
      )}

      {query.isError && (
        <EmptyBlock
          icon={<CalendarDays className="w-5 h-5" />}
          title="We couldn’t load this event"
          text="It may have been deleted, the link is wrong, or your connection dropped."
          action={<GhostButton onClick={() => query.refetch()}>Try again</GhostButton>}
        />
      )}

      {query.data && (
        <DetailBody key={query.data.id} event={query.data} onDeleted={back} onEdit={setEditing} />
      )}

      <EventFormModal
        open={!!editing}
        event={editing}
        onClose={() => setEditing(undefined)}
        onSaved={() => setEditing(undefined)}
      />
    </div>
  );
};