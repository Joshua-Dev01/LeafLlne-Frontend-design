import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Trash2 } from "lucide-react";
import { styles } from "../utils/communityUtils";

type Request = { title: string; text: string; action: string; run: () => void };

/** const [ask, dialog] = useConfirm(); call ask({...}) and render {dialog}. */
export const useConfirm = () => {
  const [request, setRequest] = useState<Request | null>(null);
  const close = () => setRequest(null);

  useEffect(() => {
    if (!request) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setRequest(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [request]);

  const dialog =
    request &&
    createPortal(
      <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm" onClick={close}>
        <div role="alertdialog" aria-modal="true" aria-label={request.title} onClick={(e) => e.stopPropagation()}
          className="w-full max-w-sm p-6 text-center space-y-3 rounded-tl-3xl rounded-br-3xl rounded-tr-lg rounded-bl-lg bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white shadow-2xl motion-safe:animate-[pop_.18s_ease-out]">
          <style>{"@keyframes pop{from{opacity:0;transform:scale(.92)}}"}</style>
          <span className="mx-auto w-12 h-12 rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md flex items-center justify-center bg-red-100 text-red-600 dark:bg-red-500/15">
            <Trash2 className="w-5 h-5" />
          </span>
          <h2 className="text-lg font-semibold">{request.title}</h2>
          <p className="text-sm text-neutral-500">{request.text}</p>
          <div className="grid grid-cols-2 gap-2 pt-2">
            <button type="button" autoFocus onClick={close} className="h-10 rounded-md border border-neutral-200 dark:border-neutral-700 text-sm font-medium cursor-pointer">Keep it</button>
            <button type="button" onClick={() => { request.run(); close(); }} className={`${styles.primary} !h-10 !bg-red-600`}>{request.action}</button>
          </div>
        </div>
      </div>,
      document.body,
    );

  return [setRequest, dialog] as const;
};
