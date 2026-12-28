import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CaretRightIcon, CheckIcon, ImageSquareIcon } from "@phosphor-icons/react";
import { fail } from "../../pages/Dashboard/Events/components/eventShared";
import { apiPost } from "../../services/apiCall";


const soft = "rounded-lg bg-neutral-100 hover:bg-neutral-200 dark:bg-white/5 dark:hover:bg-white/10 cursor-pointer";
const card = "mt-6 rounded-xl border border-neutral-200 dark:border-white/5 bg-neutral-50 dark:bg-[#111111] p-5 sm:p-6";
const primary = "rounded-lg px-5 py-2.5 text-sm font-semibold text-white bg-[#9d4edd] hover:bg-[#8b3cc9] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";

// Account spaces (not community circles). The backend needs this endpoint.
const createWorkspaceApi = (body: FormData) =>
  apiPost<{ id: string }, FormData>("/workspaces", body, {
    headers: { "Content-Type": "multipart/form-data" },
  });

const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_AVATAR = 5 * 1024 * 1024;

const StepTitle = ({ number, title, active, done }: { number: number; title: string; active: boolean; done?: boolean }) => (
  <div className="flex items-center gap-3 text-sm">
    <span className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center border ${done ? "border-transparent bg-[#9d4edd] text-white" : active ? "border-neutral-500" : "border-neutral-300 dark:border-neutral-700"}`}>
      {done && <CheckIcon weight="bold" className="w-3.5 h-3.5" />}
    </span>
    <p className="text-neutral-500">
      Step {number} of 2 · <span className={active ? "text-neutral-900 dark:text-white" : ""}>{title}</span>
    </p>
  </div>
);

const Panel = ({ onClose }: { onClose: () => void }) => {
  const qc = useQueryClient();
  const still = useReducedMotion();
  const create = useMutation({ mutationFn: createWorkspaceApi, onError: fail });
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [avatar, setAvatar] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [twoFactor, setTwoFactor] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const valid = name.trim().length >= 2;

  useEffect(() => {
    if (!avatar) return setPreview("");
    const url = URL.createObjectURL(avatar);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [avatar]);

  const pickAvatar = (file?: File) => {
    if (!file) return;
    if (!AVATAR_TYPES.includes(file.type)) return void toast.error("Use a jpeg, png, webp or gif image");
    if (file.size > MAX_AVATAR) return void toast.error("Image must be 5 MB or less");
    setAvatar(file);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid || create.isPending) return;
    if (step === 1) return setStep(2);
    const body = new FormData();
    body.append("name", name.trim());
    body.append("description", description.trim());
    body.append("requireTwoFactor", String(twoFactor));
    if (avatar) body.append("avatar", avatar);
    create.mutate(
      body,
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: ["workspaces"] });
          toast.success(`${name.trim()} created`);
          onClose();
        },
      },
    );
  };

  return (
    <motion.div className="fixed inset-0 z-[70]" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
      <motion.div
        className="absolute inset-0 bg-black/30 dark:bg-black/50 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-label="Create new space"
        initial={still ? { opacity: 0 } : { x: "100%" }}
        animate={still ? { opacity: 1 } : { x: 0 }}
        exit={still ? { opacity: 0 } : { x: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 280 }}
        className="absolute right-0 top-2 bottom-0 w-full sm:w-[840px] sm:max-w-[calc(100%-2rem)] flex flex-col rounded-tl-3xl bg-white dark:bg-[#1a1a1a] text-neutral-900 dark:text-white shadow-2xl"
      >
        <header className="flex items-center justify-between px-6 sm:px-8 pt-8 pb-8">
          <h2 className="text-xl font-semibold">Create New Space</h2>
          <button type="button" aria-label="Close" onClick={onClose} className={`${soft} w-10 h-10 flex items-center justify-center`}>
            <CaretRightIcon weight="duotone" className="w-4 h-4" />
          </button>
        </header>

        <form onSubmit={submit} className="flex-1 overflow-y-auto px-6 sm:px-8 pb-8">
          {/* Step 1 */}
          <div className="relative pb-6">
            <span aria-hidden="true" className="absolute left-3 top-7 bottom-1 w-px bg-neutral-200 dark:bg-neutral-700" />
            <StepTitle number={1} title="Name your space" active={step === 1} done={step === 2} />
            <div className="pl-9">
              {step === 1 ? (
                <>
                  <p className="mt-1 text-xs text-neutral-500">Choose the name you’ll see across Leafline.</p>
                  <div className={card}>
                    <label htmlFor="space-name" className="block text-xs font-semibold">Space name</label>
                    <input
                      id="space-name"
                      autoFocus
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={50}
                      placeholder="Space name"
                      className="w-full bg-transparent py-3 text-sm outline-none border-b border-neutral-300 dark:border-neutral-700 focus:border-[#9d4edd] placeholder:text-neutral-500"
                    />
                    <div className="mt-5 flex justify-end">
                      <button type="submit" disabled={!valid} className={primary}>Continue</button>
                    </div>
                  </div>
                </>
              ) : (
                <p className="mt-1 flex items-center gap-2 text-xs text-neutral-500">
                  <span className="truncate">{name.trim()}</span>
                  <button type="button" onClick={() => setStep(1)} className="font-semibold text-[#9d4edd] cursor-pointer">Edit</button>
                </p>
              )}
            </div>
          </div>

          {/* Step 2 */}
          <StepTitle number={2} title="Profile details" active={step === 2} />
          {step === 2 && (
            <div className="pl-9">
              <p className="mt-1 text-xs text-neutral-500">Add an optional avatar and a short description.</p>
              <div className={card}>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); pickAvatar(e.dataTransfer.files[0]); }}
                  className="w-full min-h-48 flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-neutral-300 dark:border-neutral-800 p-4 text-center cursor-pointer hover:border-[#9d4edd]"
                >
                  {preview ? (
                    <img src={preview} alt="Avatar preview" className="w-24 h-24 rounded-full object-cover" />
                  ) : (
                    <ImageSquareIcon weight="duotone" className="w-8 h-8 text-neutral-500" />
                  )}
                  <span className="text-sm font-semibold">{avatar ? "Change avatar" : "Drop an avatar here"}</span>
                  <span className="text-xs text-neutral-500">jpeg, png, webp, or gif · max 5 MB</span>
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept={AVATAR_TYPES.join(",")}
                  className="hidden"
                  onChange={(e) => { pickAvatar(e.target.files?.[0]); e.target.value = ""; }}
                />
                {avatar && (
                  <button type="button" onClick={() => setAvatar(null)} className="mt-2 text-xs font-semibold text-[#9d4edd] cursor-pointer">Remove</button>
                )}

                <label htmlFor="space-description" className="mt-5 block text-xs font-semibold">Description (optional)</label>
                <input
                  id="space-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={200}
                  placeholder="What is this space for?"
                  className="w-full bg-transparent py-3 text-sm outline-none border-b border-neutral-300 dark:border-neutral-700 focus:border-[#9d4edd] placeholder:text-neutral-500"
                />

                <label className="mt-5 flex items-start gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={twoFactor} onChange={(e) => setTwoFactor(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#9d4edd]" />
                  <span>
                    Require two-factor authentication
                    <span className="block text-xs text-neutral-500">Members get 7 days to turn it on. You can change this later in the space’s settings.</span>
                  </span>
                </label>
                <div className="mt-5 flex justify-end gap-3">
                  <button type="button" onClick={() => setStep(1)} className={`${soft} px-5 py-2.5 text-sm font-semibold`}>Back</button>
                  <button type="submit" disabled={create.isPending} className={primary}>
                    {create.isPending ? "Creating…" : "Create space"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </form>
      </motion.aside>
    </motion.div>
  );
};

export const CreateSpaceDrawer = ({ open, onClose }: { open: boolean; onClose: () => void }) =>
  createPortal(<AnimatePresence>{open && <Panel onClose={onClose} />}</AnimatePresence>, document.body);