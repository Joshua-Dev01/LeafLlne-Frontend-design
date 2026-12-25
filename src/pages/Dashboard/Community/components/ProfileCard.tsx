import { useQuery } from "@tanstack/react-query";
import { getUserProfile } from "../../../../features/auth/profile/api/profileApi";
import { cn } from "../../../../lib/utils";
import { initialsOf } from "../../Events/utils/eventUtils";
import { styles } from "../utils/communityUtils";

export const ProfileCard = ({ circles }: { circles: number }) => {
  const { data } = useQuery({ queryKey: ["my-profile-id"], queryFn: getUserProfile });
  const user = data?.user as { name?: string; picture?: string | { url?: string } } | undefined;
  const picture = typeof user?.picture === "string" ? user.picture : user?.picture?.url;
  const name = user?.name ?? "You";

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
        {picture ? <img src={picture} alt="" className="w-full h-full object-cover" /> : initialsOf(name)}
      </div>
      <p className="mt-2 font-semibold">{name}</p>
      <p className="text-sm text-neutral-500 pb-2">Growing with LeafLine</p>
    </section>
  );
};
