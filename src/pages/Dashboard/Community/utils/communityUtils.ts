import { Bookmark, CircleHelp, Clock, Flame, Lightbulb, MessagesSquare, Trophy, User } from "lucide-react";

export const KINDS = [
  { value: "General", label: "Discussion", icon: MessagesSquare, color: "#7c3aed", prompt: "What’s on your mind?" },
  { value: "Question", label: "Question", icon: CircleHelp, color: "#d97706", prompt: "What are you stuck on?" },
  { value: "Tip", label: "Study tip", icon: Lightbulb, color: "#0284c7", prompt: "Share something that helped you learn" },
  { value: "Win", label: "Win", icon: Trophy, color: "#16a34a", prompt: "What did you achieve? Celebrate it" },
];
export const kindOf = (value: string) => KINDS.find((k) => k.value === value) ?? KINDS[0];

/** The leaf shape used across Community. */
export const leaf = "rounded-tl-3xl rounded-br-3xl rounded-tr-md rounded-bl-md";

/** A steady colour for each circle, picked from its name. */
export const tint = (name: string) => {
  const hue = 130 + ([...name].reduce((t, c) => t + c.charCodeAt(0), 0) % 180);
  return `linear-gradient(135deg, hsl(${hue} 65% 28%), hsl(${hue + 40} 70% 38%))`;
};

export const TABS = [
  { id: "latest", label: "Latest", icon: Clock },
  { id: "trending", label: "Trending", icon: Flame },
  { id: "saved", label: "Saved", icon: Bookmark },
  { id: "mine", label: "My posts", icon: User },
];

export const styles = {
  panel: "bg-white dark:bg-black border border-neutral-200/80 dark:border-neutral-800 rounded-2xl",
  field: "w-full bg-transparent outline-none rounded-md border border-neutral-200 dark:border-neutral-800 px-3 py-2 text-sm focus:border-[#7c3aed]",
  input: "w-full rounded-md bg-transparent border border-neutral-200 dark:border-neutral-800 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7c3aed]",
  primary: "h-9 px-4 rounded-md bg-[#4b0082] dark:bg-[#7c3aed] text-white text-sm font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-default",
  quiet: "inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-neutral-500 cursor-pointer hover:bg-neutral-100 dark:hover:bg-white/10 hover:text-[#4b0082] dark:hover:text-[#d9b8ff]",
  icon: "w-8 h-8 shrink-0 rounded-md flex items-center justify-center cursor-pointer text-neutral-500 hover:bg-neutral-200 dark:hover:bg-white/10",
  heading: "px-2 pt-3 pb-1 text-xs font-semibold text-neutral-500",
};
