import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  BellIcon,
  CaretUpDownIcon,
  GearSixIcon,
  PlusCircleIcon,
  MoonStarsIcon,
  SunIcon,
} from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { getNoteById } from "../Notes/NotesFiles/api/notesFlies.api";
import { getSubjects } from "../Notes/api/subject.api";
import { useEvent } from "../Events/hooks/eventHooks";
import { useTheme } from "../../../context/theme";
import LogoutButton from "../../../features/auth/logout/logout";
import { useNotificationSummary } from "../notifications/hooks/useNotifications";
import { NotificationDrawer } from "../notifications/components/NotificationDrawer";
import { useResource } from "../Library/hooks/libraryHooks";
import { useProject } from "../projects/api/useProject";
import { useCurrentUser } from "../DashboardHome/hooks/Usecurrentuser";
import { CreateSpaceDrawer } from "../../../components/space/CreateSpaceDrawer";

const round = "relative w-9 h-9 flex items-center justify-center rounded-full cursor-pointer text-neutral-500 hover:bg-neutral-100 dark:hover:bg-white/10 hover:text-neutral-900 dark:hover:text-white";

const Avatar = ({ url, initials, size }: { url: string | null; initials: string; size: string }) =>
  url ? (
    <img src={url} alt="" className={`${size} shrink-0 rounded-full object-cover`} />
  ) : (
    <span className={`${size} shrink-0 rounded-full flex items-center justify-center text-xs font-semibold text-white bg-[#4b0082] dark:bg-[#7c3aed]`}>
      {initials}
    </span>
  );

// Notes pages: Notes / subject / note / Edit
const NoteCrumbs = ({ pathname }: { pathname: string }) => {
  const [, , , page, id] = pathname.split("/");
  const noteId = page === "note" || page === "view" ? id : undefined;
  const note = useQuery({ queryKey: ["note", noteId], queryFn: () => getNoteById(noteId!), enabled: !!noteId }).data?.note;
  const subjects = useQuery({ queryKey: ["subjects"], queryFn: getSubjects }).data;

  const ref = note?.subjectId;
  const subjectId = page === "viewNotes" ? id : typeof ref === "string" ? ref : ref?._id;
  const subject = subjects?.find((s) => s._id === subjectId)?.name;

  const crumbs: { label: string; to?: string }[] = [{ label: "Notes", to: "/dashboard/notes" }];
  if (subject) crumbs.push({ label: subject, to: `/dashboard/notes/viewNotes/${subjectId}` });
  if (note) crumbs.push({ label: note.title }, { label: "Edit" });
  if (page === "new") crumbs.push({ label: "New note" });

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-3 min-w-0">
      {crumbs.map((c, i) => (
        <span key={i} className="flex items-center gap-3 min-w-0">
          {i > 0 && <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">/</span>}
          {c.to && i < crumbs.length - 1 ? (
            <Link to={c.to} className="truncate text-neutral-500 hover:text-neutral-900 dark:hover:text-white">{c.label}</Link>
          ) : (
            <span className="truncate font-medium text-neutral-900 dark:text-white">{c.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
};

// Library pages: Library / resource title
const LibraryCrumbs = () => {
  const id = new URLSearchParams(useLocation().search).get("resource");
  const resource = useResource(id).data;

  if (!id) return <span className="font-medium text-neutral-900 dark:text-white">Library</span>;

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-3 min-w-0">
      <Link to="/dashboard/library" replace className="text-neutral-500 hover:text-neutral-900 dark:hover:text-white">
        Library
      </Link>
      <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">/</span>
      <span className="truncate font-medium text-neutral-900 dark:text-white">{resource?.title ?? "…"}</span>
    </nav>
  );
};

// Project page: Projects / category / title
const ProjectCrumbs = ({ id }: { id: string }) => {
  const project = useProject(id).data?.project;

  const slash = <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">/</span>;
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-3 min-w-0">
      <Link to="/dashboard/projects" className="text-neutral-500 hover:text-neutral-900 dark:hover:text-white">
        Projects
      </Link>
      {project && <>{slash}<span className="shrink-0 text-neutral-500">{project.category}</span></>}
      {slash}
      <span className="truncate font-medium text-neutral-900 dark:text-white">{project?.title ?? "…"}</span>
    </nav>
  );
};

const EventCrumbs = ({ id }: { id: string }) => {
  const title = useEvent(id).data?.title;
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-3 min-w-0">
      <Link to="/dashboard/events" className="text-neutral-500 hover:text-neutral-900 dark:hover:text-white">Events</Link>
      <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">/</span>
      <span className="truncate font-medium text-neutral-900 dark:text-white">{title ?? "..."}</span>
    </nav>
  );
};

const Navbar = () => {
  const user = useCurrentUser();
  const { pathname } = useLocation();
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  const unread = useNotificationSummary().data?.unread ?? 0;
  const [open, setOpen] = useState(false);
  const [notices, setNotices] = useState(false);
  const closeNotices = useCallback(() => setNotices(false), []);
  const [creating, setCreating] = useState(false);
  const closeCreate = useCallback(() => setCreating(false), []);
  const root = useRef<HTMLDivElement>(null);
  const workspace = user.loading ? "My workspace" : `${user.name.split(" ")[0]}’s Leafline`;
  const section = pathname.split("/")[2] ?? "overview";

  // Close the panel when the page changes, on Escape, or on a click outside it.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const outside = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", outside);
    };
  }, []);

  return (
    <div className="w-full py-2 px-4 sm:px-7 flex items-center justify-between gap-4 border-b border-neutral-200 dark:border-[#1f1f1f]">
      <div ref={root} className="relative flex items-center gap-3 min-w-0 text-sm">
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex items-center gap-2 min-w-0 py-1 cursor-pointer text-neutral-800 dark:text-neutral-200">
          <Avatar url={user.pictureUrl} initials={user.initials} size="w-8 h-8" />
          <span className="truncate font-medium">{workspace}</span>
          <CaretUpDownIcon weight="duotone" className="w-4 h-4 shrink-0 text-neutral-500" />
        </button>
        {open && (
          <div className="absolute left-0 top-full mt-3 z-50 w-72 p-2 space-y-1 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-black shadow-2xl">
            <div className="flex items-center gap-3 rounded-lg p-2.5 bg-neutral-100 dark:bg-[#141414]">
              <Avatar url={user.pictureUrl} initials={user.initials} size="w-9 h-9" />
              <div className="min-w-0 mr-auto">
                <p className="truncate font-medium text-neutral-900 dark:text-white">{workspace}</p>
                <p className="truncate text-xs text-neutral-500">{user.email || "Personal account"}</p>
              </div>
              <span className="text-[10px] font-semibold text-green-500">ACTIVE</span>
            </div>
            <Link to="/dashboard/settings" className="flex items-center gap-3 rounded-lg px-3 py-2 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-white/5">
              <GearSixIcon weight="duotone" className="w-5 h-5" /> Settings
            </Link>
            <LogoutButton />
            <button type="button" onClick={() => { setOpen(false); setCreating(true); }} className="w-full cursor-pointer flex items-center justify-center gap-2 h-11 rounded-lg font-semibold text-white bg-[#9d4edd] hover:bg-[#8b3cc9]">
              <PlusCircleIcon weight="duotone" className="w-4 h-4" /> Create a space
            </button>
          </div>
        )}
        <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">/</span>
        {section === "events" && pathname.split("/")[3] ? <EventCrumbs id={pathname.split("/")[3]} /> : section === "notes" ? <NoteCrumbs pathname={pathname} /> : section === "library" ? <LibraryCrumbs /> : section === "projects" ? pathname.split("/")[3] ? <ProjectCrumbs id={pathname.split("/")[3]} /> : <span className="font-medium text-neutral-900 dark:text-white">Projects</span> : <span className="capitalize font-medium text-neutral-900 dark:text-white truncate">{section}</span>}
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button type="button" onClick={() => setTheme(isDark ? "light" : "dark")} aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"} className={round}>
          {isDark ? <SunIcon weight="duotone" className="w-5 h-5" /> : <MoonStarsIcon weight="duotone" className="w-5 h-5" />}
        </button>
        <button type="button" onClick={() => setNotices(true)} aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"} className={round}>
          <BellIcon weight="duotone" className="w-5 h-5" />
          {unread > 0 && <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[#d946ef]" />}
        </button>
      </div>
      <NotificationDrawer open={notices} onClose={closeNotices} />
      <CreateSpaceDrawer open={creating} onClose={closeCreate} />
    </div>
  );
};

export default Navbar;