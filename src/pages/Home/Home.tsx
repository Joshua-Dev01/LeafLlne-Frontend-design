import { useState } from "react";
import { Link } from "react-router-dom";
import { NotebookPen, Library, KanbanSquare, CalendarDays, Sparkles } from "lucide-react";
import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/footer/Footer";

const ACCENT = "#e55bf0";

/* ── Hero: dotted field with the four parts of Leafline linked together ── */
const nodes = [
  { x: 120, y: 300, label: "Notes" },
  { x: 300, y: 140, label: "Library" },
  { x: 330, y: 380, label: "Library AI" },
  { x: 520, y: 250, label: "Projects" },
  { x: 560, y: 430, label: "Events" },
];
const arcs = [
  "M120 300 Q140 160 300 140",
  "M300 140 Q480 60 520 250",
  "M120 300 Q170 400 330 380",
  "M330 380 Q480 380 520 250",
  "M520 250 Q600 340 560 430",
];

const HeroField = () => (
  <svg
    viewBox="0 0 700 520"
    className="pointer-events-none absolute right-0 top-16 w-full opacity-70 md:w-[68%] md:opacity-100"
    aria-hidden="true"
  >
    <defs>
      <pattern id="dots" width="10" height="10" patternUnits="userSpaceOnUse">
        <circle cx="5" cy="5" r="1" fill="#fff" fillOpacity="0.28" />
      </pattern>
      <radialGradient id="fade" cx="55%" cy="50%" r="60%">
        <stop offset="0" stopColor="#fff" />
        <stop offset="1" stopColor="#000" />
      </radialGradient>
      <mask id="m">
        <rect width="700" height="520" fill="url(#fade)" />
      </mask>
    </defs>
    <rect width="700" height="520" fill="url(#dots)" mask="url(#m)" />
    {arcs.map((d, i) => (
      <g key={d}>
        <path d={d} fill="none" stroke="#fff" strokeOpacity="0.22" />
        <path
          d={d}
          fill="none"
          stroke={ACCENT}
          strokeWidth="1.5"
          strokeDasharray="36 400"
          className="ll-flow"
          style={{ animationDelay: `${i * 0.9}s` }}
        />
      </g>
    ))}
    {nodes.map((n, i) => (
      <g key={n.label}>
        <circle cx={n.x} cy={n.y} r="14" fill={ACCENT} fillOpacity="0.18" className="ll-pulse" style={{ animationDelay: `${i * 0.6}s` }} />
        <circle cx={n.x} cy={n.y} r="6" fill={ACCENT} />
        <text x={n.x + 16} y={n.y + 5} fill="#fff" fontSize="15" fontWeight="500">
          {n.label}
        </text>
      </g>
    ))}
  </svg>
);

const inside = [
  { icon: NotebookPen, label: "Notes" },
  { icon: Library, label: "Library" },
  { icon: KanbanSquare, label: "Projects" },
  { icon: CalendarDays, label: "Events" },
  { icon: Sparkles, label: "Library AI" },
];

/* ── Feature cards: each shows a small picture of the real feature ── */
const Bar = ({ w, hi }: { w: string; hi?: boolean }) => (
  <div className="h-2 rounded-full" style={{ width: w, background: hi ? `${ACCENT}99` : "rgba(255,255,255,.12)" }} />
);

const NotesArt = () => (
  <div className="flex h-full overflow-hidden rounded-lg border border-white/10 bg-black/40 text-xs">
    <div className="w-2/5 space-y-1 border-r border-white/10 p-3 text-white/60">
      <p className="mb-2 text-white/35">Subjects</p>
      {["CSC 301 Algorithms", "MTH 205 Calculus", "GST 211 Ethics"].map((t, i) => (
        <p key={t} className="truncate rounded px-2 py-1.5" style={i === 0 ? { background: `${ACCENT}26`, color: "#fff" } : undefined}>{t}</p>
      ))}
    </div>
    <div className="flex-1 space-y-3 p-4">
      <p className="text-sm font-medium text-white">Graph traversal</p>
      <Bar w="92%" /> <Bar w="78%" /> <Bar w="85%" hi /> <Bar w="40%" />
    </div>
  </div>
);

const LibraryArt = () => (
  <div className="space-y-2 text-xs">
    <div className="rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-white/40">Search past questions, slides, textbooks</div>
    {[["PDF", "CSC 301 past questions 2023"], ["PDF", "Calculus lecture slides, week 4"]].map(([t, n]) => (
      <div key={n} className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5">
        <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-black" style={{ background: ACCENT }}>{t}</span>
        <span className="truncate text-white/80">{n}</span>
      </div>
    ))}
  </div>
);

const ProjectsArt = () => (
  <div className="grid h-full grid-cols-3 gap-2 text-[11px]">
    {[["To do", 2], ["Doing", 1], ["Done", 3]].map(([name, n]) => (
      <div key={name as string} className="rounded-lg border border-white/10 bg-black/40 p-2">
        <p className="mb-2 text-white/60">{name}</p>
        <div className="space-y-1.5">
          {Array.from({ length: n as number }).map((_, i) => (
            <div key={i} className="h-5 rounded bg-white/10" style={name === "Doing" ? { background: `${ACCENT}55` } : undefined} />
          ))}
        </div>
      </div>
    ))}
  </div>
);

const EventsArt = () => (
  <div className="flex h-full flex-col justify-center gap-3">
    {[["Dec", "18", "Exam prep session", "Free"], ["Dec", "20", "Study group meetup", "Free"]].map(([m, d, t, price]) => (
      <div key={t} className="flex items-center gap-3 rounded-lg border border-white/10 bg-black/40 p-2.5">
        <div className="rounded-md border border-white/15 px-2.5 py-1 text-center leading-tight">
          <p className="text-[10px]" style={{ color: ACCENT }}>{m}</p>
          <p className="text-base font-semibold text-white">{d}</p>
        </div>
        <p className="flex-1 truncate text-xs text-white/80">{t}</p>
        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white/70">{price}</span>
      </div>
    ))}
  </div>
);

const AiArt = () => (
  <div className="flex h-full flex-col justify-center gap-2 text-xs">
    <p className="ml-auto max-w-[85%] rounded-lg bg-white/10 px-3 py-2 text-white">Quiz me on chapter 3</p>
    <p className="max-w-[90%] rounded-lg px-3 py-2 text-white" style={{ background: `${ACCENT}33` }}>Here are 5 questions from this file. Ready?</p>
  </div>
);

const categories = ["Study materials", "Past questions", "Textbooks", "Lecture slides", "Assignments"];

const bento = [
  { span: "md:col-span-3", title: "Notes inside subjects", text: "Every note lives under the course it belongs to, so revision starts in one place.", art: <NotesArt />, h: "h-52" },
  { span: "md:col-span-3", title: "A shared library", text: "Browse, preview and download past questions, textbooks and slides shared by students.", art: <LibraryArt />, h: "h-52" },
  { span: "md:col-span-2", title: "Projects with a board", text: "Plan group work with tasks, teammates and a Kanban board.", art: <ProjectsArt />, h: "h-44" },
  { span: "md:col-span-2", title: "Campus events", text: "Find events, RSVP, and get reminders before they start.", art: <EventsArt />, h: "h-44" },
  { span: "md:col-span-2", title: "Ask the library", text: "Ask questions about a resource or turn it into a quiz.", art: <AiArt />, h: "h-44" },
];

const steps = [
  { title: "Add your subjects", text: "Create a subject for each course you take this semester." },
  { title: "Write notes under them", text: "Capture lectures with the editor, with headings, lists and images." },
  { title: "Find what you are missing", text: "Search the library for past questions and slides, or ask the AI about a file." },
  { title: "Plan with your team", text: "Start a project, assign tasks and keep deadlines on the board." },
];

const libraryPoints = [
  "Preview a PDF before you download it",
  "Bookmark resources and find them again",
  "Upload and share your own materials",
  "Uploads are reviewed automatically before they go public",
];

const faqs = [
  { q: "Is LeafLine free?", a: "Yes. The free plan includes up to 5 projects." },
  { q: "Who adds files to the library?", a: "Students upload them. Each upload is checked automatically before it appears, and you can report anything that looks wrong." },
  { q: "What can the AI do?", a: "Open a library resource and ask questions about it, or generate a quiz from it." },
  { q: "Does it work on my phone?", a: "Yes. LeafLine runs in your browser and the layout adapts to small screens." },
];

/* ── Product preview: real screenshots of the app ── */
const shots = [
  { id: "library", label: "Library", src: "/screens/library.webp", w: 1366, h: 634, url: "leafline.app/dashboard/library", alt: "The LeafLine library with category cards and popular resources", caption: "Search past questions, slides and textbooks, then save what you need." },
  { id: "projects", label: "Projects", src: "/screens/projects.webp", w: 1366, h: 598, url: "leafline.app/dashboard/projects", alt: "The LeafLine projects page with progress cards and a project table", caption: "Track tasks, deadlines and teammates for every project." },
];

const ProductPreview = () => {
  const [active, setActive] = useState(shots[0].id);
  const current = shots.find((x) => x.id === active)!;
  return (
    <section className="mx-auto max-w-[1280px] border-x border-t border-white/10 px-6 py-16 md:px-10">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <h2 className="text-3xl font-light tracking-tight md:text-4xl">See it in action.</h2>
        <div role="tablist" aria-label="App screens" className="flex gap-1 rounded-lg border border-white/10 p-1">
          {shots.map((x) => (
            <button
              key={x.id}
              role="tab"
              aria-selected={active === x.id}
              onClick={() => setActive(x.id)}
              className={`rounded-md px-4 py-1.5 text-sm transition-colors !cursor-pointer ${active === x.id ? "!bg-white !text-black" : "!text-white/60 !hover:text-white"}`}
            >
              {x.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative mt-10">
        <div className="pointer-events-none absolute -top-10 left-1/2 h-56 w-3/4 -translate-x-1/2 rounded-full bg-[#e55bf0]/25 blur-3xl" aria-hidden="true" />
        <div className="relative overflow-hidden rounded-xl border border-white/15 bg-[#0a0a0a] shadow-2xl">
          <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="mx-auto rounded-md bg-white/[0.05] px-3 py-0.5 text-xs text-white/40">{current.url}</span>
          </div>
          {shots.map((x) => (
            <img
              key={x.id}
              src={x.src}
              alt={x.alt}
              width={x.w}
              height={x.h}
              loading="lazy"
              className={`h-auto w-full ${active === x.id ? "block" : "hidden"}`}
            />
          ))}
        </div>
      </div>
      <p className="mt-6 text-center text-sm text-white/55">{current.caption}</p>
    </section>
  );
};

const Home = () => (
  <div className="min-h-screen bg-black font-['Hanken_Grotesk',sans-serif] text-white antialiased">
    <style>{`
      @keyframes ll-flow { to { stroke-dashoffset: -436; } }
      @keyframes ll-pulse { 0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.7); opacity: .25; } }
      .ll-flow { animation: ll-flow 5s linear infinite; }
      .ll-pulse { transform-box: fill-box; transform-origin: center; animation: ll-pulse 3s ease-in-out infinite; }
      @media (prefers-reduced-motion: reduce) { .ll-flow, .ll-pulse { animation: none; } }
    `}</style>
    <Navbar />

    {/* Hero */}
    <section className="relative flex min-h-screen flex-col justify-end overflow-hidden px-6 pb-16 pt-32 md:pb-20">
      <HeroField />
      <div className="relative mx-auto flex w-full max-w-[1280px] flex-col justify-between gap-12 md:flex-row md:items-end">
        <div className="max-w-xl">
          <h1 className="text-[clamp(3rem,7.5vw,6rem)] font-medium leading-[0.95] tracking-[-0.045em]">
            The study hub for students.
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-white/60">
            Notes, past questions, group projects and campus events in one account.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/auth/signup" className="rounded-lg bg-white px-5 py-3 text-sm font-medium text-black transition-colors hover:bg-[#f3c4f7]">
              Get started
            </Link>
            <Link to="/auth/login" className="rounded-lg border border-white/20 px-5 py-3 text-sm text-white transition-colors hover:border-white/50">
              Log in
            </Link>
          </div>
        </div>
        <div className="md:text-right">
          <p className="text-xs text-white/45">What is inside LeafLine</p>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-3 md:justify-end">
            {inside.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-sm text-white/80">
                <Icon className="h-4 w-4" style={{ color: ACCENT }} />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>

    <ProductPreview />

    {/* Features */}
    <section id="features" className="mx-auto max-w-[1280px] scroll-mt-16 border-x border-t border-white/10">
      <h2 className="px-6 py-14 text-3xl font-light tracking-tight md:px-10 md:text-4xl">
        Everything you need to study and finish.
      </h2>
      <div className="grid gap-px border-t border-white/10 bg-white/10 md:grid-cols-6">
        {bento.map((f) => (
          <article key={f.title} className={`group relative flex flex-col bg-black p-6 transition-colors hover:bg-[#12071a] md:p-8 ${f.span}`}>
            <div className={`mb-6 ${f.h}`}>{f.art}</div>
            <h3 className="text-lg font-medium">{f.title}</h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/55">{f.text}</p>
          </article>
        ))}
      </div>
    </section>

    {/* Library spotlight */}
    <section className="mx-auto grid max-w-[1280px] items-center gap-12 border-x border-t border-white/10 px-6 py-20 md:grid-cols-2 md:px-10">
      <div>
        <h2 className="text-3xl font-light tracking-tight md:text-4xl">Stop hunting for past questions.</h2>
        <p className="mt-4 max-w-md text-white/55">The library collects what students share, sorted by type, so you find it in a search.</p>
        <ul className="mt-8 space-y-3">
          {libraryPoints.map((t) => (
            <li key={t} className="flex gap-3 text-sm text-white/80">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: ACCENT }} />
              {t}
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <LibraryArt />
        <div className="mt-3 flex flex-wrap gap-2">
          {categories.map((c, i) => (
            <span key={c} className="rounded-full border px-3 py-1 text-xs" style={i === 1 ? { borderColor: ACCENT, color: ACCENT } : { borderColor: "rgba(255,255,255,.12)", color: "rgba(255,255,255,.6)" }}>
              {c}
            </span>
          ))}
        </div>
      </div>
    </section>

    {/* How it works */}
    <section className="mx-auto max-w-[1280px] border-x border-t border-white/10">
      <h2 className="px-6 py-14 text-3xl font-light tracking-tight md:px-10 md:text-4xl">Up and running in four steps.</h2>
      <ol className="grid border-t border-white/10 md:grid-cols-4">
        {steps.map((st, i) => (
          <li key={st.title} className="border-b border-white/10 p-8 md:border-b-0 md:border-r md:last:border-r-0">
            <span className="text-sm font-medium" style={{ color: ACCENT }}>{i + 1}</span>
            <h3 className="mt-6 text-lg font-medium">{st.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/55">{st.text}</p>
          </li>
        ))}
      </ol>
    </section>

    {/* FAQ */}
    <section className="mx-auto grid max-w-[1280px] gap-10 border-x border-t border-white/10 px-6 py-20 md:grid-cols-[1fr_2fr] md:px-10">
      <h2 className="text-3xl font-light tracking-tight md:text-4xl">Questions</h2>
      <div className="divide-y divide-white/10 border-y border-white/10">
        {faqs.map((f) => (
          <details key={f.q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between text-base font-medium">
              {f.q}
              <span className="text-xl text-white/40 transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/55">{f.a}</p>
          </details>
        ))}
      </div>
    </section>

    {/* Closing call to action */}
    <section className="mx-auto max-w-[1280px] border-x border-t border-white/10 px-6 py-28 text-center md:px-10">
      <h2 className="mx-auto max-w-2xl text-[clamp(2rem,4.5vw,3.5rem)] font-medium leading-[1.05] tracking-[-0.035em]">
        Add your first subject and start taking notes.
      </h2>
      <Link to="/auth/signup" className="mt-8 inline-block rounded-lg bg-white px-6 py-3 text-sm font-medium text-black transition-colors hover:bg-[#f3c4f7]">
        Create a free account
      </Link>
    </section>

    <Footer />
  </div>
);

export default Home;