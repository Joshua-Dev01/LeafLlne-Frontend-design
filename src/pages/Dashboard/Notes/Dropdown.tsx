import { Check, ChevronDown } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../../../components/ui/dropdown-menu";
import { field } from "./LeafUI";

export const menu = "rounded-xl p-1 bg-white dark:bg-[#1d1d1d] border border-neutral-200 dark:border-white/10 shadow-xl max-h-72 overflow-y-auto";
export const item = "flex items-center gap-2 rounded-lg px-3 py-2 text-sm cursor-pointer";

type Props = { value?: string | number; options: { value: string | number; label: string }[]; onChange: (v: string) => void; placeholder?: string; label?: string };

export const Dropdown = ({ value, options, onChange, placeholder = "Select", label }: Props) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <button type="button" aria-label={label} className={`${field} flex items-center justify-between gap-3 cursor-pointer`}>
        <span className="truncate">{options.find((o) => o.value === value)?.label ?? placeholder}</span>
        <ChevronDown className="w-4 h-4 shrink-0" />
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" className={`${menu} min-w-[200px]`}>
      {options.map((o) => (
        <DropdownMenuItem key={o.value} onSelect={() => onChange(String(o.value))} className={`${item} justify-between`}>
          {o.label}
          {o.value === value && <Check className="w-4 h-4 text-[#d16bcc]" />}
        </DropdownMenuItem>
      ))}
    </DropdownMenuContent>
  </DropdownMenu>
);
