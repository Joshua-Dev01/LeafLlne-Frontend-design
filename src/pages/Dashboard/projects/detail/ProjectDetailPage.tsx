import { useEffect, useMemo, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  Archive,
  ChevronDown,
  ArrowLeft,
  Copy,
  Lock,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  UserPlus,
} from "lucide-react";
import { cn } from "../../../../lib/utils";
import {
  EmptyBlock,
  PrimaryButton,
} from "../../Library/components/LibraryBits";
import {
  useFiles,
  useProject,
  useProjectMutations,
  useTasks,
} from "../api/useProject";
import {
  Avatar,
  ConfirmDialog,
} from "../components/Bits";
import { ProjectFormModal } from "../components/ProjectFormModal";
import type { TaskStats, TaskStatus } from "../interface/ProjectType";
import { fmtDate } from "../utils/projectTheme";
import { Menu, MenuChoices, MenuItem } from "../components/menu";
import { ActivityTab, DiscussionTab, FilesTab } from "./EngageTabs";
import { InviteModal, PeoplePanel } from "./PeoplePanel";
import { TeamTable } from "./TeamTable";
import { TaskBoard } from "./TaskBoard";
import { TaskModal } from "./TaskModal";
import { ProjectCalendar } from "../components/Projectcalendar";
import { TaskDrawer } from "./Taskdrawer";


type Tab =
  | "tasks"
  | "calendar"
  | "team"
  | "overview"
  | "files"
  | "discussion"
  | "activity";
const TAB_KEYS: Tab[] = [
  "tasks",
  "calendar",
  "team",
  "overview",
  "files",
  "discussion",
  "activity",
];

const statsFrom = (
  tasks: { status: TaskStatus; dueDate: string | null }[],
): TaskStats => {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "completed").length;
  const inProgress = tasks.filter((t) => t.status === "in-progress").length;
  const overdue = tasks.filter(
    (t) =>
      t.status !== "completed" &&
      t.dueDate &&
      new Date(t.dueDate).getTime() < Date.now(),
  ).length;
  return {
    total,
    completed,
    inProgress,
    notStarted: total - completed - inProgress,
    overdue,
    percent: total ? Math.round((completed / total) * 100) : 0,
  };
};

const ProjectDetailPage = () => {
  const { projectId = "" } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, isError } = useProject(projectId);
  const { data: tasks } = useTasks(projectId);
  const { data: files } = useFiles(projectId);
  const { archive, restore, duplicate, remove } = useProjectMutations();

  // The active tab lives in the URL (?tab=team) so Back and shared links work
  const [sp, setSp] = useSearchParams();
  const tabParam = sp.get("tab") as Tab | null;
  const tab: Tab = tabParam && TAB_KEYS.includes(tabParam) ? tabParam : "tasks";
  const setTab = (t: Tab) => {
    const next = new URLSearchParams(sp);
    if (t === "tasks") next.delete("tab");
    else next.set("tab", t);
    setSp(next);
  };

  // Keep this project fresh for teammates: refetch its data every 30s while the page is visible
  const qc = useQueryClient();
  useEffect(() => {
    if (!projectId) return;
    const id = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      qc.invalidateQueries({
        predicate: (q) => JSON.stringify(q.queryKey).includes(projectId),
      });
    }, 30_000);
    return () => clearInterval(id);
  }, [qc, projectId]);
  const [taskModal, setTaskModal] = useState<{
    open: boolean;
    taskId: string | null;
    status: TaskStatus;
  }>({
    open: false,
    taskId: null,
    status: "not-started",
  });
  const [drawerTaskId, setDrawerTaskId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const project = data?.project;
  // Progress follows the task list the moment you change a task.
  const stats = useMemo(
    () =>
      tasks && project ? statsFrom(tasks) : (project?.stats ?? statsFrom([])),
    [tasks, project],
  );

  if (isLoading)
    return (
      <div className="max-w-[1400px] mx-auto space-y-5 animate-pulse">
        <div className="h-5 w-64 rounded bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-44 rounded-2xl bg-neutral-200/70 dark:bg-neutral-800/70" />
        <div className="h-72 rounded-2xl bg-neutral-200/70 dark:bg-neutral-800/70" />
      </div>
    );

  if (isError || !project)
    return (
      <div className="max-w-xl mx-auto pt-10">
        <EmptyBlock
          icon={<Lock className="w-5 h-5" />}
          title="Project not found"
          text="It may have been deleted, or you don't have access to it."
          action={
            <PrimaryButton onClick={() => navigate("/dashboard/projects")}>
              <ArrowLeft className="w-4 h-4" /> Back to projects
            </PrimaryButton>
          }
        />
      </div>
    );

  const isOwner = project.role === "owner";
  const writable = !project.archived;
  
  // Clicking a task slides in the details panel; Edit hands off to the modal.
  const openTask = (id: string) => setDrawerTaskId(id);
  const editTask = (id: string) => {
    setDrawerTaskId(null);
    setTaskModal({ open: true, taskId: id, status: "not-started" });
  };
  const addTask = (s: TaskStatus = "not-started") =>
    setTaskModal({ open: true, taskId: null, status: s });

  const tabs: { key: Tab; label: string }[] = [
    { key: "tasks", label: `Tasks (${stats.completed}/${stats.total})` },
    { key: "calendar", label: "Calendar" },
    { key: "team", label: `Team (${project.members.length})` },
    { key: "overview", label: "Overview" },
    { key: "files", label: `Files${files ? ` (${files.length})` : ""}` },
    { key: "discussion", label: "Discussion" },
    { key: "activity", label: "Activity" },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6 py-2 pb-12">
      <Link
        to="/dashboard/projects"
        className="flex md:hidden items-center gap-1.5 text-sm text-neutral-500"
      >
        <ArrowLeft className="w-4 h-4" /> Projects
      </Link>

      {project.archived && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300/60 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
          <span>This project is archived and read-only.</span>
          {isOwner && (
            <button
              onClick={() => restore.mutate(projectId)}
              disabled={restore.isPending}
              className="inline-flex items-center gap-1.5 font-semibold underline underline-offset-2 cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4" /> Restore it
            </button>
          )}
        </div>
      )}

      {/* Project card */}
      <section className="rounded-2xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#111111] p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-lg font-semibold tracking-tight text-neutral-900 dark:text-white break-words">
              {project.title}
            </h1>
            {project.description && (
              <p className="mt-1 text-sm text-neutral-500 line-clamp-2 max-w-2xl">{project.description}</p>
            )}
          </div>
          <Menu
            label="Project actions"
            triggerClassName="h-9 w-9 shrink-0 justify-center px-0"
            trigger={<MoreHorizontal className="w-4 h-4" />}
          >
            {isOwner && writable && project.visibility === "team" && (
              <MenuItem onSelect={() => setInviting(true)}>
                <UserPlus className="w-4 h-4" /> Invite
              </MenuItem>
            )}
            {isOwner && writable && (
              <MenuItem onSelect={() => setEditing(true)}>
                <Pencil className="w-4 h-4" /> Edit project
              </MenuItem>
            )}
            {isOwner && (
              <>
                <MenuItem
                  onSelect={() =>
                    duplicate.mutate(projectId, {
                      onSuccess: (r) => navigate(`/dashboard/projects/${r.project._id}`),
                    })
                  }
                >
                  <Copy className="w-4 h-4" /> Duplicate
                </MenuItem>
                {project.archived ? (
                  <MenuItem onSelect={() => restore.mutate(projectId)}>
                    <RotateCcw className="w-4 h-4" /> Restore
                  </MenuItem>
                ) : (
                  <MenuItem onSelect={() => archive.mutate(projectId)}>
                    <Archive className="w-4 h-4" /> Archive
                  </MenuItem>
                )}
                <MenuItem onSelect={() => setConfirmDelete(true)}>
                  <Trash2 className="w-4 h-4 text-red-500" />
                  <span className="text-red-600 dark:text-red-400">Delete project</span>
                </MenuItem>
              </>
            )}
            {!isOwner && (
              <p className="px-2.5 py-2 max-w-52 text-xs text-neutral-500">
                Use the Team section to leave this project.
              </p>
            )}
          </Menu>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-neutral-500">
          <span>{stats.completed}/{stats.total} done</span>
          <span>{stats.total - stats.completed} active</span>
          <span className={cn(stats.overdue > 0 && "text-red-600 dark:text-red-400")}>{stats.overdue} overdue</span>
          <span>{project.deadline ? `Target ${fmtDate(project.deadline)}` : "No deadline"}</span>
          <div className="ml-auto flex -space-x-2">
            {project.members.slice(0, 4).map((m) => (
              <Avatar key={m._id} person={m} size={24} ring />
            ))}
          </div>
        </div>

        <div className="mt-3 flex items-center gap-3">
          <div className="h-1 flex-1 rounded-full bg-neutral-200 dark:bg-white/10">
            <div className="h-1 rounded-full bg-[#a2509f]" style={{ width: `${stats.percent}%` }} />
          </div>
          <span className="font-mono text-xs text-neutral-500">{stats.percent}%</span>
        </div>
      </section>

      {/* Section dropdown + main action */}
      <div className="flex items-center justify-between gap-3">
        <Menu
          label="Choose a project section"
          trigger={<>{tabs.find((t) => t.key === tab)?.label} <ChevronDown className="w-4 h-4" /></>}
        >
          <MenuChoices
            title="Section"
            value={tab}
            onChange={(v) => setTab(v as Tab)}
            options={tabs.map((t) => ({ value: t.key, label: t.label }))}
          />
        </Menu>
        {writable && (
          <button
            onClick={() => addTask()}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg text-sm font-medium text-white bg-[#a2509f] hover:bg-[#8f438c] cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add task
          </button>
        )}
      </div>

      {/* Tab content */}
      {tab === "tasks" && (
        <TaskBoard
          projectId={projectId}
          color={project.color}
          members={project.members}
          writable={writable}
          onOpenTask={openTask}
          onAddTask={addTask}
        />
      )}

      {tab === "calendar" && (
        <ProjectCalendar projectId={projectId} onOpenTask={openTask} />
      )}

      {tab === "team" && (
        <TeamTable
          project={project}
          pending={data.pendingInvitations}
          onInvite={() => setInviting(true)}
          onLeft={() => navigate("/dashboard/projects")}
        />
      )}

      {tab === "overview" && (
        <div className="grid lg:grid-cols-[1fr_340px] gap-5 items-start">
          <div className="space-y-5">
            <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] p-5 grid sm:grid-cols-2 gap-5">
              {[
                ["Category", project.category],
                [
                  "Visibility",
                  project.visibility === "team" ? "Team project" : "Private",
                ],
                [
                  "Start date",
                  project.startDate
                    ? fmtDate(project.startDate, "MMM d, yyyy")
                    : "Not set",
                ],
                [
                  "Deadline",
                  project.deadline
                    ? fmtDate(project.deadline, "MMM d, yyyy")
                    : "Not set",
                ],
                ["Owner", project.owner?.name ?? "—"],
                ["Created", fmtDate(project.createdAt, "MMM d, yyyy")],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
                    {k}
                  </p>
                  <p className="text-sm font-medium text-neutral-900 dark:text-white mt-0.5">
                    {v}
                  </p>
                </div>
              ))}
            </section>
            <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] p-5">
              <h3 className="font-semibold text-neutral-900 dark:text-white mb-4">
                Task breakdown
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  [
                    "Not started",
                    stats.notStarted,
                    "text-neutral-700 dark:text-neutral-200",
                    "bg-neutral-100 dark:bg-white/5",
                  ],
                  [
                    "In progress",
                    stats.inProgress,
                    "text-violet-700 dark:text-violet-300",
                    "bg-violet-50 dark:bg-violet-500/10",
                  ],
                  [
                    "Completed",
                    stats.completed,
                    "text-emerald-700 dark:text-emerald-300",
                    "bg-emerald-50 dark:bg-emerald-500/10",
                  ],
                  [
                    "Overdue",
                    stats.overdue,
                    "text-rose-700 dark:text-rose-300",
                    "bg-rose-50 dark:bg-rose-500/10",
                  ],
                ].map(([label, n, text, bg]) => (
                  <div
                    key={label as string}
                    className={cn("rounded-xl p-4", bg as string)}
                  >
                    <p className={cn("text-3xl font-bold", text as string)}>
                      {n}
                    </p>
                    <p className="text-xs text-neutral-500 mt-0.5">{label}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
          <PeoplePanel
            project={project}
            pending={data.pendingInvitations}
            onInvite={() => setInviting(true)}
            onLeft={() => navigate("/dashboard/projects")}
          />
        </div>
      )}

      {tab === "files" && (
        <FilesTab projectId={projectId} writable={writable} />
      )}
      {tab === "discussion" && (
        <DiscussionTab projectId={projectId} writable={writable} />
      )}
      {tab === "activity" && <ActivityTab projectId={projectId} />}

      {/* Task details panel + modals */}
      <TaskDrawer
        open={!!drawerTaskId}
        onClose={() => setDrawerTaskId(null)}
        projectId={projectId}
        taskId={drawerTaskId}
        writable={writable}
        onEdit={editTask}
      />
      <TaskModal
        open={taskModal.open}
        onClose={() => setTaskModal((s) => ({ ...s, open: false }))}
        projectId={projectId}
        members={project.members}
        taskId={taskModal.taskId}
        defaultStatus={taskModal.status}
      />
      <ProjectFormModal
        open={editing}
        onClose={() => setEditing(false)}
        project={project}
      />
      <InviteModal
        open={inviting}
        onClose={() => setInviting(false)}
        project={project}
        pending={data.pendingInvitations}
      />
      <ConfirmDialog
        open={confirmDelete}
        title="Delete this project?"
        message={`"${project.title}" and all of its tasks, files and discussion will be permanently deleted. This can't be undone.`}
        confirmLabel="Delete project"
        busy={remove.isPending}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() =>
          remove.mutate(projectId, {
            onSuccess: () => navigate("/dashboard/projects", { replace: true }),
          })
        }
      />
    </div>
  );
};

export default ProjectDetailPage;