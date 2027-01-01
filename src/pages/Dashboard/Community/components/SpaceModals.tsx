import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { X } from "lucide-react";
import { fail } from "../../Events/components/eventShared";
import * as api from "../apis/spacesApi";
import type { Space } from "../types/communityTypes";

const field = "w-full rounded-lg bg-white/10 px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-[#9d4edd]";
const primary = "rounded-lg bg-[#a2509f] px-4 py-2 text-sm text-white disabled:opacity-40 cursor-pointer";

/** Creates a space when `space` is missing, otherwise shows its settings. */
export function SpaceModal({ space, onClose, onDone }: { space?: Space; onClose: () => void; onDone: (id: string | null) => void }) {
  const qc = useQueryClient();
  const [name, setName] = useState(space?.name ?? "");
  const [description, setDescription] = useState(space?.description ?? "");
  const [isPrivate, setPrivate] = useState(space?.isPrivate ?? false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState(space?.picture ?? "");
  const [confirming, setConfirming] = useState(false);
  const canEdit = !space || space.isAdmin;

  const refresh = () => Promise.all([qc.invalidateQueries({ queryKey: ["spaces"] }), qc.invalidateQueries({ queryKey: ["space"] })]);

  const save = useMutation({
    mutationFn: async () => {
      const id = space?.id ?? (await api.createSpaceApi({ name: name.trim(), isPrivate }))!.id;
      const body = new FormData();
      body.append("name", name.trim());
      body.append("description", description);
      body.append("isPrivate", String(isPrivate));
      if (file) body.append("picture", file);
      // a new space stays created even if the picture fails
      await api.updateSpaceApi(id, body).catch(fail);
      return id;
    },
    onSuccess: async (id) => { await refresh(); onDone(id); },
    onError: fail,
  });
  const exit = useMutation({
    mutationFn: async () => { await (space!.isOwner ? api.deleteSpaceApi(space!.id) : api.leaveSpaceApi(space!.id)); },
    onSuccess: async () => { onDone(null); await qc.invalidateQueries({ queryKey: ["spaces"] }); },
    onError: fail,
  });
  const member = useMutation({
    mutationFn: async (v: { userId: string; action: "promote" | "demote" | "remove" }) => { await api.memberActionApi(space!.id, v.userId, v.action); },
    onSuccess: refresh,
    onError: fail,
  });

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4">
      <div className="max-h-[90dvh] w-full max-w-md space-y-3 overflow-y-auto rounded-2xl bg-[#0d1f3c] p-5 text-white">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">{space ? "Space settings" : "Create a space"}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="cursor-pointer"><X className="h-5 w-5" /></button>
        </div>
        <label className="mx-auto grid h-20 w-20 cursor-pointer place-items-center overflow-hidden rounded-2xl bg-white/10 text-xs">
          {preview ? <img src={preview} alt="Space" className="h-full w-full object-cover" /> : "Add picture"}
          <input type="file" accept="image/*" disabled={!canEdit} className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setFile(f); setPreview(URL.createObjectURL(f)); } }} />
        </label>
        <input className={field} value={name} disabled={!canEdit} maxLength={50} onChange={(e) => setName(e.target.value)} placeholder="Space name" />
        <textarea className={field} value={description} disabled={!canEdit} maxLength={200} onChange={(e) => setDescription(e.target.value)} placeholder="What is this space about?" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={isPrivate} disabled={!canEdit} onChange={(e) => setPrivate(e.target.checked)} /> Private (join by invite code only)</label>
        {canEdit && <button type="button" className={primary} disabled={name.trim().length < 2 || save.isPending} onClick={() => save.mutate()}>{save.isPending ? "Saving…" : space ? "Save changes" : "Create space"}</button>}

        {space?.inviteCode && (
          <button type="button" className={field + " text-left cursor-pointer"} onClick={() => navigator.clipboard.writeText(space.inviteCode!).then(() => toast.success("Invite code copied"))}>
            Invite code: <b>{space.inviteCode}</b> (tap to copy)
          </button>
        )}
        {space?.isAdmin && space.members.filter((m) => m.role !== "owner" && m.id !== space.me).map((m) => (
          <div key={m.id} className="flex items-center gap-3 text-sm">
            <span className="flex-1 truncate">{m.name}</span>
            {space.isOwner && <button type="button" className="cursor-pointer text-[#d9b8ff]" onClick={() => member.mutate({ userId: m.id, action: m.role === "admin" ? "demote" : "promote" })}>{m.role === "admin" ? "Remove admin" : "Make admin"}</button>}
            {(space.isOwner || m.role === "member") && <button type="button" className="cursor-pointer text-red-400" onClick={() => confirm(`Remove ${m.name}? They won't be able to rejoin.`) && member.mutate({ userId: m.id, action: "remove" })}>Remove</button>}
          </div>
        ))}
        {space && (
          <button type="button" disabled={exit.isPending} className="w-full rounded-lg border border-red-500/50 py-2 text-sm text-red-400 cursor-pointer" onClick={() => (confirming ? exit.mutate() : setConfirming(true))}>
            {confirming ? "Tap again to confirm" : space.isOwner ? "Delete space" : "Leave space"}
          </button>
        )}
      </div>
    </div>
  );
}
