import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Skeleton } from "../../../components/ui/skeleton";
import { ChevronRight, Search, type LucideIcon } from "lucide-react";

export const card = "rounded-2xl border border-neutral-200 dark:border-white/5 bg-white dark:bg-[#1d1d1d]";
export const tile = "flex items-center justify-center rounded-2xl bg-neutral-100 dark:bg-[#131313] text-neutral-500";
export const primaryBtn = "rounded-lg border border-[#d16bcc] bg-[#a2509f] px-6 py-2.5 text-sm font-semibold text-white! cursor-pointer hover:bg-[#b25aae] disabled:opacity-50";
export const field = "w-full rounded-lg border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#131313] px-4 py-2.5 text-sm text-neutral-900 dark:text-white outline-none focus:border-[#d16bcc]";

export const PageHeader = ({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) => (
  <div className="flex flex-wrap items-center gap-6">
    <svg width="100" height="78" viewBox="0 0 100 78" fill="none" stroke="currentColor" className="text-neutral-400 dark:text-neutral-600" aria-hidden>
      <path d="M4 54 50 76l46-22-46-22z" />
      <path d="M22 45v8l28 13 28-13v-8M22 45l28-13 28 13-28 13zM26 36v8M74 36v8M26 36l24-11 24 11-24 11z" />
      <path d="M50 40c-9-4-6-13 9-14 1 10-3 14-9 14zm0 0 5-8" stroke="#d16bcc" />
    </svg>
    <div className="flex-1 min-w-[200px]">
      <h1 className="text-xl font-semibold text-neutral-900 dark:text-white">{title}</h1>
      <p className="text-sm text-neutral-500 dark:text-neutral-400">{subtitle}</p>
    </div>
    {action}
  </div>
);

export const SearchBar = ({ value, onChange, placeholder, children }: { value: string; onChange: (v: string) => void; placeholder: string; children?: ReactNode }) => {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f") { e.preventDefault(); ref.current?.focus(); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <div className="flex items-center gap-3 rounded-xl bg-neutral-100 dark:bg-[#292929] px-4 py-2.5 focus-within:ring-1 focus-within:ring-[#d16bcc]">
      <Search className="w-4 h-4 text-neutral-400" />
      <input ref={ref} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="flex-1 min-w-0 bg-transparent text-sm outline-none text-neutral-900 dark:text-white" />
      {children}
      <kbd className="hidden sm:block rounded border border-neutral-500/50 px-1.5 text-xs text-neutral-400">⌘ / Ctrl F</kbd>
    </div>
  );
};

export function useDebounced(value: string, ms = 350) {
  const [late, setLate] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setLate(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return late;
}

export const CardsSkeleton = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true" aria-label="Loading">
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <div key={i} className={`${card} p-5 space-y-4`}>
        <Skeleton className="h-12 w-12 rounded-2xl" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-9 w-full rounded-lg" />
      </div>
    ))}
  </div>
);

export const EmptyPanel = ({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: ReactNode }) => (
  <div className={`${card} relative overflow-hidden flex flex-col items-center text-center px-6 py-16 gap-3`}>
    <Icon className="absolute -right-8 -bottom-8 w-48 h-48 text-neutral-500/10" />
    <div className={`${tile} w-20 h-20`}><Icon className="w-9 h-9" /></div>
    <p className="font-semibold text-neutral-900 dark:text-white">{title}</p>
    <p className="text-sm text-neutral-500 mb-3">{text}</p>
    {action}
  </div>
);

export type Choice = { icon: LucideIcon; title: string; text: string; onClick: () => void };

export const StepDrawer = ({ open, title, step, detail, choices, onClose, children }: { title: string; step: 1 | 2; detail: string; choices: Choice[]; open: boolean; onClose: () => void; children: ReactNode }) => {
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, onClose]);
  const dot = (on: boolean) => <span className={`inline-block w-5 h-5 mr-3 align-middle rounded-full border ${on ? "border-[#d16bcc] bg-[#a2509f]" : "border-neutral-500"}`} />;
  return createPortal(
    <AnimatePresence>
      {open && (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} className="h-full w-full max-w-3xl overflow-y-auto sm:rounded-l-3xl bg-white dark:bg-[#1d1d1d] p-6 sm:p-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-white">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg bg-neutral-100 dark:bg-[#292929] p-2 text-neutral-700 dark:text-white"><ChevronRight className="w-5 h-5" /></button>
        </div>
        <p className="text-sm text-neutral-500">{dot(step === 1)}Step 1 of 2: Choose an action</p>
        {step === 1 && (
          <div className="ml-8 mt-4 grid sm:grid-cols-2 gap-3 border-y border-neutral-200 dark:border-white/10 py-4">
            {choices.map((c) => (
              <button key={c.title} type="button" onClick={c.onClick} className="flex gap-4 rounded-xl p-4 text-left hover:bg-neutral-100 dark:hover:bg-white/5">
                <c.icon className="w-7 h-7 shrink-0 text-neutral-400" />
                <span><b className="block text-sm text-neutral-900 dark:text-white">{c.title}</b><span className="text-xs text-neutral-500">{c.text}</span></span>
              </button>
            ))}
          </div>
        )}
        <p className="mt-6 text-sm text-neutral-500">{dot(step === 2)}Step 2 of 2: {detail}</p>
        {step === 2 && <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="ml-8 mt-4">{children}</motion.div>}
      </motion.div>
    </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
