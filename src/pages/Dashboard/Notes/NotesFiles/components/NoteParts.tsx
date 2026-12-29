import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, Eye, FileImage, FileText, Trash2, Download, MoreVertical, Paperclip } from "lucide-react";
import type { Note } from "../interface/notes";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../../../../../components/ui/dropdown-menu";
import { menu, item } from "../../Dropdown";
import { downloadNoteAttachment, downloadNoteContent } from "../utilities/downloadNote";
import { tile } from "../../LeafUI";

export const plain = (n: Note) =>
  n.description || (n.content ? new DOMParser().parseFromString(n.content.replace(/></g, "> <"), "text/html").body.textContent?.trim() : "") || "No content yet.";
export const day = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
export const course = (n: Note) => (typeof n.subjectId === "object" ? n.subjectId : undefined);

export const NoteIcon = ({ note }: { note: Note }) => {
  const Icon = note.fileType === "image" ? FileImage : FileText;
  return <span className={`${tile} w-12 h-12 shrink-0`}><Icon className="w-6 h-6" /></span>;
};

export type Actions = { onView: (n: Note) => void; onDelete: (n: Note) => void; onEdit?: (n: Note) => void };

export const NoteActions = ({ note, onView, onDelete }: Actions & { note: Note }) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <button type="button" aria-label={`Actions for ${note.title}`} className="rounded-lg p-2 cursor-pointer text-neutral-400 hover:bg-neutral-100 dark:hover:bg-white/10">
        <MoreVertical className="w-4 h-4" />
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className={`${menu} min-w-[170px]`}>
      <DropdownMenuItem className={item} onSelect={() => onView(note)}><Eye className="w-4 h-4" />View</DropdownMenuItem>
      <DropdownMenuItem className={item} onSelect={() => downloadNoteContent(note)}><Download className="w-4 h-4" />Download</DropdownMenuItem>
      {note.fileUrl && <DropdownMenuItem className={item} onSelect={() => downloadNoteAttachment(note)}><Paperclip className="w-4 h-4" />Attachment</DropdownMenuItem>}
      <DropdownMenuItem className={`${item} text-rose-500`} onSelect={() => onDelete(note)}><Trash2 className="w-4 h-4" />Delete</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

export const SidePanel = ({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) => {
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, onClose]);
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} onClick={onClose} className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
          <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={title} className="h-full w-full max-w-2xl overflow-y-auto sm:rounded-l-3xl bg-white dark:bg-[#1d1d1d] p-6 sm:p-8">
            <div className="flex justify-between items-center gap-4 mb-6">
              <h2 className="text-xl font-semibold text-neutral-900 dark:text-white break-words min-w-0">{title}</h2>
              <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg bg-neutral-100 dark:bg-[#292929] p-2 text-neutral-700 dark:text-white"><ChevronRight className="w-5 h-5" /></button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
