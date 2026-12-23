import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe, Search } from "lucide-react";

type Language = { code: string; label: string; short: string; available?: boolean };

// Only English has translations today. Set `available: true` on a language
// once its translations exist and it becomes selectable.
const languages: Language[] = [
  { code: "en", label: "English", short: "EN", available: true },
  { code: "af", label: "Afrikaans", short: "AF" },
  { code: "id", label: "Bahasa Indonesia", short: "ID" },
  { code: "de", label: "Deutsch", short: "DE" },
  { code: "es", label: "Español", short: "ES" },
  { code: "fr", label: "Français", short: "FR" },
  { code: "ha", label: "Hausa", short: "HA" },
  { code: "ig", label: "Igbo", short: "IG" },
  { code: "zu", label: "isiZulu", short: "ZU" },
  { code: "it", label: "Italiano", short: "IT" },
  { code: "rw", label: "Kinyarwanda", short: "RW" },
  { code: "sw", label: "Kiswahili", short: "SW" },
  { code: "nl", label: "Nederlands", short: "NL" },
  { code: "pt", label: "Português (Brasil)", short: "PT" },
  { code: "so", label: "Soomaali", short: "SO" },
  { code: "tr", label: "Türkçe", short: "TR" },
  { code: "yo", label: "Yorùbá", short: "YO" },
  { code: "ar", label: "العربية", short: "AR" },
];

const STORAGE_KEY = "leafline_lang";

const readSaved = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return languages.find((l) => l.code === saved && l.available)?.code ?? "en";
  } catch {
    return "en";
  }
};

const LanguageMenu = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(readSaved);
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    searchRef.current?.focus();
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (lang: Language) => {
    if (!lang.available) return;
    setSelected(lang.code);
    document.documentElement.lang = lang.code;
    try {
      localStorage.setItem(STORAGE_KEY, lang.code);
    } catch {
      /* storage unavailable, the choice just won't persist */
    }
    setOpen(false);
    setQuery("");
  };

  const q = query.trim().toLowerCase();
  const shown = languages.filter((l) => !q || l.label.toLowerCase().includes(q) || l.code.includes(q));
  const current = languages.find((l) => l.code === selected) ?? languages[0];

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`Language: ${current.label}`}
        className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10"
      >
        <Globe className="h-4 w-4" />
        {current.short}
        <ChevronDown className={`h-3.5 w-3.5 text-white/50 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[min(420px,calc(100vw-2rem))] rounded-xl border border-white/10 bg-[#111] p-3 shadow-2xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search languages"
              aria-label="Search languages"
              className="w-full rounded-lg border border-white/10 bg-transparent py-2 pl-9 pr-3 text-sm text-white outline-none placeholder:text-white/35 focus:border-[#e55bf0]"
            />
          </div>

          <ul className="mt-2 grid max-h-72 grid-cols-1 gap-x-2 overflow-y-auto sm:grid-cols-2">
            {shown.map((l) => (
              <li key={l.code}>
                <button
                  type="button"
                  onClick={() => choose(l)}
                  disabled={!l.available}
                  aria-current={l.code === selected}
                  className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-sm transition-colors ${
                    l.available ? "text-white hover:bg-white/[0.06]" : "cursor-not-allowed text-white/40"
                  }`}
                >
                  <span>{l.label}</span>
                  {l.code === selected ? (
                    <Check className="h-4 w-4 text-white/70" />
                  ) : (
                    !l.available && (
                      <span className="rounded border border-white/15 px-1.5 py-px text-[10px] font-semibold tracking-wide text-white/40">SOON</span>
                    )
                  )}
                </button>
              </li>
            ))}
            {shown.length === 0 && <li className="col-span-full px-3 py-6 text-center text-sm text-white/40">No language found</li>}
          </ul>
        </div>
      )}
    </div>
  );
};

export default LanguageMenu;