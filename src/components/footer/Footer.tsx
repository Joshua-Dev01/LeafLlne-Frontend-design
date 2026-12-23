import { Link } from "react-router-dom";
import { Leaf } from "lucide-react";
import { FaTwitter, FaInstagram, FaLinkedinIn, FaGithub } from "react-icons/fa";

const links = [
  { label: "Privacy Policy", to: "#" },
  { label: "Terms of Service", to: "#" },
  { label: "Community Guidelines", to: "#" },
  { label: "About", to: "/about" },
  { label: "Contact support", to: "/contact" },
];

const socials = [
  { icon: <FaGithub size={15} />, label: "GitHub", href: "#" },
  { icon: <FaTwitter size={15} />, label: "Twitter", href: "#" },
  { icon: <FaInstagram size={15} />, label: "Instagram", href: "#" },
  { icon: <FaLinkedinIn size={15} />, label: "LinkedIn", href: "#" },
];

const Footer = () => (
  <footer className="bg-black font-['Hanken_Grotesk',sans-serif] text-white">
    <div className="mx-auto max-w-[1280px] border-x border-t border-white/10 px-6 py-10 md:px-10">
      <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <Link to="/" className="flex items-center gap-2">
          <Leaf className="h-5 w-5 text-[#e55bf0]" />
          <span className="text-base font-semibold tracking-tight">LeafLine</span>
        </Link>

        <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Footer">
          {links.map((l) => (
            <Link key={l.label} to={l.to} className="text-sm text-white/50 transition-colors hover:text-white">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex gap-2">
          {socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              aria-label={s.label}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-white/60 transition-colors hover:border-[#e55bf0] hover:text-[#e55bf0]"
            >
              {s.icon}
            </a>
          ))}
        </div>
      </div>
      <p className="mt-10 text-xs text-white/35">© {new Date().getFullYear()} LeafLine. All rights reserved.</p>
    </div>
  </footer>
);

export default Footer;