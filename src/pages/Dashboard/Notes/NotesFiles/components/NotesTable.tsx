import type { Note } from "../interface/notes";
import { card } from "../../LeafUI";
import { NoteActions, NoteIcon, course, day, plain, type Actions } from "./NoteParts";

type Props = Actions & { notes: Note[]; selectedIds: string[]; onToggleSelect: (id: string) => void; onToggleSelectAll: () => void };

export default function NotesTable({ notes, selectedIds, onToggleSelect, onToggleSelectAll, ...actions }: Props) {
  return (
    <div className={`${card} divide-y divide-neutral-200 dark:divide-white/10`}>
      <label className="flex items-center gap-4 px-5 py-3 text-xs text-neutral-500">
        <input type="checkbox" className="w-4 h-4 accent-[#a2509f]" checked={notes.length > 0 && selectedIds.length === notes.length} onChange={onToggleSelectAll} />
        Select all
      </label>
      {notes.map((note) => (
        <div key={note._id} className="flex flex-wrap items-center gap-4 px-5 py-4 hover:bg-neutral-50 dark:hover:bg-white/5">
          <input type="checkbox" aria-label={`Select ${note.title}`} className="w-4 h-4 accent-[#a2509f]" checked={selectedIds.includes(note._id)} onChange={() => onToggleSelect(note._id)} />
          <NoteIcon note={note} />
          <button type="button" onClick={() => actions.onView(note)} className="flex-1 min-w-[160px] text-left cursor-pointer">
            <b className="block text-sm text-neutral-900 dark:text-white line-clamp-1">{note.title}</b>
            <span className="text-xs text-neutral-500 line-clamp-1">{plain(note)}</span>
          </button>
          <span className="hidden md:block w-24 text-xs text-neutral-500">{course(note)?.code}</span>
          <span className="hidden lg:block w-28 text-xs text-neutral-500">{day(note.updatedAt)}</span>
          <NoteActions note={note} {...actions} />
        </div>
      ))}
    </div>
  );
}
