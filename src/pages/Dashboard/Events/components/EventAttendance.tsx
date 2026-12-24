import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Award, ImagePlus, QrCode, X } from "lucide-react";
import { toast } from "sonner";
import QRCode from "qrcode";
import axiosInstance from "../../../../services/apis";
import { apiDelete, apiGet, apiPost } from "../../../../services/apiCall";
import { GhostButton, PrimaryButton } from "../../Library/components/LibraryBits";
import { cn } from "../../../../lib/utils";
import type { EventItem } from "../types/eventTypes";
import { card, fail } from "./eventShared";

type Attendance = { name: string; ticket: string | null; checkedIn: boolean; certificate: boolean; total?: number };

const downloadCertificate = (name: string, event: EventItem) => {
  const c = document.createElement("canvas");
  c.width = 1600;
  c.height = 1130;
  const g = c.getContext("2d")!;
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = "#4b0082";
  g.lineWidth = 18;
  g.strokeRect(45, 45, 1510, 1040);
  g.lineWidth = 2;
  g.strokeRect(75, 75, 1450, 980);
  g.textAlign = "center";
  const line = (text: string, y: number, font: string, color = "#404040") => {
    g.font = font;
    g.fillStyle = color;
    g.fillText(text, 800, y, 1300);
  };
  line("Certificate of attendance", 270, "600 68px Georgia, serif", "#4b0082");
  line("This certifies that", 420, "32px sans-serif");
  line(name, 525, "italic 76px Georgia, serif", "#171717");
  line("attended", 630, "32px sans-serif");
  line(event.title, 725, "600 48px sans-serif", "#171717");
  line(new Date(event.startTime).toLocaleDateString(undefined, { dateStyle: "long" }), 800, "32px sans-serif");
  line(`Hosted by ${event.creatorName} on LeafLine`, 960, "28px sans-serif");
  const a = document.createElement("a");
  a.href = c.toDataURL("image/png");
  a.download = `${event.title}-certificate.png`;
  a.click();
};

/** Sidebar card: my QR ticket, the host's scan confirmation, and the certificate. */
export const CheckInCard = ({ event }: { event: EventItem }) => {
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const scanned = params.get("checkin");
  const [qr, setQr] = useState("");
  const key = ["event-attendance", event.id, event.viewer.isGoing];
  const { data } = useQuery({ queryKey: key, queryFn: () => apiGet<Attendance>(`/events/${event.id}/attendance`), refetchInterval: 20_000 });

  useEffect(() => {
    if (!data?.ticket) return setQr("");
    const link = `${window.location.origin}/dashboard/events/${event.id}?checkin=${data.ticket}`;
    QRCode.toDataURL(link, { width: 440, margin: 1 }).then(setQr).catch(() => setQr(""));
  }, [data?.ticket, event.id]);

  const check = useMutation({
    mutationFn: () => apiPost<{ name: string; already: boolean }, { ticket: string }>(`/events/${event.id}/checkin`, { ticket: scanned! }),
    onSuccess: (r) => {
      toast.success(r.already ? `${r.name} was already checked in` : `${r.name} is checked in`);
      setParams({}, { replace: true });
      qc.invalidateQueries({ queryKey: ["event-attendance", event.id] });
    },
    onError: fail,
  });

  const host = event.viewer.isHost;
  if (!data || !(host || data.ticket || data.checkedIn)) return null;

  return (
    <div className={cn(card, "p-4 space-y-3")}>
      <p className="flex items-center gap-2 text-sm font-semibold text-neutral-900 dark:text-white">
        <QrCode className="w-4 h-4" /> Check-in
      </p>
      {host && scanned && (
        <PrimaryButton className="w-full rounded-md" disabled={check.isPending} onClick={() => check.mutate()}>
          Check in this attendee
        </PrimaryButton>
      )}
      {host && <p className="text-sm text-neutral-500">{data.total ?? 0} checked in. Scan an attendee’s ticket with your phone camera.</p>}
      {data.checkedIn ? (
        <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">You’re checked in.</p>
      ) : (
        qr && event.status !== "ended" && (
          <>
            <img src={qr} alt="Your ticket QR code" className="w-44 h-44 mx-auto rounded-md bg-white p-1" />
            <p className="text-xs text-center text-neutral-500">Show this to a host at the door.</p>
          </>
        )
      )}
      {data.certificate && (
        <GhostButton className="w-full" onClick={() => downloadCertificate(data.name, event)}>
          <Award className="w-4 h-4" /> Download certificate
        </GhostButton>
      )}
    </div>
  );
};

type Photos = { canUpload: boolean; photos: { id: string; url: string; canDelete: boolean }[] };

export const PhotoRecap = ({ eventId }: { eventId: string }) => {
  const qc = useQueryClient();
  const key = ["event-photos", eventId];
  const q = useQuery({ queryKey: key, queryFn: () => apiGet<Photos>(`/events/${eventId}/photos`) });
  const refresh = () => qc.invalidateQueries({ queryKey: key });
  const add = useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.append("image", file);
      return axiosInstance.post(`/events/${eventId}/photos`, form, { headers: { "Content-Type": "multipart/form-data" } });
    },
    onSuccess: refresh,
    onError: fail,
  });
  const remove = useMutation({ mutationFn: (id: string) => apiDelete(`/events/${eventId}/photos/${id}`), onSuccess: refresh, onError: fail });

  if (q.isError) return <p className="text-sm text-red-600">Couldn’t load photos. Refresh to try again.</p>;
  if (!q.data) return <p className="text-sm text-neutral-500">Loading photos…</p>;

  return (
    <div className="space-y-3">
      {q.data.canUpload && (
        <label className={cn(card, "border-dashed flex items-center justify-center gap-2 p-4 text-sm font-medium cursor-pointer text-[#4b0082] dark:text-[#d9b8ff] focus-within:ring-2 focus-within:ring-violet-500")}>
          <ImagePlus className="w-4 h-4" /> {add.isPending ? "Uploading…" : "Add a photo"}
          <input type="file" accept="image/*" className="sr-only" disabled={add.isPending} onChange={(e) => { const f = e.target.files?.[0]; if (f) add.mutate(f); e.target.value = ""; }} />
        </label>
      )}
      {!q.data.photos.length && (
        <p className="text-sm text-neutral-500">No photos yet. Attendees can add them once the event starts.</p>
      )}
      <ul className="columns-2 sm:columns-3 gap-3">
        {q.data.photos.map((p) => (
          <li key={p.id} className="relative mb-3 break-inside-avoid">
            <a href={p.url} target="_blank" rel="noreferrer">
              <img src={p.url} alt="Photo from the event" loading="lazy" className="w-full rounded-lg" />
            </a>
            {p.canDelete && (
              <button type="button" aria-label="Delete photo" onClick={() => remove.mutate(p.id)} className="absolute top-2 right-2 w-8 h-8 rounded-md bg-black/60 text-white flex items-center justify-center cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};