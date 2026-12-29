import { AnimatePresence, motion } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteSubjectApi } from "../../api/subject.api";
import type { Subject } from "../../types/Note";
import { handleResponse } from "../../../../../utils/handleErrors";

interface Props {
  open: boolean;
  onClose: () => void;
  subject: Subject | null;
}

const DeleteSubject: React.FC<Props> = ({ open, onClose, subject }) => {
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: () => deleteSubjectApi(subject?._id ?? ""),
    onSuccess: () => {
      handleResponse({ successMsg: "Subject deleted", successCondition: true });
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      onClose();
    },
    onError: (error) => handleResponse({ error }),
  });

  const handleClose = () => { if (!isPending) onClose(); };

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={handleClose} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div initial={{ scale: 0.92, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }} onClick={(e) => e.stopPropagation()} role="alertdialog" aria-modal="true" aria-label="Delete Subject" className="w-full max-w-sm space-y-4 rounded-2xl bg-white dark:bg-[#1d1d1d] border border-neutral-200 dark:border-white/10 p-6">
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">Delete Subject</h2>
            <p className="text-sm text-neutral-500">Delete <b className="text-neutral-900 dark:text-white">{subject?.name}</b>? This can’t be undone.</p>
            <div className="flex gap-3">
              <button type="button" onClick={() => mutate()} disabled={isPending} className="rounded-lg bg-rose-600 px-6 py-2.5 text-sm font-semibold text-white! cursor-pointer disabled:opacity-50">{isPending ? "Deleting..." : "Delete Subject"}</button>
              <button type="button" onClick={handleClose} disabled={isPending} className="rounded-lg bg-neutral-100 dark:bg-[#292929] px-6 py-2.5 text-sm text-neutral-700 dark:text-white cursor-pointer">Cancel</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DeleteSubject;
