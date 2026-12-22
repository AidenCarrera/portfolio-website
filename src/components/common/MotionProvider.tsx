"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";

/**
 * Has every Motion component follow the visitor's reduced motion setting:
 * movement is dropped, while fades still play.
 */
export default function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
