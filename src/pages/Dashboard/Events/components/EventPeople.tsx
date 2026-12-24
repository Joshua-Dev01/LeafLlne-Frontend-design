import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, X } from "lucide-react";
import axiosInstance from "../../../../services/apis";
import { apiDelete, apiGet, apiPost } from "../../../../services/apiCall";
import { GhostButton, PrimaryButton, fieldClass } from "../../Library/components/LibraryBits";
import { cn } from "../../../../lib/utils";
import type { EventItem } from "../types/eventTypes";
import { Face, card, fail } from "./eventShared";

type Person = { id: string; name: string; picture?: unknown; email?: string; role?: "creator" | "cohost" };
const STATUSES = ["going", "waitlist", "interested"] as const;

export const Attendees = ({ event }: { event: EventItem }) => {
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("going");
  const [page, setPage] = useState(1);
  const list = useQuery({
    queryKey: ["event-attendees", event.id, status, page],
    queryFn: () =>
      apiGet<{ total: number; pages: number; attendees: Person[] }>(
        `/events/${event.id}/attendees?status=${status}&page=${page}&limit=20`,
      ),
  });
  const csv = useMutation({
    mutationFn: async () => {
      const res = await axiosInstance.get(`/events/${event.id}/attendees.csv`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${event.title}-attendees.csv`;
      a.click();
      URL.revokeObjectURL(url);
    },
    onError: fail,
  });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex p-1 gap-1 rounded-lg bg-neutral-100 dark:bg-white/5">
          {STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={s === status}
              onClick={() => { setStatus(s); setPage(1); }}
              className={cn("h-8 px-3 rounded-md text-xs font-medium capitalize cursor-pointer text-neutral-500",
                s === status && "bg-white dark:bg-[#2a2a2a] text-[#4b0082] dark:text-[#d9b8ff] shadow-sm")}
            >
              {s}
            </button>
          ))}
        </div>
        <GhostButton className="h-9 rounded-md" disabled={csv.isPending} onClick={() => csv.mutate()}>
          <Download className="w-4 h-4" /> Export CSV
        </GhostButton>
      </div>

      {list.isLoading ? (
        <p className="text-sm text-neutral-500">Loading people…</p>
      ) : list.isError ? (
        <p className="text-sm text-red-600">Couldn’t load the list. Refresh to try again.</p>
      ) : !list.data?.attendees.length ? (
        <p className={cn(card, "border-dashed p-6 text-center text-sm text-neutral-500")}>Nobody here yet.</p>
      ) : (
        <ul className={cn(card, "divide-y divide-neutral-200 dark:divide-neutral-800")}>
          {list.data.attendees.map((p) => (
            <li key={p.id} className="flex items-center gap-3 p-3">
              <Face name={p.name} src={p.picture} />
              <div className="min-w-0">
                <p className="text-sm font-medium text-neutral-900 dark:text-white truncate">{p.name}</p>
                {p.email && <p className="text-xs text-neutral-500 truncate">{p.email}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}

      {(list.data?.pages ?? 0) > 1 && (
        <div className="flex items-center justify-end gap-2 text-sm text-neutral-500">
          Page {page} of {list.data!.pages}
          <GhostButton className="h-8 rounded-md" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</GhostButton>
          <GhostButton className="h-8 rounded-md" disabled={page >= list.data!.pages} onClick={() => setPage(page + 1)}>Next</GhostButton>
        </div>
      )}
    </div>
  );
};

export const CoHosts = ({ event }: { event: EventItem }) => {
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const key = ["event-hosts", event.id];
  const hosts = useQuery({ queryKey: key, queryFn: () => apiGet<{ hosts: Person[] }>(`/events/${event.id}/hosts`) });
  const add = useMutation({
    mutationFn: () => apiPost(`/events/${event.id}/cohosts`, { email: email.trim() }),
    onSuccess: () => { setEmail(""); qc.invalidateQueries({ queryKey: key }); },
    onError: fail,
  });
  const remove = useMutation({
    mutationFn: (id: string) => apiDelete(`/events/${event.id}/cohosts/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
    onError: fail,
  });

  return (
    <div className={cn(card, "p-4 space-y-3")}>
      <p className="text-sm font-semibold text-neutral-900 dark:text-white">Hosts</p>
      <ul className="space-y-2.5">
        {hosts.data?.hosts.map((h) => (
          <li key={h.id} className="flex items-center gap-2.5">
            <Face name={h.name} src={h.picture} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-neutral-900 dark:text-white truncate">{h.name}</p>
              <p className="text-xs text-neutral-500">{h.role === "creator" ? "Organizer" : "Co-host"}</p>
            </div>
            {event.viewer.isCreator && h.role === "cohost" && (
              <button type="button" aria-label={`Remove ${h.name}`} disabled={remove.isPending} onClick={() => remove.mutate(h.id)}
                className="w-8 h-8 rounded-md flex items-center justify-center text-neutral-500 hover:bg-neutral-100 dark:hover:bg-white/10 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            )}
          </li>
        ))}
      </ul>
      {event.viewer.isCreator && (
        <div className="flex gap-2">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Co-host’s email" aria-label="Co-host’s email" className={fieldClass} />
          <PrimaryButton className="rounded-md" disabled={!email.trim() || add.isPending} onClick={() => add.mutate()}>Add</PrimaryButton>
        </div>
      )}
    </div>
  );
};