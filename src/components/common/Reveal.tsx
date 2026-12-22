"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { EASE_OUT_EXPO } from "@/lib/styles";

interface RevealProps {
  children: ReactNode;
  /** Seconds to hold before starting, for staggering siblings in a grid. */
  delay?: number;
  className?: string;
}

/** Fades and lifts its children in the first time they scroll into view. */
export default function Reveal({
  children,
  delay = 0,
  className,
}: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay }}
    >
      {children}
    </motion.div>
  );
}
