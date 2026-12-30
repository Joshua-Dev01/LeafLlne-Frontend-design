import { Paperclip } from "lucide-react";
import type { Note } from "../interface/notes";
import { NoteActions, course, day, type Actions } from "./NoteParts";

// Soft sky-like covers, used when a note has no image of its own.
const COVERS = [
  "from-[#3b5b8c] via-[#8fa9cf] to-[#e9c8c0]",
  "from-[#4a4e8f] via-[#9b8fc4] to-[#f0c9a8]",
  "from-[#1f4e5f] via-[#5f9ea0] to-[#cfe3d4]",
  "from-[#5b3a6e] via-[#b06c9c] to-[#f3b8a0]",
  "from-[#1e2a44] via-[#3f5f7f] to-[#9fb8c8]",
  "from-[#2f4f3e] via-[#7a9e7e] to-[#e6dcb8]",
];
const pick = (id: string) => [...id].reduce((n, c) => n + c.charCodeAt(0), 0) % COVERS.length;

export default function NoteCard({ note, ...actions }: Actions & { note: Note }) {
  const code = course(note)?.code;
  const image = note.fileType === "image" ? note.fileUrl : undefined;

  return (
    <article className="relative flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-[#161616] border border-neutral-200 dark:border-white/10 shadow-sm hover:shadow-lg transition-shadow">
      <button
        type="button"
        onClick={() => actions.onView(note)}
        aria-label={`Open ${note.title}`}
        className={`block h-28 w-full cursor-pointer bg-gradient-to-br ${COVERS[pick(note._id)]}`}
      >
        {image && <img src={image} alt="" loading="lazy" className="h-full w-full object-cover" />}
      </button>

      <div className="relative -mt-4 flex-1 rounded-tr-2xl bg-white dark:bg-[#161616] px-4 pb-4 pt-2">
        {/* raised tab over the cover */}
        <span aria-hidden="true" className="absolute left-0 -top-3 h-4 w-3/5 rounded-tr-2xl bg-white dark:bg-[#161616]" />
        <div className="absolute right-3 -top-4 rounded-full bg-white dark:bg-[#222] shadow [&_button]:p-1.5 [&_button]:rounded-full">
          <NoteActions note={note} {...actions} />
        </div>

        <p className="relative text-xs text-neutral-500">
          {day(note.updatedAt)}
          {code && ` · ${code}`}
        </p>
        <button type="button" onClick={() => actions.onView(note)} className="mt-1 block w-full text-left cursor-pointer">
          <h3 className="truncate font-mono text-sm font-medium text-neutral-900 dark:text-white">{note.title}</h3>
        </button>

        <div className="mt-4 flex min-h-7 items-center gap-2 border-t border-neutral-100 dark:border-white/10 pt-3 text-xs text-neutral-500">
          {(note.tags ?? []).slice(0, 2).map((t) => (
            <span key={t} className="truncate rounded-full bg-neutral-100 dark:bg-white/10 px-2.5 py-1">#{t}</span>
          ))}
          {note.fileUrl && <Paperclip aria-label="Has attachment" className="ml-auto w-4 h-4 shrink-0" />}
        </div>
      </div>
    </article>
  );
}