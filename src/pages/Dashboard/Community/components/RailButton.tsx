import { cn } from "../../../../lib/utils";

export const RailButton = ({ label, active, onClick, children }: { label: string; active: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button type="button" title={label} aria-label={label} aria-pressed={active} onClick={onClick}
    className={cn("w-11 h-11 shrink-0 flex items-center justify-center rounded-xl text-sm font-semibold cursor-pointer transition-colors",
      active ? "bg-[#7c3aed] text-white ring-2 ring-offset-2 ring-[#7c3aed] ring-offset-neutral-200 dark:ring-offset-black" : "bg-white dark:bg-[#1a1a1a] hover:bg-violet-100 dark:hover:bg-[#7c3aed]/30")}>
    {children}
  </button>
);
