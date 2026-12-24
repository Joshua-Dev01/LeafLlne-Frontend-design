import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, Plus, Star, X } from "lucide-react";
import { toast } from "sonner";
import { apiDelete, apiGet, apiPost } from "../../../../services/apiCall";
import { PrimaryButton, fieldClass } from "../../Library/components/LibraryBits";
import { cn } from "../../../../lib/utils";
import type { EventItem } from "../types/eventTypes";
import { card, fail } from "./eventShared";

type Resource = { _id?: string; id?: string; title: string; courseCode?: string; category: string; fileUrl: string };
const rid = (r: Resource) => (r._id ?? r.id) as string;
const tile = "w-10 h-10 shrink-0 rounded-md flex items-center justify-center bg-violet-100 text-[#4b0082] dark:bg-[#9d4edd]/20 dark:text-[#d9b8ff]";

export const Materials = ({ event }: { event: EventItem }) => {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const key = ["event-materials", event.id];
  const list = useQuery({ queryKey: key, queryFn: () => apiGet<{ materials: Resource[] }>(`/events/${event.id}/materials`) });
  const found = useQuery({
    queryKey: ["library-pick", search],
    queryFn: () => apiGet<{ resources: Resource[] }>(`/library/resources?limit=5&q=${encodeURIComponent(search.trim())}`),
    enabled: event.viewer.isHost && search.trim().length > 1,
  });
  const refresh = () => qc.invalidateQueries({ queryKey: key });
  const add = useMutation({
    mutationFn: (resourceId: string) => apiPost(`/events/${event.id}/materials`, { resourceId }),
    onSuccess: () => { setSearch(""); refresh(); },
    onError: fail,
  });
  const remove = useMutation({ mutationFn: (id: string) => apiDelete(`/events/${event.id}/materials/${id}`), onSuccess: refresh, onError: fail });
  const attached = list.data?.materials ?? [];

  return (
    <div className="space-y-3">
      {event.viewer.isHost && (
        <div className="space-y-1.5">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search the Library to attach notes or past questions" aria-label="Search the Library" className={fieldClass} />
          {found.data && search.trim().length > 1 && (
            <ul className={cn(card, "p-1")}>
              {!found.data.resources.length && <li className="p-2 text-sm text-neutral-500">Nothing in the Library matches that.</li>}
              {found.data.resources.filter((r) => !attached.some((a) => rid(a) === rid(r))).map((r) => (
                <li key={rid(r)}>
                  <button type="button" disabled={add.isPending} onClick={() => add.mutate(rid(r))} className="w-full flex items-center gap-2 rounded-md p-2 text-left text-sm cursor-pointer hover:bg-neutral-100 dark:hover:bg-white/10">
                    <Plus className="w-4 h-4" /> <span className="truncate">{r.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {list.isError ? (
        <p className="text-sm text-red-600">Couldn’t load materials. Refresh to try again.</p>
      ) : list.isLoading ? (
        <p className="text-sm text-neutral-500">Loading materials…</p>
      ) : !attached.length ? (
        <p className={cn(card, "border-dashed p-6 text-center text-sm text-neutral-500")}>No study materials attached yet.</p>
      ) : (
        <ul className="grid sm:grid-cols-2 gap-3">
          {attached.map((r) => (
            <li key={rid(r)} className={cn(card, "p-3 flex items-center gap-3")}>
              <span className={tile}><FileText className="w-5 h-5" /></span>
              <a href={r.fileUrl} target="_blank" rel="noreferrer" className="min-w-0 flex-1 hover:underline">
                <span className="block truncate text-sm font-medium text-neutral-900 dark:text-white">{r.title}</span>
                <span className="block text-xs text-neutral-500">{r.courseCode || r.category}</span>
              </a>
              {event.viewer.isHost && (
                <button type="button" aria-label={`Remove ${r.title}`} onClick={() => remove.mutate(rid(r))} className="w-8 h-8 rounded-md flex items-center justify-center text-neutral-500 cursor-pointer hover:bg-neutral-100 dark:hover:bg-white/10">
                  <X className="w-4 h-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

type Summary = {
  count: number;
  average: number;
  canRate: boolean;
  mine: { rating: number; comment: string } | null;
  comments: { id: string; rating: number; comment: string }[];
};

const Stars = ({ value, onPick }: { value: number; onPick?: (n: number) => void }) => (
  <span className="inline-flex gap-0.5" role={onPick ? "group" : "img"} aria-label={onPick ? "Your rating" : `${value.toFixed(1)} out of 5`}>
    {[1, 2, 3, 4, 5].map((n) => {
      const icon = <Star className={cn(onPick ? "w-7 h-7" : "w-4 h-4", n <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-neutral-300 dark:text-neutral-700")} />;
      return onPick ? (
        <button key={n} type="button" aria-label={`${n} stars`} aria-pressed={n === value} onClick={() => onPick(n)} className="rounded cursor-pointer">{icon}</button>
      ) : (
        <span key={n}>{icon}</span>
      );
    })}
  </span>
);

const RateForm = ({ eventId, mine }: { eventId: string; mine: Summary["mine"] }) => {
  const qc = useQueryClient();
  const [rating, setRating] = useState(mine?.rating ?? 0);
  const [comment, setComment] = useState(mine?.comment ?? "");
  const save = useMutation({
    mutationFn: () => apiPost(`/events/${eventId}/ratings`, { rating, comment }),
    onSuccess: () => { toast.success("Feedback saved"); qc.invalidateQueries({ queryKey: ["event-ratings", eventId] }); },
    onError: fail,
  });
  return (
    <div className={cn(card, "p-4 space-y-3")}>
      <p className="text-sm font-semibold text-neutral-900 dark:text-white">How was it?</p>
      <Stars value={rating} onPick={setRating} />
      <textarea value={comment} maxLength={500} onChange={(e) => setComment(e.target.value)} placeholder="What worked, or what could be better? (optional)" aria-label="Feedback" className={cn(fieldClass, "h-20 py-2 resize-none")} />
      <PrimaryButton className="rounded-md" disabled={!rating || save.isPending} onClick={() => save.mutate()}>
        {mine ? "Update rating" : "Send rating"}
      </PrimaryButton>
    </div>
  );
};

export const Ratings = ({ eventId }: { eventId: string }) => {
  const q = useQuery({ queryKey: ["event-ratings", eventId], queryFn: () => apiGet<Summary>(`/events/${eventId}/ratings`) });
  if (q.isError) return <p className="text-sm text-red-600">Couldn’t load ratings. Refresh to try again.</p>;
  if (!q.data) return <p className="text-sm text-neutral-500">Loading ratings…</p>;
  const d = q.data;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-4xl font-semibold tabular-nums text-neutral-900 dark:text-white">{d.count ? d.average.toFixed(1) : "–"}</span>
        <div>
          <Stars value={d.average} />
          <p className="text-xs text-neutral-500">{d.count} {d.count === 1 ? "rating" : "ratings"}</p>
        </div>
      </div>
      {d.canRate && <RateForm eventId={eventId} mine={d.mine} />}
      <ul className="space-y-2">
        {d.comments.map((c) => (
          <li key={c.id} className={cn(card, "p-3 space-y-1.5")}>
            <Stars value={c.rating} />
            <p className="text-sm text-neutral-700 dark:text-neutral-300 break-words">{c.comment}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};