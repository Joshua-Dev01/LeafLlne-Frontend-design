import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Eye, EyeOff, KanbanSquare, Leaf, Library, LoaderCircle, NotebookPen } from "lucide-react";
import type { UseFormRegisterReturn } from "react-hook-form";

export const ACCENT = "#e55bf0";

const inside = [NotebookPen, Library, KanbanSquare, CalendarDays];

const Showcase = ({ heading, text }: { heading: string; text: string }) => (
  <aside className="relative m-3 hidden overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#0d0d10] to-[#1b0a22] lg:block">
    {/* soft orbs */}
    <div className="ll-float absolute -right-24 top-[22%] h-80 w-80 rounded-full bg-[radial-gradient(circle_at_35%_30%,#f58bfb,#b13bbb_45%,#4a1f55_80%)] opacity-80 blur-[2px]" />
    <div className="ll-float absolute -left-28 top-[40%] h-56 w-56 rounded-full bg-[radial-gradient(circle_at_40%_35%,#e55bf0,#6a2275_70%)] opacity-50 blur-xl [animation-delay:-4s]" />
    <div className="absolute -top-32 left-[10%] h-[420px] w-[420px] rounded-full border border-white/[0.07]" />
    <div className="absolute -top-10 left-[30%] h-[420px] w-[420px] rounded-full bg-gradient-to-br from-white/[0.06] to-transparent" />

    <div className="absolute inset-x-0 bottom-0 p-8">
      <h2 className="text-2xl font-medium tracking-[-0.02em]">{heading}</h2>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-white/60">{text}</p>
      <div className="mt-6 flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 backdrop-blur-md">
        <div className="flex -space-x-2">
          {inside.map((Icon, i) => (
            <span key={i} className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/60">
              <Icon className="h-4 w-4" style={{ color: ACCENT }} />
            </span>
          ))}
        </div>
        <p className="text-xs text-white/70">Notes, library, projects and events, all in one account.</p>
      </div>
    </div>
  </aside>
);

export const AuthShell = ({
  title, subtitle, heading, text, children,
}: { title: string; subtitle?: string; heading: string; text: string; children: ReactNode }) => (
  <div className="grid min-h-screen bg-black font-['Hanken_Grotesk',sans-serif] text-white antialiased lg:grid-cols-[1.05fr_1fr]">
    <style>{`
      @keyframes ll-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-16px); } }
      .ll-float { animation: ll-float 9s ease-in-out infinite; }
      @media (prefers-reduced-motion: reduce) { .ll-float { animation: none; } }
    `}</style>
    <Showcase heading={heading} text={text} />
    <main className="flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <Link to="/" aria-label="LeafLine home" className="mx-auto mb-6 flex h-10 w-10 items-center justify-center rounded-full" style={{ background: `${ACCENT}22` }}>
          <Leaf className="h-5 w-5" style={{ color: ACCENT }} strokeWidth={2.2} />
        </Link>
        <h1 className="text-center text-2xl font-medium tracking-[-0.025em]">{title}</h1>
        {subtitle && <p className="mt-1 text-center text-sm text-white/50">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </main>
  </div>
);

export const OrDivider = () => (
  <div className="my-5 flex items-center gap-3 text-xs text-white/40">
    <span className="h-px flex-1 bg-white/10" /> Or <span className="h-px flex-1 bg-white/10" />
  </div>
);

export const Field = ({
  label, reg, error, type = "text", placeholder, autoComplete, action,
}: {
  label: string; reg: UseFormRegisterReturn; error?: string; type?: string;
  placeholder?: string; autoComplete?: string; action?: ReactNode;
}) => {
  const [show, setShow] = useState(false);
  const isPw = type === "password";
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={reg.name} className="text-xs text-white/60">{label}</label>
        {action}
      </div>
      <div className="relative">
        <input
          {...reg}
          id={reg.name}
          type={isPw && show ? "text" : type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="w-full rounded-lg border border-white/12 bg-white/[0.04] px-3 py-2.5 pr-10 text-sm text-white outline-none transition-colors placeholder:text-white/30 focus:border-[#e55bf0] focus:bg-white/[0.06]"
        />
        {isPw && (
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-3 text-white/40 hover:text-white">
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
};

export const SubmitButton = ({ pending, children }: { pending: boolean; children: ReactNode }) => (
  <button
    type="submit"
    disabled={pending}
    className="flex w-full items-center justify-center rounded-lg bg-gradient-to-b from-[#f272f9] to-[#d54bde] py-3 text-sm font-semibold text-black transition-opacity hover:opacity-90 disabled:opacity-60"
  >
    {pending ? <LoaderCircle className="h-5 w-5 animate-spin" /> : children}
  </button>
);