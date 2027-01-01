import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Users, X } from "lucide-react";
import axiosInstance from "../../../../services/apis";
import { apiDelete, apiGet, apiPost } from "../../../../services/apiCall";
import { GhostButton, PrimaryButton, fieldClass } from "../../Library/components/LibraryBits";
import { cn } from "../../../../lib/utils";
import type { EventItem } from "../types/eventTypes";
import { Face, card, fail } from "./eventShared";

type Person = { id: string; name: string; picture?: unknown; email?: string; role?: "creator" | "cohost" | "attendee"; checkedIn?: boolean };
const STATUSES = ["going", "waitlist", "interested"] as const;

const ROLE = {
  creator: ["Organizer", "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30"],
  cohost: ["Co-host", "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30"],
  attendee: ["Attendee", "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30"],
} as const;

/** People tab: a table of who's going; hosts can filter and export. */
export const Attendees = ({ event }: { event: EventItem }) => {
  const host = event.viewer.isHost;
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("going");
  const [page, setPage] = useState(1);
  const counts = { going: event.goingCount, waitlist: event.waitlistCount, interested: event.interestedCount };
  const list = useQuery({
    queryKey: ["event-attendees", event.id, status, page, counts[status]],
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

  const people = list.data?.attendees ?? [];
  const pages = list.data?.pages ?? 0;
  const showEmail = people.some((p) => p.email);
  const th = "px-3 py-2.5 text-left text-xs font-medium text-neutral-500 whitespace-nowrap";
  const td = "px-3 py-3 whitespace-nowrap";
  const pill = "inline-flex rounded-md border px-2 py-0.5 text-xs font-medium";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {host ? (
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={s === status}
                onClick={() => { setStatus(s); setPage(1); }}
                className={cn(
                  "h-8 px-3.5 rounded-full text-xs font-medium capitalize cursor-pointer transition-colors",
                  s === status
                    ? "bg-[#4b0082] text-white dark:bg-[#9d4edd]"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-white/5 dark:text-neutral-300",
                )}
              >
                {s} · {counts[s]}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm font-semibold text-neutral-900 dark:text-white">
            {counts.going} {counts.going === 1 ? "person" : "people"} going
          </p>
        )}
        {host && (
          <button
            type="button"
            disabled={csv.isPending}
            onClick={() => csv.mutate()}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4b0082] dark:text-[#d9b8ff] hover:underline cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        )}
      </div>

      {list.isLoading ? (
        <div className="h-32 rounded-xl bg-neutral-100 dark:bg-white/5 motion-safe:animate-pulse" aria-busy="true" />
      ) : list.isError ? (
        <p className="text-sm text-red-600">Couldn’t load the list. Refresh to try again.</p>
      ) : !people.length ? (
        <div className="py-10 text-center text-neutral-500 dark:text-neutral-400">
          <Users className="w-7 h-7 mx-auto mb-2 opacity-60" />
          <p className="text-sm">{status === "going" ? "No one is going yet." : "Nobody here yet."}</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-neutral-600 dark:text-neutral-300">
            <thead className="border-b border-neutral-100 dark:border-neutral-800">
              <tr>
                <th className={th}>Name</th>
                {showEmail && <th className={th}>Email</th>}
                <th className={th}>Role</th>
                {host && <th className={th}>Check-in</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {people.map((p) => {
                const [role, tone] = ROLE[p.role as keyof typeof ROLE] ?? ROLE.attendee;
                return (
                  <tr key={p.id} className="hover:bg-neutral-50 dark:hover:bg-white/5">
                    <td className={td}>
                      <div className="flex items-center gap-3">
                        <Face name={p.name} src={p.picture} />
                        <span className="font-medium text-neutral-900 dark:text-white">{p.name}</span>
                      </div>
                    </td>
                    {showEmail && <td className={td}>{p.email}</td>}
                    <td className={td}><span className={cn(pill, tone)}>{role}</span></td>
                    {host && (
                      <td className={td}>
                        {p.checkedIn ? <span className="text-emerald-600 font-medium">Checked in</span> : <span className="text-neutral-400">Not yet</span>}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-end gap-2 text-sm text-neutral-500">
          Page {page} of {pages}
          <GhostButton className="h-8 rounded-md" disabled={page <= 1} onClick={() => { setPage(page - 1); }}>Previous</GhostButton>
          <GhostButton className="h-8 rounded-md" disabled={page >= pages} onClick={() => { setPage(page + 1); }}>Next</GhostButton>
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