import type { Note } from "../interface/notes";
import NoteCard from "./NoteCard";
import type { Actions } from "./NoteParts";

export default function NotesGridView({ notes, ...actions }: Actions & { notes: Note[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {notes.map((note) => (
        <NoteCard key={note._id} note={note} {...actions} />
      ))}
    </div>
  );
}