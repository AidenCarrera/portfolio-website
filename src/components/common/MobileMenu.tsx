import type { ReactNode } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { EASE_OUT_EXPO } from "@/lib/styles";

interface MobileMenuProps {
  id: string;
  items: { label: string; path: string; isActive: boolean }[];
  /** Null when no social links are configured. */
  socials: ReactNode;
  /** Closes the menu. A link to the current page navigates nowhere, so the
   *  links ask for it themselves. */
  onClose: () => void;
}

/** Full-screen menu. Render it inside `AnimatePresence` for its exit fade. */
export default function MobileMenu({
  id,
  items,
  socials,
  onClose,
}: MobileMenuProps) {
  return (
    <motion.div
      id={id}
      className="fixed inset-0 -z-10 flex flex-col overflow-y-auto bg-ink-950/95 px-6 pt-28 pb-10 backdrop-blur-xl md:hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
    >
      <ul className="space-y-1">
        {items.map(({ label, path, isActive }, index) => (
          <motion.li
            key={path}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.6,
              ease: EASE_OUT_EXPO,
              delay: 0.05 + index * 0.05,
            }}
          >
            <Link
              href={path}
              onClick={onClose}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-baseline gap-4 rounded-lg py-2.5 text-[2.5rem] leading-none font-semibold tracking-[-0.04em] transition-colors ${
                isActive ? "text-brand" : "text-white hover:text-brand"
              }`}
            >
              <span className="w-6 eyebrow text-muted">
                {String(index + 1).padStart(2, "0")}
              </span>
              {label}
            </Link>
          </motion.li>
        ))}
      </ul>

      {socials && (
        <motion.div
          className="mt-auto border-t border-line pt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.35 }}
        >
          <p className="mb-4 eyebrow text-muted">Elsewhere</p>
          {socials}
        </motion.div>
      )}
    </motion.div>
  );
}
