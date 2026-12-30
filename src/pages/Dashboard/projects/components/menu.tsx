import type { ReactNode } from "react";
import * as D from "@radix-ui/react-dropdown-menu";
import { Check } from "lucide-react";
import { cn } from "../../../../lib/utils";

const row =
  "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm cursor-pointer select-none outline-none text-neutral-700 dark:text-neutral-200 data-[highlighted]:bg-neutral-100 dark:data-[highlighted]:bg-white/5 data-[disabled]:opacity-40";

export const Menu = ({
  label,
  trigger,
  triggerClassName,
  children,
}: {
  label: string;
  trigger: ReactNode;
  triggerClassName?: string;
  children: ReactNode;
}) => (
  <D.Root modal={false}>
    <D.Trigger
      aria-label={label}
      className={cn(
        "inline-flex items-center gap-2 h-10 px-3.5 rounded-lg border border-neutral-200 dark:border-white/10 text-sm text-neutral-700 dark:text-neutral-200 cursor-pointer outline-none hover:bg-neutral-100 dark:hover:bg-white/5 data-[state=open]:border-[#a2509f] focus-visible:ring-2 focus-visible:ring-[#a2509f]/50",
        triggerClassName,
      )}
    >
      {trigger}
    </D.Trigger>
    <D.Portal>
      <D.Content
        align="end"
        sideOffset={6}
        className="z-[70] min-w-52 max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#0b0b0b] p-1.5 shadow-xl shadow-black/10 dark:shadow-black/60"
      >
        {children}
      </D.Content>
    </D.Portal>
  </D.Root>
);

export const MenuItem = ({
  children,
  onSelect,
  disabled,
}: {
  children: ReactNode;
  onSelect: () => void;
  disabled?: boolean;
}) => (
  <D.Item className={row} disabled={disabled} onSelect={onSelect}>
    {children}
  </D.Item>
);

/** A labelled group where exactly one option is ticked. */
export const MenuChoices = ({
  title,
  value,
  options,
  onChange,
}: {
  title: string;
  value: string;
  options: { value: string; label: string; hint?: number }[];
  onChange: (v: string) => void;
}) => (
  <D.RadioGroup value={value} onValueChange={onChange}>
    <D.Label className="px-2.5 pt-2 pb-1 text-[11px] font-medium text-neutral-400">{title}</D.Label>
    {options.map((o) => (
      <D.RadioItem key={o.value} value={o.value} className={row}>
        <span className="flex-1">{o.label}</span>
        {o.hint !== undefined && <span className="font-mono text-xs text-neutral-400">{o.hint}</span>}
        <span className="w-4">
          <D.ItemIndicator>
            <Check className="w-4 h-4 text-[#a2509f]" />
          </D.ItemIndicator>
        </span>
      </D.RadioItem>
    ))}
  </D.RadioGroup>
);