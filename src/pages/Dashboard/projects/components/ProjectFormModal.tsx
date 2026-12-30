import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, ChevronRight, Loader2, Lock, Users } from "lucide-react";
import { cn } from "../../../../lib/utils";
import { fieldClass } from "../../Library/components/LibraryBits";
import { useProjectMutations } from "../api/useProject";
import type { Project, ProjectFormValues, Visibility } from "../interface/ProjectType";
import { CATEGORIES, toInputDate } from "../utils/projectTheme";
import { Menu, MenuChoices } from "../../Events/components/menu";
import { Drawer } from "./Drawer";

const line =
  "w-full h-10 bg-transparent border-b border-neutral-300 dark:border-white/15 text-sm text-neutral-900 dark:text-white outline-none focus:border-[#a2509f] py-2";

const blank: ProjectFormValues = {
  title: "",
  description: "",
  category: "Computer Science",
  startDate: "",
  deadline: "",
  visibility: "private",
  color: "violet",
  icon: "folder",
};

const fromProject = (p: Project): ProjectFormValues => ({
  title: p.title,
  description: p.description,
  category: p.category,
  startDate: toInputDate(p.startDate),
  deadline: toInputDate(p.deadline),
  visibility: p.visibility,
  color: p.color,
  icon: p.icon,
});

interface Props {
  open: boolean;
  onClose: () => void;
  /** When set, the form edits this project instead of creating one. */
  project?: Project;
  onCreated?: (p: Project) => void;
}

const Label = ({ children, hint, required }: { children: React.ReactNode; hint?: React.ReactNode; required?: boolean }) => (
  <div className="flex items-center justify-between mb-1.5">
    <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-200">
      {children}
      {required && <span className="text-rose-500"> *</span>}
    </span>
    {hint && <span className="text-[11px] font-mono text-neutral-400">{hint}</span>}
  </div>
);

export const ProjectFormModal = ({ open, onClose, project, onCreated }: Props) => {
  const editing = !!project;
  const [v, setV] = useState<ProjectFormValues>(blank);
  const [touched, setTouched] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const { create, update } = useProjectMutations();
  const busy = create.isPending || update.isPending;

  // Reset every time the modal opens.
  useEffect(() => {
    if (open) {
      setV(project ? fromProject(project) : blank);
      setTouched(false);
      setStep(1);
    }
  }, [open, project]);

  const set = <K extends keyof ProjectFormValues>(k: K, val: ProjectFormValues[K]) =>
    setV((x) => ({ ...x, [k]: val }));

  const errors = {
    title: v.title.trim().length < 3 ? "Give your project a title (at least 3 characters)." : "",
    dates:
      v.startDate && v.deadline && v.deadline < v.startDate
        ? "The deadline can't be before the start date."
        : "",
  };
  const valid = !errors.title && !errors.dates;
  const hasMembers = (project?.members.length ?? 0) > 1;

  const submit = () => {
    setTouched(true);
    if (!valid || busy) return;
    if (editing && project)
      update.mutate({ id: project._id, values: v }, { onSuccess: onClose });
    else
      create.mutate(v, {
        onSuccess: (r) => {
          onClose();
          onCreated?.(r.project);
        },
      });
  };

  const vis: { key: Visibility; label: string; hint: string; icon: typeof Lock }[] = [
    { key: "private", label: "Private", hint: "Only you can see it", icon: Lock },
    { key: "team", label: "Team", hint: "Invite classmates to collaborate", icon: Users },
  ];

  const next = () => {
    setTouched(true);
    if (errors.title) return;
    setTouched(false);
    setStep(2);
  };

  const dot = (n: 1 | 2) =>
    cn(
      "mt-0.5 h-6 w-6 shrink-0 rounded-full border transition-colors",
      step > n ? "border-[#a2509f] bg-[#a2509f]" : "border-neutral-300 dark:border-white/20",
    );
  const panel = "mt-4 rounded-lg border border-neutral-200 dark:border-white/5 bg-neutral-50 dark:bg-[#111111] p-5 space-y-5";
  const action =
    "inline-flex items-center gap-2 h-10 px-5 rounded-lg text-sm font-medium text-white bg-[#a2509f] hover:bg-[#8f438c] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer";
  const reveal = {
    initial: { height: 0, opacity: 0 },
    animate: { height: "auto", opacity: 1 },
    transition: { duration: 0.35 },
    className: "overflow-hidden",
  };

  return (
    <Drawer open={open} onClose={busy ? () => undefined : onClose}>
      <div className="flex items-center justify-between gap-4 px-5 pt-8 pb-6">
        <h2 className="text-xl font-semibold text-neutral-900 dark:text-white">
          {editing ? "Edit project" : "Create new project"}
        </h2>
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          aria-label="Close"
          className="rounded-lg bg-neutral-100 dark:bg-white/5 p-2.5 text-neutral-700 dark:text-white cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <ol className="flex-1 overflow-y-auto px-5 pb-8">
        <li className="relative flex gap-3 pb-6">
          <span aria-hidden="true" className="absolute left-3 top-8 bottom-1 w-px bg-neutral-200 dark:bg-white/15" />
          <span aria-hidden="true" className={dot(1)} />
          <div className="min-w-0 flex-1">
            <button type="button" onClick={() => setStep(1)} className="text-sm text-neutral-500 cursor-pointer">
              Step 1 of 2 · <span className="text-neutral-900 dark:text-white">Name your project</span>
            </button>
            <p className="mt-1 text-xs text-neutral-500">This is what your team will see.</p>

            {step === 1 && (
              <motion.div {...reveal}>
                <div className={panel}>
                  <div>
                    <Label required hint={`${v.title.length}/100`}>Project name</Label>
                    <input
                      value={v.title}
                      onChange={(e) => set("title", e.target.value.slice(0, 100))}
                      onKeyDown={(e) => e.key === "Enter" && next()}
                      placeholder="Project name"
                      autoFocus
                      aria-invalid={touched && !!errors.title}
                      className={cn(line, touched && errors.title && "border-rose-400")}
                    />
                    {touched && errors.title && <p className="text-xs text-rose-500 mt-1">{errors.title}</p>}
                  </div>
                  <div>
                    <Label hint={`${v.description.length}/2000`}>Description</Label>
                    <textarea
                      value={v.description}
                      onChange={(e) => set("description", e.target.value.slice(0, 2000))}
                      rows={2}
                      placeholder="What is it about?"
                      className={cn(line, "h-auto resize-none")}
                    />
                  </div>
                  <div className="flex justify-end">
                    <button type="button" onClick={next} disabled={!!errors.title} className={action}>
                      Continue
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </li>

        <li className="flex gap-3">
          <span aria-hidden="true" className={dot(2)} />
          <div className="min-w-0 flex-1">
            <p className="pt-0.5 text-sm text-neutral-500">Step 2 of 2 · Project details</p>

            {step === 2 && (
              <motion.div {...reveal}>
                <div className={panel}>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <Label>Category</Label>
            <Menu
              label="Category"
              triggerClassName="w-full justify-between"
              trigger={<><span className="truncate">{v.category}</span><ChevronDown className="w-4 h-4 shrink-0" /></>}
            >
              <MenuChoices
                title="Category"
                value={v.category}
                onChange={(x) => set("category", x)}
                options={CATEGORIES.map((c) => ({ value: c, label: c }))}
              />
            </Menu>
          </div>
          <div>
            <Label>Start date</Label>
            <input
              type="date"
              value={v.startDate}
              onChange={(e) => set("startDate", e.target.value)}
              className={fieldClass}
            />
          </div>
          <div>
            <Label>Deadline</Label>
            <input
              type="date"
              value={v.deadline}
              min={v.startDate || undefined}
              onChange={(e) => set("deadline", e.target.value)}
              className={cn(fieldClass, touched && errors.dates && "border-rose-400")}
            />
          </div>
        </div>
        {touched && errors.dates && <p className="text-xs text-rose-500 -mt-3">{errors.dates}</p>}

        <div>
          <Label>Who can access this?</Label>
          <div className="grid sm:grid-cols-2 gap-3">
            {vis.map((o) => {
              const disabled = o.key === "private" && hasMembers;
              return (
                <button
                  key={o.key}
                  type="button"
                  disabled={disabled}
                  onClick={() => set("visibility", o.key)}
                  className={cn(
                    "flex items-start gap-3 rounded-xl border p-3 text-left transition cursor-pointer",
                    v.visibility === o.key
                      ? "border-[#a2509f] bg-[#a2509f]/10"
                      : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700",
                    disabled && "opacity-40 cursor-not-allowed",
                  )}
                >
                  <o.icon className="w-4 h-4 mt-0.5 text-[#a2509f]" />
                  <span>
                    <span className="block text-sm font-semibold text-neutral-900 dark:text-white">{o.label}</span>
                    <span className="block text-xs text-neutral-500">
                      {disabled ? "Remove members first to make it private" : o.hint}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      disabled={busy}
                      className="h-10 px-4 rounded-lg text-sm text-neutral-600 dark:text-neutral-300 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                    >
                      Back
                    </button>
                    <button type="button" onClick={submit} disabled={busy} className={action}>
                      {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                      {editing ? "Save changes" : "Create project"}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </li>
      </ol>
    </Drawer>
  );
};