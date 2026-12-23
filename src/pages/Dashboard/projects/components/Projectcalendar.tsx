import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../../../lib/utils";
import { EmptyBlock } from "../../Library/components/LibraryBits";
import { useTasks } from "../api/useProject";
import type { Task } from "../interface/ProjectType";
import { PRIORITY_META } from "../utils/projectTheme";

interface Props {
  projectId: string;
  onOpenTask: (id: string) => void;
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MAX_CHIPS = 3;

const pad = (n: number) => String(n).padStart(2, "0");
const keyOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const ProjectCalendar = ({ projectId, onOpenTask }: Props) => {
  const { data: tasks, isLoading } = useTasks(projectId);
  const [cursor, setCursor] = useState(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  });

  const { byDay, noDate } = useMemo(() => {
    const map = new Map<string, Task[]>();
    const none: Task[] = [];
    for (const t of tasks ?? []) {
      if (!t.dueDate) {
        none.push(t);
        continue;
      }
      const k = keyOf(new Date(t.dueDate));
      map.set(k, [...(map.get(k) ?? []), t]);
    }
    return { byDay: map, noDate: none };
  }, [tasks]);

  // Six-week grid starting on Monday
  const cells = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7; // Monday = 0
    const start = new Date(first.getFullYear(), first.getMonth(), 1 - offset);
    return Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  }, [cursor]);

  const todayKey = keyOf(new Date());
  const monthLabel = cursor.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const shift = (n: number) => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + n, 1));

  if (isLoading) return <div className="h-96 rounded-2xl bg-neutral-200/70 dark:bg-neutral-800/70 animate-pulse" />;

  if ((tasks ?? []).length === 0)
    return (
      <EmptyBlock
        icon={<CalendarDays className="w-5 h-5" />}
        title="Nothing to show yet"
        text="Tasks with due dates will appear here on the calendar."
      />
    );

  const navBtn =
    "w-9 h-9 rounded-lg flex items-center justify-center border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-white/5 cursor-pointer";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">{monthLabel}</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              const n = new Date();
              setCursor(new Date(n.getFullYear(), n.getMonth(), 1));
            }}
            className="h-9 px-3 rounded-lg text-sm font-medium border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-white/5 cursor-pointer"
          >
            Today
          </button>
          <button className={navBtn} aria-label="Previous month" onClick={() => shift(-1)}>
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button className={navBtn} aria-label="Next month" onClick={() => shift(1)}>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] overflow-hidden">
        <div className="grid grid-cols-7 bg-neutral-50 dark:bg-white/[0.03] border-b border-neutral-200 dark:border-neutral-800">
          {WEEKDAYS.map((d) => (
            <div key={d} className="px-2 py-2.5 text-center text-xs font-semibold text-neutral-500 dark:text-neutral-400">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {cells.map((d, i) => {
            const k = keyOf(d);
            const inMonth = d.getMonth() === cursor.getMonth();
            const dayTasks = byDay.get(k) ?? [];
            const isToday = k === todayKey;
            return (
              <div
                key={k}
                className={cn(
                  "min-h-[76px] sm:min-h-[112px] p-1.5 sm:p-2 border-neutral-200 dark:border-neutral-800",
                  i % 7 !== 6 && "border-r",
                  i < 35 && "border-b",
                  !inMonth && "bg-neutral-50/60 dark:bg-white/[0.02]",
                )}
              >
                <span
                  className={cn(
                    "inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-semibold",
                    isToday
                      ? "bg-violet-600 text-white"
                      : inMonth
                        ? "text-neutral-700 dark:text-neutral-200"
                        : "text-neutral-300 dark:text-neutral-600",
                  )}
                >
                  {d.getDate()}
                </span>

                {/* Desktop: titled chips */}
                <div className="hidden sm:block mt-1 space-y-1">
                  {dayTasks.slice(0, MAX_CHIPS).map((t) => (
                    <button
                      key={t._id}
                      onClick={() => onOpenTask(t._id)}
                      title={t.title}
                      className={cn(
                        "w-full truncate rounded-md px-1.5 py-0.5 text-left text-[11px] font-semibold cursor-pointer hover:brightness-95",
                        PRIORITY_META[t.priority].chip,
                        t.status === "completed" && "opacity-60 line-through",
                      )}
                    >
                      {t.title}
                    </button>
                  ))}
                  {dayTasks.length > MAX_CHIPS && (
                    <p className="px-1 text-[11px] font-medium text-neutral-500">+{dayTasks.length - MAX_CHIPS} more</p>
                  )}
                </div>

                {/* Phone: dots, tap the day's first task */}
                {dayTasks.length > 0 && (
                  <button
                    onClick={() => onOpenTask(dayTasks[0]._id)}
                    aria-label={`${dayTasks.length} task${dayTasks.length === 1 ? "" : "s"} due`}
                    className="sm:hidden mt-1 flex flex-wrap gap-1 cursor-pointer"
                  >
                    {dayTasks.slice(0, 4).map((t) => (
                      <span key={t._id} className={cn("w-2 h-2 rounded-full", PRIORITY_META[t.priority].dot)} />
                    ))}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {noDate.length > 0 && (
        <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] p-4 space-y-2">
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
            No due date <span className="text-neutral-400 font-normal">· {noDate.length}</span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {noDate.map((t) => (
              <button
                key={t._id}
                onClick={() => onOpenTask(t._id)}
                className={cn(
                  "max-w-[240px] truncate rounded-lg px-2.5 py-1 text-xs font-medium bg-neutral-100 dark:bg-white/10 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-white/15 cursor-pointer",
                  t.status === "completed" && "opacity-60 line-through",
                )}
              >
                {t.title}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};