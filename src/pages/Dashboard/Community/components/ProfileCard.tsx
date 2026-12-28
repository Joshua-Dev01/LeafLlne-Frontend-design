import { cn } from "../../../../lib/utils";
import { useCurrentUser } from "../../DashboardHome/hooks/Usecurrentuser";
import { styles } from "../utils/communityUtils";

export const ProfileCard = ({ circles }: { circles: number }) => {
  const { name, pictureUrl: picture, initials } = useCurrentUser();

  return (
    <section className={cn(styles.panel, "p-3 text-center")}>
      <div className="relative h-32 rounded-xl overflow-hidden bg-gradient-to-br from-[#2a0a4a] via-[#4b0082] to-emerald-600">
        <svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 w-full h-full text-white/15" fill="currentColor">
          <path d="M0 100 70 45l45 30 70-60 80 70 55-40 80 55Z" />
        </svg>
        <span className="absolute right-3 bottom-3 rounded-lg bg-black/35 backdrop-blur px-3 py-1.5 text-white text-sm">
          <strong>{circles}</strong> {circles === 1 ? "circle" : "circles"}
        </span>
      </div>
      <div className="relative -mt-10 mx-auto w-20 h-20 rounded-full border-4 border-white dark:border-black overflow-hidden flex items-center justify-center bg-violet-100 text-[#4b0082] text-xl font-semibold">
        {picture ? <img src={picture} alt="" className="w-full h-full object-cover" /> : initials}
      </div>
      <p className="mt-2 font-semibold">{name}</p>
      <p className="text-sm text-neutral-500 pb-2">Growing with LeafLine</p>
    </section>
  );
};