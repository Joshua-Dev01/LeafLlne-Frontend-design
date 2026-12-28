// import { useEffect } from "react";
// import { createPortal } from "react-dom";
// import { CaretRightIcon, FolderIcon, LeafIcon, LockSimpleIcon, NotebookIcon, PlantIcon, TreeIcon } from "@phosphor-icons/react";

// export interface Perk {
//   id: string;
//   name: string;
//   icon: typeof LeafIcon;
//   goal: number;
//   /** undefined = the app can't measure this yet */
//   value?: number;
// }

// /** Preview rules. The backend should decide what is earned once it has an endpoint. */
// export const buildPerks = (s: { days?: number; subjects?: number; projects?: number }): Perk[] => [
//   { id: "m1", name: "One month on LeafLine", icon: LeafIcon, goal: 30, value: s.days },
//   { id: "m6", name: "Six months on LeafLine", icon: PlantIcon, goal: 182, value: s.days },
//   { id: "y1", name: "One year on LeafLine", icon: TreeIcon, goal: 365, value: s.days },
//   { id: "s1", name: "First subject", icon: NotebookIcon, goal: 1, value: s.subjects },
//   { id: "s10", name: "10 subjects", icon: NotebookIcon, goal: 10, value: s.subjects },
//   { id: "p1", name: "First project", icon: FolderIcon, goal: 1, value: s.projects },
//   { id: "p10", name: "10 projects", icon: FolderIcon, goal: 10, value: s.projects },
//   { id: "l1", name: "First library resource", icon: LeafIcon, goal: 1 },
//   { id: "c1", name: "First community post", icon: PlantIcon, goal: 1 },
//   { id: "e1", name: "First event attended", icon: TreeIcon, goal: 1 },
// ];

// export const isEarned = (p: Perk) => (p.value ?? 0) >= p.goal;

// export const PerkMedal = ({ perk, size = "w-16 h-16" }: { perk: Perk; size?: string }) => {
//   const earned = isEarned(perk);
//   const Icon = earned ? perk.icon : LockSimpleIcon;
//   return (
//     <span className={`${size} shrink-0 rounded-full flex items-center justify-center border ${earned
//       ? "border-[#c77dff] bg-gradient-to-br from-[#9d4edd] to-[#2e0052] text-white"
//       : "border-dashed border-neutral-300 dark:border-neutral-600 bg-neutral-100 dark:bg-[#141313] text-neutral-400"}`}>
//       <Icon weight={earned ? "fill" : "regular"} className="w-2/5 h-2/5" />
//     </span>
//   );
// };

// const Group = ({ title, perks }: { title: string; perks: Perk[] }) => (
//   <section className="mt-6">
//     <h3 className="text-sm text-neutral-500">{title} ({perks.length})</h3>
//     {perks.length === 0 ? (
//       <p className="mt-2 text-sm text-neutral-400">Add a subject or a project to earn your first perk.</p>
//     ) : (
//       <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-4">
//         {perks.map((p) => (
//           <li key={p.id} className="flex flex-col items-center gap-2 text-center text-xs text-neutral-600 dark:text-neutral-300">
//             <PerkMedal perk={p} />
//             {p.name}
//             {!isEarned(p) && (
//               <span className="text-neutral-400">
//                 {p.value === undefined ? "Not tracked yet" : `${p.value} of ${p.goal}${p.id[0] === "m" || p.id[0] === "y" ? " days" : ""}`}
//               </span>
//             )}
//           </li>
//         ))}
//       </ul>
//     )}
//   </section>
// );

// export default function PerksDrawer({ perks, onClose }: { perks: Perk[]; onClose: () => void }) {
//   useEffect(() => {
//     const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
//     window.addEventListener("keydown", onKey);
//     return () => window.removeEventListener("keydown", onKey);
//   }, [onClose]);

//   return createPortal(
//     <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm" onClick={onClose}>
//       <div role="dialog" aria-modal="true" aria-label="Perks" onClick={(e) => e.stopPropagation()}
//         className="absolute right-0 top-2 bottom-0 w-full sm:w-[min(52rem,62vw)] overflow-y-auto rounded-tl-3xl bg-white dark:bg-[#1c1b1b] p-6 sm:p-8">
//         <div className="flex items-center justify-between">
//           <h2 className="text-xl font-semibold text-neutral-900 dark:text-white">Perks</h2>
//           <button autoFocus onClick={onClose} aria-label="Close perks" className="rounded-lg p-3 bg-neutral-100 dark:bg-white/5 dark:text-white cursor-pointer">
//             <CaretRightIcon />
//           </button>
//         </div>
//         <Group title="Earned" perks={perks.filter(isEarned)} />
//         <Group title="Not earned yet" perks={perks.filter((p) => !isEarned(p))} />
//       </div>
//     </div>,
//     document.body,
//   );
// }