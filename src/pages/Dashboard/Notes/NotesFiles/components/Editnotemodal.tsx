import { useEffect, useState } from "react";
import { SidePanel } from "./NoteParts";
import { primaryBtn, field } from "../../LeafUI";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UploadCloud } from "lucide-react";

import { updateNoteApi } from "../api/notesFlies.api";
import { handleResponse } from "../../../../../utils/handleErrors";
import type { Note } from "../interface/notes";

interface EditNoteModalProps {
  note: Note | null;
  open: boolean;
  onClose: () => void;
}

const EditNoteModal = ({ note, open, onClose }: EditNoteModalProps) => {
  const [title, setTitle] = useState(note?.title ?? "");
  const [description, setDescription] = useState(note?.description ?? "");
  const [file, setFile] = useState<File | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    setTitle(note?.title ?? "");
    setDescription(note?.description ?? "");
    setFile(null);
  }, [note]);

  const { mutate, isPending } = useMutation({
    mutationFn: (formData: FormData) => updateNoteApi(note!._id, formData),
    onSuccess: () => {
      handleResponse({ successCondition: true, successMsg: "Note updated" });
      queryClient.invalidateQueries({ queryKey: ["notes"] });
      onClose();
    },
    onError: (error) => handleResponse({ error }),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note) return;

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    if (file) formData.append("file", file);

    mutate(formData);
  };

  return (
    <SidePanel open={open} title="Edit Note" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-gray-500 font-medium text-sm block mb-1">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={field}
          />
        </div>

        <div>
          <label className="text-gray-500 font-medium text-sm block mb-1">Description</label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={field}
          />
        </div>

        <div>
          <label className="text-gray-500 font-medium text-sm block mb-1">
            Replace file (optional)
          </label>
          <label
            htmlFor="edit-note-file"
            className="flex items-center gap-2 justify-center border-2 border-dashed border-gray-300 rounded-xl py-6 cursor-pointer text-gray-500 hover:border-blue-400 transition"
          >
            <UploadCloud className="w-5 h-5" />
            <span className="text-sm">{file ? file.name : "Keep current file"}</span>
          </label>
          <input
            id="edit-note-file"
            type="file"
            className="hidden"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </div>

        <button type="submit" disabled={isPending} className={primaryBtn}>
          {isPending ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </SidePanel>
  );
};

export default EditNoteModal;