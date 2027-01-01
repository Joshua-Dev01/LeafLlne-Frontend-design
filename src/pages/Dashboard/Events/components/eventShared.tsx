/* eslint-disable react-refresh/only-export-components */
import { cn } from "../../../../lib/utils";
import { toast } from "sonner";
import { initialsOf } from "../utils/eventUtils";

export const fail = (e: unknown) => {
  const response =
    typeof e === "object" && e !== null
      ? (e as { response?: { data?: { message?: unknown } } }).response
      : undefined;
  const message = response?.data?.message;

  toast.error(
    typeof message === "string"
      ? message
      : "That didn’t work. Try again.",
  );
};
export const card = "rounded-lg border border-neutral-200 dark:border-neutral-800";

export const Face = ({ name, src, className }: { name: string; src?: unknown; className?: string }) => {
  const url = typeof src === "string" ? src : (src as { url?: string } | null)?.url;
  return url ? (
    <img src={url} alt="" className={cn("w-9 h-9 shrink-0 rounded-full object-cover", className)} />
  ) : (
    <span className={cn("w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-xs font-semibold bg-violet-100 text-[#4b0082] dark:bg-[#9d4edd]/25 dark:text-[#d9b8ff]", className)}>
      {initialsOf(name)}
    </span>
  );
};