import { useState } from "react";
import { X } from "lucide-react";
import { Drawer } from "../../projects/components/Drawer";
import { useCreatePost } from "../hooks/usePosts";
import { field, primaryBtn } from "../utils/questionUtils";

export const AskDrawer = ({ open, onClose, onPosted }: { open: boolean; onClose: () => void; onPosted: () => void }) => {
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [tags, setTags] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const send = useCreatePost();

  const hashtags = tags.split(/[\s,#]+/).map((t) => t.replace(/\W/g, "")).filter((t) => t.length > 1).slice(0, 5).map((t) => `#${t}`).join(" ");
  const text = [title.trim(), details.trim(), hashtags].filter(Boolean).join("\n");

  const submit = () =>
    send.mutate(
      { text, category: "Question", image },
      { onSuccess: () => { setTitle(""); setDetails(""); setTags(""); setImage(null); onPosted(); } },
    );

  return (
    <Drawer open={open} onClose={onClose}>
      <div className="flex items-center justify-between px-5 pt-8 pb-6">
        <h2 className="text-xl font-semibold text-neutral-900 dark:text-white">Ask a question</h2>
        <button type="button" aria-label="Close" onClick={onClose} className="p-2 cursor-pointer text-neutral-500"><X className="w-5 h-5" /></button>
      </div>
      <div className="flex-1 overflow-y-auto px-5 pb-8 space-y-5 text-neutral-900 dark:text-white">
        <label className="block space-y-1.5 text-sm font-medium">
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value.replace(/\n/g, " "))} maxLength={150} placeholder="e.g. How do I solve a second order differential equation?" className={field} />
        </label>
        <label className="block space-y-1.5 text-sm font-medium">
          Details
          <textarea value={details} onChange={(e) => setDetails(e.target.value)} maxLength={1600} rows={8} placeholder="What have you tried, and where are you stuck?" className={field} />
        </label>
        <label className="block space-y-1.5 text-sm font-medium">
          Tags (up to 5)
          <input value={tags} onChange={(e) => setTags(e.target.value)} maxLength={120} placeholder="MATH202 calculus" className={field} />
        </label>
        <input type="file" accept="image/*" aria-label="Attach a photo" onChange={(e) => setImage(e.target.files?.[0] ?? null)} className="block text-sm text-neutral-500" />
        <button type="button" className={primaryBtn} disabled={title.trim().length < 10 || send.isPending} onClick={submit}>
          {send.isPending ? "Posting…" : "Post question"}
        </button>
      </div>
    </Drawer>
  );
};