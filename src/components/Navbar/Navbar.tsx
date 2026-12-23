import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Leaf, Menu, X } from "lucide-react";

const links = [
  { label: "Features", to: "/#features", external: true },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

const linkCls = "text-sm text-white/60 transition-colors hover:text-white";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 font-['Hanken_Grotesk',sans-serif] transition-colors ${
        scrolled || open
          ? "border-b border-white/10 bg-black/80 backdrop-blur-md"
          : "border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2 text-white" aria-label="LeafLine home">
          <Leaf className="h-6 w-6 text-[#e55bf0]" strokeWidth={2.2} />
          <span className="text-lg font-semibold tracking-tight">LeafLine</span>
        </Link>

        <nav className="hidden items-center gap-9 md:flex" aria-label="Main">
          {links.map((l) =>
            l.external ? (
              <a key={l.label} href={l.to} className={linkCls}>
                {l.label}
              </a>
            ) : (
              <Link key={l.label} to={l.to} className={linkCls}>
                {l.label}
              </Link>
            ),
          )}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link to="/auth/login" className="rounded-lg px-4 py-2 text-sm text-white/70 hover:text-white">
            Log in
          </Link>
          <Link
            to="/auth/signup"
            className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-[#f3c4f7]"
          >
            Get started
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="text-white md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/10 px-6 pb-6 pt-4 md:hidden">
          <div className="flex flex-col gap-4">
            {links.map((l) => (
              <a key={l.label} href={l.to} className="text-base text-white/80">
                {l.label}
              </a>
            ))}
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Link to="/auth/login" className="rounded-lg border border-white/15 py-2.5 text-center text-sm text-white">
              Log in
            </Link>
            <Link to="/auth/signup" className="rounded-lg bg-white py-2.5 text-center text-sm font-medium text-black">
              Get started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;