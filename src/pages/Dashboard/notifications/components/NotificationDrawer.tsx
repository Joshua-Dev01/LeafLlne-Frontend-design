import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CaretRightIcon, CheckIcon, TrashIcon } from "@phosphor-icons/react";
import { useNotificationActions, useNotificationFeed } from "../hooks/useNotifications";
import { getNotificationMeta } from "../notificationConfig";
import { formatShortAgo, groupNotifications } from "../notificationUtils";
import type { NotificationItem } from "../interface/notificationTypes";

const soft = "rounded-lg bg-neutral-100 hover:bg-neutral-200 dark:bg-white/5 dark:hover:bg-white/10 cursor-pointer";

const Panel = ({ onClose }: { onClose: () => void }) => {
  const navigate = useNavigate();
  const still = useReducedMotion();
  const feed = useNotificationFeed({});
  const { markRead, remove, markAllRead } = useNotificationActions();
  const closeButton = useRef<HTMLButtonElement>(null);
  const items = feed.data?.pages.flatMap((p) => p.data) ?? [];

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    closeButton.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      before?.focus();
    };
  }, [onClose]);

  const go = (path: string) => {
    onClose();
    navigate(path);
  };
  const openItem = (n: NotificationItem) => {
    if (!n.read) markRead.mutate(n);
    // Only follow links inside the app.
    if (n.actionUrl?.startsWith("/") && !n.actionUrl.startsWith("//")) go(n.actionUrl);
  };

  return (
    <motion.div className="fixed inset-0 z-[70]" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
      <motion.div
        className="absolute inset-0 bg-black/30 dark:bg-black/50 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-label="Notifications"
        initial={still ? { opacity: 0 } : { x: "100%" }}
        animate={still ? { opacity: 1 } : { x: 0 }}
        exit={still ? { opacity: 0 } : { x: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 280 }}
        className="absolute right-0 top-2 bottom-0 w-full sm:w-[470px] flex flex-col rounded-tl-3xl bg-white dark:bg-[#1a1a1a] text-neutral-900 dark:text-white shadow-2xl"
      >
        <header className="flex items-center justify-between px-6 pt-8 pb-6">
          <h2 className="text-xl font-semibold">Notifications</h2>
          <button ref={closeButton} type="button" aria-label="Close notifications" onClick={onClose} className={`${soft} w-10 h-10 flex items-center justify-center`}>
            <CaretRightIcon weight="duotone" className="w-4 h-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-3">
          {feed.isLoading && <p className="px-3 text-sm text-neutral-500">Loading…</p>}
          {feed.isError && <button type="button" className={`${soft} mx-3 px-3 py-2 text-sm`} onClick={() => feed.refetch()}>Couldn’t load. Try again</button>}
          {feed.isSuccess && !items.length && <p className="px-3 text-sm text-neutral-500">You’re all caught up.</p>}

          {groupNotifications(items).map((group) => (
            <section key={group.key} className="pb-3">
              <h3 className="px-3 pb-2 text-xs font-semibold text-neutral-500">{group.label}</h3>
              <ul>
                <AnimatePresence initial>
                  {group.items.map((n, index) => {
                    const { icon: Icon, tile, label } = getNotificationMeta(n);
                    return (
                      <motion.li
                        key={n.id}
                        layout={!still}
                        initial={{ opacity: 0, x: still ? 0 : 32 }}
                        animate={{ opacity: 1, x: 0, transition: { delay: still ? 0 : Math.min(index, 8) * 0.05 + 0.1 } }}
                        exit={{ opacity: 0, x: still ? 0 : 60 }}
                        className="group relative rounded-lg hover:bg-neutral-100 dark:hover:bg-white/5 focus-within:bg-neutral-100 dark:focus-within:bg-white/5"
                      >
                        <button type="button" onClick={() => openItem(n)} className="w-full flex gap-3 p-3 pr-20 text-left cursor-pointer">
                          <span title={label} className={`w-9 h-9 shrink-0 flex items-center justify-center rounded-lg ${tile}`}>
                            <Icon weight="duotone" className="w-5 h-5" aria-label={label} />
                          </span>
                          <span className="min-w-0">
                            <span className={`block text-sm font-semibold ${n.read ? "text-neutral-500" : ""}`}>{n.title}</span>
                            <span className="block pt-1 text-xs leading-5 text-neutral-500 break-words">{n.message}</span>
                          </span>
                        </button>
                        <span className="absolute right-3 top-3 text-xs text-neutral-500 [@media(hover:hover)]:group-hover:hidden group-focus-within:hidden [@media(hover:none)]:hidden">
                          {formatShortAgo(n.createdAt).replace(" ago", "")}
                        </span>
                        <span className="absolute right-2 top-2 flex gap-1 [@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
                          {!n.read && (
                            <button type="button" aria-label="Mark as read" onClick={() => markRead.mutate(n)} className={`${soft} w-9 h-8 flex items-center justify-center`}>
                              <CheckIcon weight="duotone" className="w-4 h-4" />
                            </button>
                          )}
                          <button type="button" aria-label="Delete notification" onClick={() => remove.mutate(n)} className={`${soft} w-9 h-8 flex items-center justify-center`}>
                            <TrashIcon weight="duotone" className="w-4 h-4" />
                          </button>
                        </span>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            </section>
          ))}

          {feed.hasNextPage && (
            <button type="button" className={`${soft} mx-3 mb-3 px-3 py-2 text-sm`} disabled={feed.isFetchingNextPage} onClick={() => feed.fetchNextPage()}>
              Show older
            </button>
          )}
        </div>

        <footer className="flex justify-between gap-3 px-6 py-5">
          <button type="button" onClick={() => go("/dashboard/settings?tab=notifications")} className={`${soft} px-5 py-2.5 text-sm font-semibold`}>
            Preferences
          </button>
          <button type="button" disabled={markAllRead.isPending || !items.some((n) => !n.read)} onClick={() => markAllRead.mutate(undefined)} className={`${soft} px-5 py-2.5 text-sm font-semibold disabled:opacity-40`}>
            Mark all read
          </button>
        </footer>
      </motion.aside>
    </motion.div>
  );
};

export const NotificationDrawer = ({ open, onClose }: { open: boolean; onClose: () => void }) =>
  createPortal(<AnimatePresence>{open && <Panel onClose={onClose} />}</AnimatePresence>, document.body);