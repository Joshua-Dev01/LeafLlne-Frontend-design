import { useState } from "react";
import { Select } from "antd";
import { useNavigate } from "react-router-dom";
import { StepDrawer, primaryBtn, field } from "../../LeafUI";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { UploadCloud, PenLine } from "lucide-react";

import { createNoteApi } from "../api/notesFlies.api";
import { getSubjects } from "../../api/subject.api";
import { handleResponse } from "../../../../../utils/handleErrors";
interface AddNoteModalProps {
  /** Pre-selected subject (used from a subject's own notes page). If omitted,
   * a course dropdown is shown so the user can pick one (unified notes view). */
  subjectId?: string;
}

const AddNoteModal = ({ subjectId: fixedSubjectId }: AddNoteModalProps) => {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | undefined>();
  const queryClient = useQueryClient();

  const { data: subjects, isLoading: subjectsLoading } = useQuery({
    queryKey: ["subjects"],
    queryFn: getSubjects,
    enabled: open && !fixedSubjectId,
  });

  const subjectId = fixedSubjectId ?? selectedSubjectId;

  const reset = () => {
    setTitle("");
    setDescription("");
    setFile(null);
    setSelectedSubjectId(undefined);
  };

  const { mutate, isPending } = useMutation({
    mutationFn: (formData: FormData) => createNoteApi(subjectId!, formData),
    onSuccess: () => {
      handleResponse({ successCondition: true, successMsg: "Note added 🎉" });
      queryClient.invalidateQueries({ queryKey: ["notes"] });
      reset();
      setOpen(false);
    },
    onError: (error) => handleResponse({ error }),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      handleResponse({ error: { message: "Title is required" } });
      return;
    }
    if (!subjectId) {
      handleResponse({ error: { message: "Pick a course first" } });
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    if (description) formData.append("description", description);
    // field name must be "file" — matches multer's upload.single("file") on the backend
    if (file) formData.append("file", file);

    mutate(formData);
  };

  return (
    <>
      <button type="button" onClick={() => { setStep(1); setOpen(true); }} className={primaryBtn}>Add Note</button>

      <StepDrawer open={open} title="Add Note" step={step} detail="Note details" onClose={() => setOpen(false)} choices={[
          { icon: PenLine, title: "Write a Note", text: "Type it in the LeafLine editor.", onClick: () => navigate("/dashboard/notes/new") },
          { icon: UploadCloud, title: "Upload a File", text: "Save a PDF, image or document to a course.", onClick: () => setStep(2) },
        ]}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!fixedSubjectId && (
            <div>
              <label className="text-gray-500 dark:text-gray-400 font-medium text-sm block mb-1">Course</label>
              <Select
                className="w-full"
                loading={subjectsLoading}
                value={selectedSubjectId}
                placeholder="Select a course"
                options={(subjects ?? []).map((s) => ({ value: s._id, label: s.name }))}
                onChange={(v) => setSelectedSubjectId(v)}
              />
            </div>
          )}

          <div>
            <label className="text-gray-500 dark:text-gray-400 font-medium text-sm block mb-1">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Chapter 3 — Cell Structure"
              className={field}
            />
          </div>

          <div>
            <label className="text-gray-500 dark:text-gray-400 font-medium text-sm block mb-1">Description</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional short summary"
              className={field}
            />
          </div>

          <div>
            <label className="text-gray-500 dark:text-gray-400 font-medium text-sm block mb-1">File (optional)</label>
            <label
              htmlFor="note-file"
              className="flex items-center gap-2 justify-center border-2 border-dashed border-gray-300 dark:border-[#3a3740] rounded-xl py-6 cursor-pointer text-gray-500 dark:text-gray-400 hover:border-blue-400 transition"
            >
              <UploadCloud className="w-5 h-5" />
              <span className="text-sm">{file ? file.name : "PDF, image, or document"}</span>
            </label>
            <input
              id="note-file"
              type="file"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </div>

          <button type="submit" disabled={isPending} className={primaryBtn}>
            {isPending ? "Uploading..." : "Add Note"}
          </button>
        </form>
        </StepDrawer>
    </>
  );
};

export default AddNoteModal;