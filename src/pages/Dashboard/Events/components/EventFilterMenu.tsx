import { useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Filter } from "lucide-react";
import { cn } from "../../../../lib/utils";

export type FilterSection = {
  label: string;
  value: string;
  /** The value that means "not filtering". */
  initial: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
};

export const EventFilterMenu = ({ sections, onReset }: { sections: FilterSection[]; onReset: () => void }) => {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const section = sections.find((s) => s.label === picked);
  const row =
    "w-full flex items-center justify-between gap-3 px-4 py-3 text-sm text-left cursor-pointer outline-none " +
    "text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 " +
    "dark:hover:bg-white/8 dark:hover:text-white focus-visible:bg-neutral-100 dark:focus-visible:bg-white/8";
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const count = sections.filter((s) => s.value !== s.initial).length;

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        aria-label={count ? `Filters, ${count} on` : "Filters"}
        aria-expanded={open}
        onClick={() => {
          setPicked(null);
          setOpen(!open);
        }}
        className={cn(
          "relative w-14 h-14 rounded-full border flex items-center justify-center cursor-pointer transition-colors",
          "border-violet-300 bg-violet-100 text-[#4b0082] hover:bg-violet-200",
          "dark:border-[#9d4edd]/50 dark:bg-[#9d4edd]/25 dark:text-[#e2a8ff] dark:hover:bg-[#9d4edd]/35",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500",
        )}
      >
        <Filter className="w-5 h-5" />
        {count > 0 && (
          <span className="absolute top-0 right-0 w-3 h-3 rounded-full bg-[#7c3aed] dark:bg-[#e2a8ff] ring-2 ring-white dark:ring-black" />
        )}
      </button>

      {open && (
        <div
          role="group"
          aria-label="Filter events"
          className="absolute right-0 top-full mt-3 z-40 w-60 max-h-[60dvh] overflow-y-auto rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] shadow-2xl"
        >
          {section ? (
            <>
              <button type="button" className={cn(row, "!justify-start border-b border-neutral-200 dark:border-neutral-800 font-semibold")} onClick={() => setPicked(null)}>
                <ChevronLeft className="w-4 h-4" /> {section.label}
              </button>
              {section.options.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={o.value === section.value}
                  className={cn(row, o.value === section.value && "bg-neutral-100 dark:bg-white/8 !text-neutral-900 dark:!text-white")}
                  onClick={() => {
                    section.onChange(o.value);
                    setOpen(false);
                    button.current?.focus();
                  }}
                >
                  {o.label}
                  {o.value === section.value && <Check className="w-4 h-4 shrink-0" />}
                </button>
              ))}
            </>
          ) : (
            <>
              {sections.map((s) => (
                <button key={s.label} type="button" className={row} onClick={() => setPicked(s.label)}>
                  <span className={cn(s.value !== s.initial && "text-neutral-900 dark:text-white")}>{s.label}</span>
                  <span className="flex items-center gap-1 min-w-0 text-xs">
                    <span className="truncate">{s.options.find((o) => o.value === s.value)?.label}</span>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </span>
                </button>
              ))}
              {count > 0 && (
                <button type="button" className={cn(row, "border-t border-neutral-200 dark:border-neutral-800 !text-[#7c3aed]")} onClick={() => { onReset(); setOpen(false); }}>
                  Reset filters
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};