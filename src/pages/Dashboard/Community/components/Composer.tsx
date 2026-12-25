import { useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { EventSelect } from "../../Events/components/EventSelect";
import { useCreatePost } from "../hooks/usePosts";
import { KINDS, kindOf, styles } from "../utils/communityUtils";
import { cn } from "../../../../lib/utils";

export const Composer = ({ onPosted }: { onPosted: () => void }) => {
  const [text, setText] = useState("");
  const [category, setCategory] = useState("General");
  const [image, setImage] = useState<File | null>(null);
  const send = useCreatePost();
  const submit = () =>
    send.mutate({ text, category, image }, { onSuccess: () => { setText(""); setImage(null); onPosted(); } });
  return (
    <div className={cn(styles.panel, "p-4 space-y-3")}>
      <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} rows={3} aria-label="New post" placeholder={`${kindOf(category).prompt} Add #hashtags`} className="w-full resize-none bg-transparent outline-none text-base" />
      {image && (
        <button type="button" onClick={() => setImage(null)} className={styles.quiet}>
          <X className="w-4 h-4" /> {image.name}
        </button>
      )}
      <div className="flex flex-wrap items-center gap-2 border-t border-neutral-200 dark:border-neutral-800 pt-3">
        <label className={cn(styles.quiet, "focus-within:ring-2 focus-within:ring-violet-500")}>
          <ImagePlus className="w-4 h-4" /> Photo
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => { setImage(e.target.files?.[0] ?? null); e.target.value = ""; }} />
        </label>
        <EventSelect
          label="Post as"
          value={category}
          onChange={setCategory}
          options={KINDS.map((k) => ({ value: k.value, label: k.label, icon: k.icon, tile: k.color }))}
          className="bg-transparent dark:bg-transparent"
        />
        <button type="button" className={cn(styles.primary, "ml-auto")} disabled={(!text.trim() && !image) || send.isPending} onClick={submit}>
          {send.isPending ? "Posting…" : "Post"}
        </button>
      </div>
    </div>
  );
};
