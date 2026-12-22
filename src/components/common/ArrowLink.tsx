import type { ReactNode } from "react";
import Link from "next/link";
import HoverArrow from "@/components/common/HoverArrow";

interface ArrowLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
}

export default function ArrowLink({
  href,
  children,
  className = "",
}: ArrowLinkProps) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2 rounded-sm font-medium text-brand transition-colors hover:text-brand-pale ${className}`}
    >
      {children}
      <HoverArrow direction="forward" />
    </Link>
  );
}
