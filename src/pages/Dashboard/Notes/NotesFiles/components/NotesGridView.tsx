import type { Note } from "../interface/notes";
import { card } from "../../LeafUI";
import { NoteActions, NoteIcon, course, day, plain, type Actions } from "./NoteParts";

export default function NotesGridView({ notes, ...actions }: Actions & { notes: Note[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {notes.map((note) => (
        <article key={note._id} className={`${card} p-5 flex flex-col gap-4 hover:border-[#d16bcc]/60 transition-colors`}>
          <div className="flex justify-between items-start">
            <NoteIcon note={note} />
            <span className="text-xs text-neutral-500">{course(note)?.code}</span>
          </div>
          <button type="button" onClick={() => actions.onView(note)} className="text-left flex-1 cursor-pointer">
            <b className="block text-sm text-neutral-900 dark:text-white line-clamp-1">{note.title}</b>
            <span className="mt-1 text-xs leading-5 text-neutral-500 line-clamp-3">{plain(note)}</span>
          </button>
          <div className="flex justify-between items-center border-t border-neutral-200 dark:border-white/10 pt-3">
            <span className="text-xs text-neutral-500">{day(note.updatedAt)}</span>
            <NoteActions note={note} {...actions} />
          </div>
        </article>
      ))}
    </div>
  );
}
