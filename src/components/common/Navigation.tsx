"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import MobileMenu from "@/components/common/MobileMenu";

const NAV_ITEMS = [
  { label: "About", path: "/about" },
  { label: "Projects", path: "/projects" },
  { label: "Resume", path: "/resume" },
  { label: "Music", path: "/music" },
  { label: "Contact", path: "/contact" },
];
const MENU_ID = "mobile-menu";

function subscribeToScroll(onStoreChange: () => void) {
  window.addEventListener("scroll", onStoreChange, { passive: true });
  return () => window.removeEventListener("scroll", onStoreChange);
}

// Far enough down that a stray pixel of scroll does not flicker the bar.
const isScrolled = () => window.scrollY > 16;

interface NavigationProps {
  name: string;
  /** Server-rendered social links for the foot of the mobile menu. */
  socials: ReactNode;
}

export default function Navigation({ name, socials }: NavigationProps) {
  const pathname = usePathname();
  const scrolled = useSyncExternalStore(
    subscribeToScroll,
    isScrolled,
    () => false,
  );
  // The menu remembers the page it was opened on, so any navigation, including
  // back and forward, closes it without an effect to watch the route.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const closeMenu = () => setMenuPath(null);

  const items = NAV_ITEMS.map((item) => ({
    ...item,
    isActive: pathname.startsWith(item.path),
  }));

  // While the menu covers the page, the page behind it should neither scroll
  // nor take focus or clicks.
  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const root = document.documentElement;
    const background = document.querySelectorAll("main, footer");
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuPath(null);
      }
    };
    root.style.overflow = "hidden";
    background.forEach((element) => element.toggleAttribute("inert", true));
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      root.style.overflow = "";
      background.forEach((element) => element.toggleAttribute("inert", false));
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  // Condensed into a floating pill once the page moves; an open menu wants the
  // plain bar so the close button sits on the overlay, not in a capsule.
  const condensed = scrolled && !menuOpen;

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-2 sm:px-4">
      <nav
        aria-label="Primary"
        className={`mx-auto flex h-14 items-center justify-between rounded-full border transition-[max-width,background-color,border-color,box-shadow,padding] duration-500 ease-out-expo ${
          condensed
            ? "max-w-4xl border-line bg-ink-900/75 px-2 shadow-[0_20px_50px_-20px_rgb(0_0_0/0.8)] backdrop-blur-xl"
            : "max-w-7xl border-transparent px-1 sm:px-3"
        }`}
      >
        {/* The nav's only link home, so its label says so. */}
        <Link
          href="/"
          aria-label={`${name} — home`}
          aria-current={pathname === "/" ? "page" : undefined}
          className="group flex items-center gap-2.5 rounded-full py-1 pr-3 pl-1 font-semibold tracking-tight text-white"
        >
          <Image
            src="/developer-logo.svg"
            alt=""
            width={32}
            height={32}
            className="size-8 rounded-full shadow-[0_0_20px_-4px_rgb(0_255_204/0.6)] transition-transform duration-500 ease-out-expo group-hover:rotate-[-8deg]"
            preload
          />
          <span className="text-[0.9375rem]">{name}</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {items.map(({ label, path, isActive }) => (
            <li key={path}>
              <Link
                href={path}
                aria-current={isActive ? "page" : undefined}
                className={`relative isolate block rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                  isActive ? "text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active"
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-full border border-line-strong bg-white/6"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                {label}
              </Link>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => setMenuPath(menuOpen ? null : pathname)}
          className="flex size-11 items-center justify-center rounded-full text-white md:hidden"
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          aria-controls={MENU_ID}
        >
          {/* Two bars that cross into an X. */}
          <span aria-hidden="true" className="relative block h-3 w-5">
            <span
              className={`absolute left-0 h-0.5 w-5 rounded-full bg-current transition-transform duration-300 ease-out-expo ${
                menuOpen ? "top-[5px] rotate-45" : "top-0"
              }`}
            />
            <span
              className={`absolute left-0 h-0.5 rounded-full bg-current transition-all duration-300 ease-out-expo ${
                menuOpen ? "top-[5px] w-5 -rotate-45" : "top-2.5 w-3.5"
              }`}
            />
          </span>
        </button>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <MobileMenu
            id={MENU_ID}
            items={items}
            socials={socials}
            onClose={closeMenu}
          />
        )}
      </AnimatePresence>
    </header>
  );
}
