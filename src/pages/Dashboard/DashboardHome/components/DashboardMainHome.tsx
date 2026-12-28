import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { CalendarDotsIcon, MapPinIcon, NotepadIcon, UsersIcon, BookOpenIcon, FolderIcon } from "@phosphor-icons/react";
import { Skeleton } from "../../../../components/ui/skeleton";
import { getSubjects } from "../../Notes/api/subject.api";
import { getNotesBySubject } from "../../Notes/NotesFiles/api/notesFlies.api";
import { getProjectsApi } from "../../projects/api/Project";
import type { Subject } from "../../Notes/types/Note";
import type { Note } from "../../Notes/NotesFiles/interface/notes";
import { useCurrentUser } from "../hooks/Usecurrentuser";
import { useNotificationSummary } from "../../notifications/hooks/useNotifications";
import { getEventsApi } from "../../Events/apis/eventsApi";
import { UsersThreeIcon } from "@phosphor-icons/react/dist/ssr";

interface RecentNote {
  subject: Subject;
  note: Note | null;
}

const relativeTime = (iso: string) => {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
};

const panel = "rounded-2xl border border-neutral-200 dark:border-[#2e2b30] bg-white dark:bg-[#1c1b1b]";
const cta = "rounded-lg px-4 py-2 text-sm font-semibold text-white bg-[#9d4edd] hover:bg-[#8b3cc9]";

export default function DashboardMainHome() {
  const user = useCurrentUser();

  const { data: subjects, isLoading: subjectsLoading } = useQuery({
    queryKey: ["subjects"],
    queryFn: getSubjects,
  });

  const { data: recentNotes, isLoading: notesLoading } = useQuery({
    queryKey: ["recentNotes", subjects?.map((s) => s._id)],
    enabled: !!subjects && subjects.length > 0,
    queryFn: async (): Promise<RecentNote[]> => {
      const topSubjects = [...(subjects ?? [])]
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, 2);

      return Promise.all(
        topSubjects.map(async (subject) => {
          try {
            const res = await getNotesBySubject(subject._id, {
              limit: 1,
              sortBy: "updatedAt",
              order: "desc",
            });
            return { subject, note: res.notes[0] ?? null };
          } catch {
            return { subject, note: null };
          }
        })
      );
    },
  });

  const { data: eventsRes, isLoading: eventsLoading } = useQuery({
    queryKey: ["overviewUpcomingEvents"],
    queryFn: () => getEventsApi({ status: "upcoming", limit: 3, sort: "date" }),
  });

  const { data: projectsRes, isLoading: projectsLoading } = useQuery({
    queryKey: ["overviewProjects"],
    queryFn: () => getProjectsApi("limit=3"),
  });

  const upcomingEvents = eventsRes?.events ?? [];
  const projects = projectsRes?.projects ?? [];
  const getProjectTasks = (project: unknown): Array<{ status?: string }> => {
    if (!project || typeof project !== "object" || !("tasks" in project)) return [];
    const tasks = (project as { tasks?: unknown }).tasks;
    return Array.isArray(tasks) ? (tasks as Array<{ status?: string }>) : [];
  };

  const reduceMotion = useReducedMotion();
  const [bannerHidden, setBannerHidden] = useState(false);
  const unread = useNotificationSummary().data?.unread ?? 0;
  const stats = [
    { label: "My subjects", icon: BookOpenIcon, value: subjects?.length, to: "/dashboard/notes" },
    { label: "My projects", icon: FolderIcon, value: projectsRes?.total, to: "/dashboard/projects" },
    { label: "Upcoming events", icon: CalendarDotsIcon, value: eventsRes ? upcomingEvents.length : undefined, to: "/dashboard/events" },
    { label: "Community", icon: UsersThreeIcon, value: unread, to: "/dashboard/notifications" },
  ];

  return (
    <div className="w-full space-y-6">
      {unread > 0 && !bannerHidden && (
        <div className={`${panel} flex flex-wrap items-center justify-between gap-3 px-5 py-4`}>
          <p className="text-sm font-medium text-neutral-900 dark:text-white">
            You have {unread} unread notification{unread === 1 ? "" : "s"}
          </p>
          <div className="flex gap-2">
            <button onClick={() => setBannerHidden(true)} className="rounded-lg px-4 py-2 text-sm bg-neutral-100 dark:bg-white/5 dark:text-white cursor-pointer">Not now</button>
            <Link to="/dashboard/notifications" className={cta}>View notifications</Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <section className={`${panel} lg:col-span-3 overflow-hidden flex flex-col justify-between`}>
          <div className="flex items-center justify-between gap-3 p-5">
            <h1 className="text-xl font-semibold text-neutral-900 dark:text-white">Welcome back, {user.name.split(" ")[0]}!</h1>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 bg-neutral-100 dark:bg-[#2a292b] rounded-t-2xl">
            {stats.map((st, i) => (
              <Link key={st.label} to={st.to} className="group relative overflow-hidden p-5 pb-10 hover:bg-black/5 dark:hover:bg-white/5">
                <motion.span
                  aria-hidden="true"
                  initial={reduceMotion ? false : { y: 48, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 160, damping: 14, delay: 0.15 + i * 0.12 }}
                  className="pointer-events-none absolute right-6 -bottom-10"
                >
                  <st.icon weight="fill" className="w-20 h-20 text-neutral-900/10 dark:text-white/10 transition duration-500 ease-out group-hover:text-[#9d4edd]/60 group-focus-visible:text-[#9d4edd]/60 motion-safe:group-hover:-translate-y-4" />
                </motion.span>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">{st.label}</p>
                <p className="mt-2 text-2xl font-semibold text-neutral-900 dark:text-white">{st.value ?? "–"}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className={`${panel} lg:col-span-2 p-5`}>
          <p className="text-2xl leading-snug text-neutral-500">
            <span className="text-neutral-900 dark:text-white">Share what you know.</span> Add your notes and materials to the library.
          </p>
          <Link to="/dashboard/library" className={`${cta} inline-block mt-4`}>Open library</Link>
        </section>
      </div>

      <section className="rounded-xl bg-[#4b0082] dark:bg-[#5a3170] text-white p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-semibold">Study with people who are building too.</h2>
          <p className="mt-2 text-sm text-violet-200">Ask questions, share progress and join circles in the community.</p>
        </div>
        <Link to="/dashboard/community" className={cta}>Explore community</Link>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ===== Left / main column ===== */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recent Notes */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">Recent Notes</h2>
              <Link to="/dashboard/notes" className="text-sm text-[#7e06da] dark:text-[#9d4edd] hover:underline">
                View Library
              </Link>
            </div>

            {subjectsLoading || notesLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Skeleton className="h-40 rounded-xl" />
                <Skeleton className="h-40 rounded-xl" />
              </div>
            ) : !recentNotes || recentNotes.length === 0 ? (
              <EmptyCard
                icon={<NotepadIcon weight="duotone" className="w-5 h-5" />}
                message="No notes yet. Add a subject to start taking notes."
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {recentNotes.map(({ subject, note }) => (
                  <Link
                    key={subject._id}
                    to={`/dashboard/notes/viewNotes/${subject._id}`}
                    className="rounded-xl border border-neutral-200 dark:border-[#2e2b30] bg-white dark:bg-[#1c1b1b] p-5 hover:shadow-md transition"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="w-9 h-9 rounded-lg bg-violet-100 dark:bg-[#9d4edd]/15 text-[#4b0082] dark:text-[#9d4edd] flex items-center justify-center">
                        <NotepadIcon weight="duotone" className="w-[18px] h-[18px]" />
                      </span>
                      <span className="text-xs text-neutral-400">
                        {relativeTime(note?.updatedAt ?? subject.updatedAt)}
                      </span>
                    </div>
                    <h3 className="font-semibold text-neutral-900 dark:text-white">
                      {note?.title ?? subject.name}
                    </h3>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 line-clamp-2">
                      {note?.description ?? `No notes added to ${subject.name} yet.`}
                    </p>
                    <span className="inline-block mt-3 text-xs bg-neutral-100 dark:bg-[#262525] text-neutral-600 dark:text-neutral-300 px-2 py-1 rounded">
                      {subject.code}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Upcoming Events */}
          <section>
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-white mb-3">Upcoming Events</h2>
            {eventsLoading ? (
              <Skeleton className="h-32 rounded-xl" />
            ) : upcomingEvents.length === 0 ? (
              <EmptyCard
                icon={<CalendarDotsIcon weight="duotone" className="w-5 h-5" />}
                message="Nothing on the calendar yet."
              />
            ) : (
              <div className="rounded-xl border border-neutral-200 dark:border-[#2e2b30] bg-white dark:bg-[#1c1b1b] divide-y divide-neutral-100 dark:divide-[#2e2b30]">
                {upcomingEvents.map((event) => {
                  const date = new Date(event.date);
                  return (
                    <div key={event.id} className="flex items-center gap-4 p-4">
                      <div className="text-center w-12 shrink-0">
                        <p className="text-[10px] font-medium text-[#4b0082] dark:text-[#9d4edd] uppercase">
                          {date.toLocaleDateString(undefined, { month: "short" })}
                        </p>
                        <p className="text-lg font-semibold text-neutral-900 dark:text-white leading-none">
                          {date.getDate()}
                        </p>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-neutral-900 dark:text-white truncate">{event.title}</p>
                        <p className="text-xs text-neutral-400 flex items-center gap-1 mt-0.5">
                          <MapPinIcon weight="duotone" className="w-3 h-3" /> {event.location}
                        </p>
                      </div>
                      <Link
                        to="/dashboard/events"
                        className="text-sm px-4 py-1.5 rounded-full bg-[#2e0052] dark:bg-[#e0b6ff] text-white dark:text-[#201f1f] hover:bg-[#3d0069] dark:hover:bg-[#eccbff] transition shrink-0"
                      >
                        Details
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* ===== Right column ===== */}
        <div className="space-y-6">
          {/* Project Progress */}
          <section className="rounded-xl border border-neutral-200 dark:border-[#2e2b30] bg-white dark:bg-[#1c1b1b] p-5">
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-white mb-4">Project Progress</h2>

            {projectsLoading ? (
              <Skeleton className="h-32 rounded-xl" />
            ) : projects.length === 0 ? (
              <p className="text-sm text-neutral-400 mb-4">No projects yet.</p>
            ) : (
              <div className="space-y-4 mb-4">
                {projects.map((project) => {
                  const projectTasks = getProjectTasks(project);
                  const total = projectTasks.length;
                  const done = projectTasks.filter((t: { status?: string }) => t?.status === "completed").length;
                  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
                  return (
                    <div key={project._id}>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="font-medium text-neutral-800 dark:text-neutral-200 truncate">{project.title}</span>
                        <span className="text-neutral-400">{pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-neutral-100 dark:bg-[#201f1f]">
                        <div
                          className="h-1.5 rounded-full bg-[#2e0052] dark:bg-[#9d4edd]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <Link
              to="/dashboard/projects"
              className="block text-center text-sm border border-dashed border-neutral-300 dark:border-[#3a3740] rounded-lg py-2 text-neutral-500 dark:text-neutral-400 hover:border-violet-200 dark:hover:border-[#9d4edd] hover:text-[#4b0082] dark:hover:text-[#9d4edd] transition"
            >
              + New Project
            </Link>
          </section>

          {/* Community Pulse — no backend endpoint yet, honest empty state */}
          <section className="rounded-xl border border-neutral-200 dark:border-[#2e2b30] bg-white dark:bg-[#1c1b1b] p-5">
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-white mb-4">Community Pulse</h2>
            <EmptyCard
              icon={<UsersIcon weight="duotone" className="w-5 h-5" />}
              message="Community activity is coming soon."
            />
          </section>
        </div>
      </div>
    </div>
  );
}

const EmptyCard = ({ icon, message }: { icon: React.ReactNode; message: string }) => (
  <div className="rounded-xl border border-dashed border-neutral-200 dark:border-[#3a3740] p-8 flex flex-col items-center justify-center text-center text-neutral-400 gap-2">
    {icon}
    <p className="text-sm">{message}</p>
  </div>
);