import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { field, primaryBtn } from "../../LeafUI";
import type { Subject } from "../../types/Note";
import { editSubjectApi } from "../../api/subject.api";
import { handleResponse } from "../../../../../utils/handleErrors";

interface EditSubjectModalProps {
  open: boolean;
  onClose: () => void;
  subject: Subject | null;
}

interface FormState {
  name: string;
  code: string;
  unit: string;
}

interface FormErrors {
  name?: string;
  code?: string;
  unit?: string;
}

const EditSubject: React.FC<EditSubjectModalProps> = ({ open, onClose, subject }) => {
  const [form,   setForm]   = useState<FormState>({ name: "", code: "", unit: "" });
  const [errors, setErrors] = useState<FormErrors>({});

  const queryClient = useQueryClient();

  /* Sync form when subject changes */
  useEffect(() => {
    if (subject) {
      setForm({
        name: subject.name  ?? "",
        code: subject.code  ?? "",
        unit: String(subject.unit ?? ""),
      });
      setErrors({});
    }
  }, [subject]);

  const { mutate, isPending } = useMutation({
    mutationFn: (payload: Partial<Subject>) =>
      editSubjectApi(subject?._id ?? "", payload),
    onSuccess: () => {
      handleResponse({ successMsg: "Subject updated successfully", successCondition: true });
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      onClose();
    },
    onError: (error) => handleResponse({ error }),
  });

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!form.name.trim()) e.name = "Subject name is required";
    if (!form.code.trim()) e.code = "Course code is required";
    if (!form.unit || isNaN(Number(form.unit))) e.unit = "A valid unit number is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    mutate({
      name: form.name.trim(),
      code: form.code.trim(),
      unit: Number(form.unit),
    });
  };

  const handleClose = () => {
    if (isPending) return;
    onClose();
  };

  const set = (key: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} onClick={handleClose} className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
          <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Edit Subject" className="h-full w-full max-w-xl overflow-y-auto sm:rounded-l-3xl bg-white dark:bg-[#1d1d1d] p-6 sm:p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-neutral-900 dark:text-white">Edit Subject</h2>
              <button type="button" onClick={handleClose} aria-label="Close" className="rounded-lg bg-neutral-100 dark:bg-[#292929] p-2 cursor-pointer text-neutral-700 dark:text-white"><ChevronRight className="w-5 h-5" /></button>
            </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        {([["name", "Subject name"], ["code", "Course code"], ["unit", "Credit units"]] as const).map(([key, label]) => (
          <label key={key} className="block space-y-1.5 text-sm text-neutral-500">
            {label}
            <input value={form[key]} onChange={set(key)} inputMode={key === "unit" ? "numeric" : "text"} className={field} />
            {errors[key] && <span className="block text-xs text-rose-500">{errors[key]}</span>}
          </label>
        ))}
        <button type="submit" disabled={isPending} className={primaryBtn}>{isPending ? "Saving..." : "Save Changes"}</button>
      </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default EditSubject;
