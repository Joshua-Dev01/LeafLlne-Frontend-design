import type { Post } from "../types/communityTypes";

export const primaryBtn =
  "inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg text-sm font-medium text-white bg-[#a2509f] hover:bg-[#8f438c] disabled:opacity-40 cursor-pointer";
export const quietBtn = "text-xs text-neutral-500 hover:text-[#a2509f] cursor-pointer";
export const field =
  "w-full rounded-lg border border-neutral-200 dark:border-white/10 bg-transparent px-3 py-2.5 text-sm outline-none focus:border-[#a2509f]";

/** A post is one text field: first line = title, #words = tags, the rest = details. */
export const parts = (post: Post) => {
  const tags = [...new Set([...post.text.matchAll(/#(\w{2,30})/g)].map((m) => m[1].toLowerCase()))];
  const [title = "", ...rest] = post.text
    .split("\n")
    .filter((line) => !/^\s*(#\w+\s*)+$/.test(line))
    .join("\n")
    .trim()
    .split("\n");
  return { title: title || "Photo post", body: rest.join("\n").trim(), tags };
};