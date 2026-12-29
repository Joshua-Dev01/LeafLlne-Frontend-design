import { useEffect, useState } from "react";
import { Skeleton } from "../../../../../components/ui/skeleton";
import type { Note } from "../interface/notes";
import { card, primaryBtn } from "../../LeafUI";
import { downloadNoteAttachment } from "../utilities/downloadNote";

export default function FilePreview({ note }: { note: Note }) {
  const source = note.fileUrl ?? "";
  const mime = note.fileMimeType?.toLowerCase() ?? "";
  const ext = source.split("?")[0].split(".").pop()?.toLowerCase() ?? "";
  const kind =
    mime.startsWith("image/") || note.fileType === "image" ? "image"
    : mime.startsWith("video/") ? "video"
    : mime.startsWith("audio/") ? "audio"
    : mime.includes("pdf") || ext === "pdf" ? "pdf"
    : mime.startsWith("text/") || ["txt", "md", "csv"].includes(ext) ? "text"
    : "other";

  const [result, setResult] = useState<{ source: string; value?: string; failed?: boolean }>({ source });

  // PDFs and text are fetched first: file hosts often serve them with a type that downloads instead of displaying
  useEffect(() => {
    if (kind !== "pdf" && kind !== "text") return;
    let url = "";
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(source);
        if (!res.ok) throw new Error(String(res.status));
        const value = kind === "text" ? await res.text() : (url = URL.createObjectURL(new Blob([await res.arrayBuffer()], { type: "application/pdf" })));
        if (!cancelled) setResult({ source, value });
      } catch {
        if (!cancelled) setResult({ source, failed: true });
      }
    })();
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [source, kind]);

  const ready = result.source === source ? result : { source, value: undefined, failed: false };
  const fallback = (text: string) => (
    <div className="flex flex-col items-center gap-3 py-12">
      <p className="text-sm text-neutral-500">{text}</p>
      <button type="button" className={primaryBtn} onClick={() => downloadNoteAttachment(note)}>Download file</button>
    </div>
  );

  return (
    <div className={`${card} p-3`}>
      {kind === "image" ? <img src={source} alt={note.title} className="max-h-[75vh] mx-auto rounded-xl" />
        : kind === "video" ? <video src={source} controls className="w-full max-h-[75vh] rounded-xl" />
        : kind === "audio" ? <audio src={source} controls className="w-full" />
        : kind === "other" ? fallback("This file type can’t be previewed in the browser.")
        : ready.failed ? fallback("The preview couldn’t load.")
        : ready.value === undefined ? <Skeleton className="h-[60vh] w-full rounded-xl" />
        : kind === "pdf" ? <iframe src={ready.value} title={note.title} className="w-full h-[75vh] rounded-xl" />
        : <pre className="max-h-[75vh] overflow-auto whitespace-pre-wrap p-3 text-sm dark:text-neutral-200">{ready.value}</pre>}
    </div>
  );
}
