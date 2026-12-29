import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Download, MoreVertical, Paperclip, Plus, Trash2, X } from "lucide-react";
import { Dropdown, menu, item } from "../../Dropdown";
import { card, primaryBtn } from "../../LeafUI";
import DeleteNote from "./DeleteNote";
import FilePreview from "./FilePreview";
import { downloadNoteAttachment, downloadNoteContent } from "../utilities/downloadNote";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../../../../../components/ui/dropdown-menu";

import { Skeleton } from "../../../../../components/ui/skeleton";
import { handleResponse } from "../../../../../utils/handleErrors";
import { getSubjects } from "../../api/subject.api";
import { getNoteById, createNoteApi, updateNoteApi, autosaveNoteApi } from "../api/notesFlies.api";
import type { Note } from "../interface/notes";
import RichTextEditor from "./Richtexteditor";

type SaveStatus = "idle" | "saving" | "saved" | "error";

export default function NoteEditorPage() {
  const { noteId: routeNoteId } = useParams<{ noteId: string }>();
  const isNew = !routeNoteId || routeNoteId === "new";
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [noteId, setNoteId] = useState<string | undefined>(isNew ? undefined : routeNoteId);
  const [title, setTitle] = useState("");
  const [subjectId, setSubjectId] = useState<string | undefined>();
  const [content, setContent] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [status, setStatus] = useState<SaveStatus>("idle");

  const [confirming, setConfirming] = useState(false);
  const creating = useRef(false);
  const hydrated = useRef(false); // avoid autosaving right after loading an existing note

  const { data: subjects, isLoading: subjectsLoading } = useQuery({
    queryKey: ["subjects"],
    queryFn: getSubjects,
  });

  const { data: noteData, isLoading: noteLoading } = useQuery({
    queryKey: ["note", noteId],
    queryFn: () => getNoteById(noteId!),
    enabled: !!noteId,
  });

  // Hydrate local state once when editing an existing note
  useEffect(() => {
    if (noteData?.note && !hydrated.current) {
      const note = noteData.note;
      setTitle(note.title);
      setContent(note.content ?? "");
      setTags(note.tags ?? []);
      setSubjectId(
        typeof note.subjectId === "string" ? note.subjectId : note.subjectId?._id
      );
      hydrated.current = true;
    }
  }, [noteData]);

  // Default to the first subject for brand-new notes once subjects load
  useEffect(() => {
    if (isNew && !subjectId && subjects && subjects.length > 0) {
      setSubjectId(subjects[0]._id);
    }
  }, [isNew, subjectId, subjects]);

  const buildFormData = () => {
    const fd = new FormData();
    fd.append("title", title || "Untitled note");
    fd.append("content", content);
    fd.append("tags", JSON.stringify(tags));
    if (pendingFile) fd.append("file", pendingFile);
    return fd;
  };

  // Full multipart save — only needed to create the note the very first time
  // (no id yet) or when a file is attached (the lightweight autosave route
  // deliberately never touches files).
  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!subjectId) throw new Error("Pick a course first");
      const fd = buildFormData();
      if (!noteId) {
        if (creating.current) throw new Error("Still creating this note");
        creating.current = true;
        const res = await createNoteApi(subjectId, fd).catch((e) => { creating.current = false; throw e; });
        return res.note;
      }
      const res = await updateNoteApi(noteId, fd);
      return res.note;
    },
    onMutate: () => setStatus("saving"),
    onSuccess: (note: Note) => {
      setStatus("saved");
      setPendingFile(null);
      if (!noteId) {
        setNoteId(note._id);
        navigate(`/dashboard/notes/note/${note._id}`, { replace: true });
      }
      queryClient.invalidateQueries({ queryKey: ["notes"] });
      queryClient.invalidateQueries({ queryKey: ["note", note._id] });
    },
    onError: (err) => {
      setStatus("error");
      handleResponse({ error: err });
    },
  });

  // Lightweight autosave — everyday typing on an existing note. Skips
  // multer/Cloudinary entirely, so it's cheap to fire on every debounce tick.
  const autosaveMutation = useMutation({
    mutationFn: () => autosaveNoteApi(noteId!, { title, content, tags }),
    onMutate: () => setStatus("saving"),
    onSuccess: () => {
      setStatus("saved");
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
    onError: (err) => {
      setStatus("error");
      handleResponse({ error: err });
    },
  });

  // Debounced autosave whenever title/content/tags change after initial load.
  // First save for a brand-new note must go through the full multipart create
  // call (it needs a subject + returns the new id); every save after that
  // uses the lightweight PATCH autosave route.
  useEffect(() => {
    if (!subjectId) return;
    if (isNew && !noteId && !title && !content && tags.length === 0) return; // nothing to save yet
    const t = setTimeout(() => {
      if (noteId) autosaveMutation.mutate();
      else if (!creating.current) saveMutation.mutate();
    }, 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, content, tags, subjectId, noteId]);

  // File attachments save immediately rather than waiting on the debounce
  useEffect(() => {
    if (pendingFile && subjectId) saveMutation.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingFile]);

  const addTag = () => {
    const t = tagInput.trim().replace(/^#/, "");
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setTagInput("");
  };

  if (noteLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const subjectOptions = (subjects ?? []).map((s) => ({ value: s._id, label: s.name }));
  const saved = noteData?.note;
  const current = saved && { ...saved, title, content };
  const words = content.replace(/<[^>]*>/g, " ").split(/\s+/).filter(Boolean).length;

  return (
    <div className="max-w-4xl mx-auto space-y-4 pb-10">
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={() => navigate(subjectId ? `/dashboard/notes/viewNotes/${subjectId}` : "/dashboard/notes")} className="flex items-center gap-1.5 text-sm cursor-pointer text-neutral-500 hover:text-neutral-900 dark:hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Back to notes
        </button>
        <div className="flex items-center gap-3">
          <SaveIndicator status={status} />
          <button type="button" className={primaryBtn} disabled={!subjectId || status === "saving"} onClick={() => saveMutation.mutate()}>Save</button>
          {current && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" aria-label="Note actions" className="rounded-lg p-2 cursor-pointer text-neutral-400 hover:bg-neutral-100 dark:hover:bg-white/10"><MoreVertical className="w-5 h-5" /></button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className={`${menu} min-w-[170px]`}>
                <DropdownMenuItem className={item} onSelect={() => downloadNoteContent(current)}><Download className="w-4 h-4" />Download</DropdownMenuItem>
                {current.fileUrl && <DropdownMenuItem className={item} onSelect={() => downloadNoteAttachment(current)}><Paperclip className="w-4 h-4" />Attachment</DropdownMenuItem>}
                <DropdownMenuItem className={`${item} text-rose-500`} onSelect={() => setConfirming(true)}><Trash2 className="w-4 h-4" />Delete</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      <div className={`${card} p-5 sm:p-6 space-y-4`}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Enter note title…" aria-label="Note title" className="w-full text-2xl sm:text-3xl font-semibold bg-transparent outline-none text-neutral-900 dark:text-white" />
        <p className="text-xs text-neutral-500">{words} words{saved ? ` · Updated ${new Date(saved.updatedAt).toLocaleDateString()}` : ""}</p>
        <div className="flex flex-wrap items-center gap-3 border-t border-neutral-200 dark:border-white/10 pt-4">
          {isNew && !noteId ? (
            <div className="w-56"><Dropdown label="Course" value={subjectId} options={subjectOptions} onChange={setSubjectId} placeholder={subjectsLoading ? "Loading..." : "Select a course"} /></div>
          ) : (
            <span className="rounded-lg bg-neutral-100 dark:bg-[#131313] px-3 py-2 text-sm text-neutral-600 dark:text-neutral-300">{subjectOptions.find((s) => s.value === subjectId)?.label ?? "Course"}</span>
          )}
          {tags.map((tag) => (
            <span key={tag} className="flex items-center gap-1 rounded-full bg-[#a2509f]/15 text-[#d16bcc] px-2.5 py-1 text-xs">
              #{tag}
              <button type="button" aria-label={`Remove ${tag}`} className="cursor-pointer" onClick={() => setTags(tags.filter((t) => t !== tag))}><X className="w-3 h-3" /></button>
            </span>
          ))}
          <span className="flex items-center gap-1">
            <input value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())} placeholder="Add tag" aria-label="Add tag" className="w-24 text-xs bg-transparent outline-none border-b border-dashed border-neutral-500 dark:text-white" />
            <button type="button" aria-label="Add tag" className="cursor-pointer text-neutral-400" onClick={addTag}><Plus className="w-4 h-4" /></button>
          </span>
          <label className="ml-auto flex items-center gap-1.5 text-xs rounded-lg border border-neutral-200 dark:border-white/10 px-3 py-2 cursor-pointer text-neutral-600 dark:text-neutral-300 hover:border-[#d16bcc]">
            <Paperclip className="w-3.5 h-3.5" />
            {pendingFile ? pendingFile.name : saved?.fileUrl ? "Replace file" : "Attach file"}
            <input type="file" className="hidden" disabled={!subjectId} onChange={(e) => setPendingFile(e.target.files?.[0] ?? null)} />
          </label>
        </div>
        {saved?.fileUrl && <a href={saved.fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-[#d16bcc]"><Paperclip className="w-4 h-4" />Open attached file</a>}
      </div>

      {saved?.fileUrl && <FilePreview note={saved} />}

      <RichTextEditor content={content} onChange={setContent} />

      {!subjectsLoading && !subjects?.length && <p className="text-sm text-amber-500">Create a subject first so this note has somewhere to live.</p>}

      <DeleteNote open={confirming} note={saved ?? null} onClose={() => setConfirming(false)} onDeleted={() => navigate("/dashboard/notes")} />
    </div>
  );
}

const SaveIndicator = ({ status }: { status: SaveStatus }) => (
  <span role="status" className={`text-xs ${status === "error" ? "text-rose-500" : "text-neutral-500"}`}>
    {{ idle: "", saving: "Saving...", saved: "Saved", error: "Not saved" }[status as "idle" | "saving" | "saved" | "error"]}
  </span>
);
