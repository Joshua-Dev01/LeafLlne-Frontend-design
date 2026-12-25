import { useConfirm } from "./ConfirmDialog";
import { useSpaceActions } from "../hooks/useSpaces";
import type { Space } from "../types/communityTypes";
import { styles } from "../utils/communityUtils";
import { cn } from "../../../../lib/utils";
import { Face } from "../../Events/components/eventShared";

export const MemberList = ({ space: s }: { space: Space }) => {
  const { member } = useSpaceActions(s.id);

  const [ask, dialog] = useConfirm();

  return (
    <>
    <aside className="w-56 shrink-0 overflow-y-auto p-2 border-l border-neutral-200 dark:border-neutral-800">
              {(["owner", "admin", "member"] as const).map((role) => {
                const group = s.members.filter((m) => m.role === role);
                return !group.length ? null : (
                  <div key={role}>
                    <p className={cn(styles.heading, "capitalize")}>{role} · {group.length}</p>
                    {group.map((m) => (
                      <div key={m.id} className="px-2 py-1.5">
                        <div className="flex items-center gap-2"><Face name={m.name} src={m.picture} /><span className="truncate text-sm">{m.name}</span></div>
                        {s.isAdmin && m.role !== "owner" && m.id !== s.me && (
                          <div className="flex gap-3 pl-11 text-xs">
                            {s.isOwner && <button type="button" className="cursor-pointer text-[#7c3aed]" onClick={() => member.mutate({ userId: m.id, action: m.role === "admin" ? "demote" : "promote" })}>{m.role === "admin" ? "Remove admin" : "Make admin"}</button>}
                            {(s.isOwner || m.role === "member") && <button type="button" className="cursor-pointer text-red-600" onClick={() => ask({ title: `Ban ${m.name}?`, text: "They’ll be removed and can’t rejoin.", action: "Ban", run: () => member.mutate({ userId: m.id, action: "remove" }) })}>Ban</button>}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })}
            </aside>
    {dialog}
    </>
  );
};
