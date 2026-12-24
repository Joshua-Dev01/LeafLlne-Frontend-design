import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown, type LucideIcon } from "lucide-react";
import { cn } from "../../../../lib/utils";

export type EventSelectOption = {
  value: string;
  label: string;
  icon?: LucideIcon;
  /** CSS background for the icon tile (used by categories). */
  tile?: string;
};

// Radix does not allow an empty string as an item value.
const EMPTY = "__all";

export const EventSelect = ({
  label,
  value,
  onChange,
  options,
  icon: Icon,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: EventSelectOption[];
  icon?: LucideIcon;
  className?: string;
}) => {
  const current = options.find((o) => o.value === value);
  const TriggerIcon = current?.icon ?? Icon;
  const filtering = value !== "" && options.some((o) => o.value === "");

  return (
    <Select.Root value={value || EMPTY} onValueChange={(v) => onChange(v === EMPTY ? "" : v)}>
      <Select.Trigger
        aria-label={label}
        className={cn(
          "group h-11 min-w-[158px] inline-flex items-center gap-2.5 rounded-md border pl-1.5 pr-3 text-left cursor-pointer outline-none transition-colors",
          "bg-white dark:bg-[#111111] border-neutral-200 dark:border-neutral-800",
          "hover:border-violet-300 dark:hover:border-[#9d4edd]/60 focus-visible:ring-2 focus-visible:ring-violet-500/40",
          "data-[state=open]:border-[#7c3aed]",
          filtering && "border-violet-400 bg-violet-50 dark:bg-[#9d4edd]/10 dark:border-[#9d4edd]/60",
          className,
        )}
      >
        {TriggerIcon && (
          <span className="w-8 h-8 shrink-0 rounded flex items-center justify-center bg-violet-100 text-[#4b0082] dark:bg-[#9d4edd]/20 dark:text-[#d9b8ff]">
            <TriggerIcon className="w-4 h-4" />
          </span>
        )}
        <span className="flex-1 min-w-0 leading-tight">
          <span className="block text-[11px] text-neutral-500 dark:text-neutral-400">{label}</span>
          <span className="block truncate text-sm font-medium text-neutral-900 dark:text-white">
            <Select.Value>{current?.label}</Select.Value>
          </span>
        </span>
        <ChevronDown className="w-4 h-4 shrink-0 text-neutral-400 transition-transform group-data-[state=open]:rotate-180" />
      </Select.Trigger>

      <Select.Portal>
        <Select.Content
          position="popper"
          sideOffset={6}
          className={cn(
            "z-[70] w-[var(--radix-select-trigger-width)] min-w-[220px] overflow-hidden rounded-lg",
            "border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141414]",
            "shadow-xl shadow-violet-950/15 dark:shadow-black/60 border-t-2 border-t-[#7c3aed] dark:border-t-[#9d4edd]",
          )}
        >
          <Select.Viewport className="p-1.5 max-h-[min(340px,var(--radix-select-content-available-height))]">
            {options.map((o) => (
              <Select.Item
                key={o.value || EMPTY}
                value={o.value || EMPTY}
                className={cn(
                  "relative flex items-center gap-2.5 rounded-md py-2 pl-3 pr-8 text-sm cursor-pointer select-none outline-none",
                  "text-neutral-700 dark:text-neutral-300",
                  "data-[highlighted]:bg-neutral-100 dark:data-[highlighted]:bg-white/8",
                  "data-[state=checked]:font-semibold data-[state=checked]:text-[#4b0082] dark:data-[state=checked]:text-[#d9b8ff]",
                  "before:absolute before:left-0 before:inset-y-2 before:w-[3px] before:rounded-full data-[state=checked]:before:bg-[#7c3aed]",
                )}
              >
                {o.icon && (
                  <span
                    className={cn(
                      "w-6 h-6 shrink-0 rounded flex items-center justify-center",
                      o.tile ? "text-white" : "bg-neutral-100 dark:bg-white/8",
                    )}
                    style={o.tile ? { background: o.tile } : undefined}
                  >
                    <o.icon className="w-3.5 h-3.5" />
                  </span>
                )}
                <Select.ItemText>{o.label}</Select.ItemText>
                <Select.ItemIndicator className="absolute right-2.5">
                  <Check className="w-4 h-4" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
};