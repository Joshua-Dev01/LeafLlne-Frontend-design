import { useState } from "react";
import { useEnterSpace } from "../hooks/useSpaces";
import type { SpaceList } from "../types/communityTypes";
import { styles } from "../utils/communityUtils";

export const ExploreSpaces = ({ list, open }: { list?: SpaceList; open: (id: string) => void }) => {
  const [name, setName] = useState("");
  const [isPrivate, setPrivate] = useState(false);
  const [code, setCode] = useState("");
  const { create, join } = useEnterSpace();
  const enter = { onSuccess: (r: { id: string }) => open(r.id) };
  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); create.mutate({ name, isPrivate }, enter); }}>
          <h2 className="font-semibold">Start a study circle</h2>
          <input className={styles.input} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. CSC 301 study group" aria-label="Circle name" maxLength={50} />
          <label className="flex items-center gap-2 text-sm text-neutral-500">
            <input type="checkbox" checked={isPrivate} onChange={(e) => setPrivate(e.target.checked)} /> Private (invite only)
          </label>
          <button className={styles.primary} disabled={name.trim().length < 2 || create.isPending}>Create</button>
        </form>
        <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); join.mutate({ code }, enter); }}>
          <h2 className="font-semibold">Join with an invite</h2>
          <input className={styles.input} value={code} onChange={(e) => setCode(e.target.value)} placeholder="Invite code" aria-label="Invite code" />
          <button className={styles.primary} disabled={!code.trim() || join.isPending}>Join</button>
        </form>
      </div>
      <div>
        <h2 className="font-semibold mb-2">Circles you can join</h2>
        {!list?.discover.length && <p className="text-sm text-neutral-500">No new circles yet. Start the first one.</p>}
        <ul className="grid sm:grid-cols-2 gap-3">
          {list?.discover.map((s) => (
            <li key={s.id} className="flex items-center gap-3 rounded-lg border border-neutral-200 dark:border-neutral-800 p-3">
              <span className="w-10 h-10 rounded-lg bg-violet-100 dark:bg-[#7c3aed]/25 flex items-center justify-center font-semibold">{s.name.slice(0, 2).toUpperCase()}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{s.name}</p>
                <p className="text-xs text-neutral-500">{s.members} {s.members === 1 ? "member" : "members"}</p>
              </div>
              <button type="button" className={styles.primary} disabled={join.isPending} onClick={() => join.mutate({ id: s.id }, enter)}>Join</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
