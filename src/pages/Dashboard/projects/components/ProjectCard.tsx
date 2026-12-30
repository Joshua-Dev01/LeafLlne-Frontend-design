import { useNavigate, Link } from "react-router-dom";
import { MoreHorizontal, ArrowUpRight, RotateCcw } from "lucide-react";
import { cn } from "../../../../lib/utils";
import type { Project } from "../interface/ProjectType";
import { dueInfo } from "../utils/projectTheme";
import { AvatarStack } from "./Bits";
import { Menu, MenuItem } from "./menu";

interface Props {
  project: Project;
  onRestore?: (id: string) => void;
  restoring?: boolean;
}

export const ProjectCard = ({ project: p, onRestore, restoring }: Props) => {
  const navigate = useNavigate();
  const href = `/dashboard/projects/${p._id}`;
  const due = dueInfo(p.deadline, p.status === "completed");
  const back = "bg-neutral-200 dark:bg-[#242424] transition-colors group-hover:bg-[#e3c6e2] dark:group-hover:bg-[#4a2849]";

  return (
    <article className={cn("group relative pt-4", p.archived && "opacity-70")}>
      <span aria-hidden="true" className={cn("absolute left-0 top-0 h-8 w-2/5 rounded-t-2xl", back)} />
      <span aria-hidden="true" className={cn("absolute inset-x-0 top-4 h-8 rounded-tr-2xl", back)} />

      <div className="relative mt-3 rounded-2xl border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#111111] p-5">
        <Link to={href} aria-label={`Open ${p.title}`} className="absolute inset-0 rounded-2xl" />

        <div className="flex items-start justify-between gap-3">
          <p className="text-xs text-neutral-500">{p.category}</p>
          <Menu
            label={`Actions for ${p.title}`}
            triggerClassName="relative -mt-1.5 -mr-1.5 h-8 w-8 justify-center px-0 border-transparent"
            trigger={<MoreHorizontal className="w-4 h-4" />}
          >
            <MenuItem onSelect={() => navigate(href)}>
              <ArrowUpRight className="w-4 h-4" /> Open
            </MenuItem>
            {p.archived && p.role === "owner" && onRestore && (
              <MenuItem disabled={restoring} onSelect={() => onRestore(p._id)}>
                <RotateCcw className="w-4 h-4" /> Restore
              </MenuItem>
            )}
          </Menu>
        </div>

        <h3 className="mt-3 truncate font-mono text-base font-medium text-neutral-900 dark:text-white">
          {p.title}
        </h3>
        <p className={cn("mt-1 text-xs", due.tone === "overdue" ? "text-red-600 dark:text-red-400" : "text-neutral-500")}>
          {due.label}
        </p>

        <div className="mt-6 h-1 rounded-full bg-neutral-200 dark:bg-white/10">
          <div className="h-1 rounded-full bg-[#a2509f]" style={{ width: `${p.stats.percent}%` }} />
        </div>

        <div className="mt-4 flex min-h-7 items-center justify-between gap-3 text-xs text-neutral-500">
          <AvatarStack people={p.members} max={3} size={26} />
          <span>
            {p.stats.completed}/{p.stats.total} tasks
          </span>
        </div>
      </div>
    </article>
  );
};