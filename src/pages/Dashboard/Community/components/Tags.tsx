export const Tags = ({ tags, onTag }: { tags: string[]; onTag: (tag: string) => void }) => (
  <span className="flex flex-wrap gap-1.5">
    {tags.map((t) => (
      <button key={t} type="button" onClick={() => onTag(t)} className="rounded-md bg-[#a2509f]/10 px-2 py-1 text-xs text-[#a2509f] cursor-pointer hover:bg-[#a2509f]/20">
        {t}
      </button>
    ))}
  </span>
);