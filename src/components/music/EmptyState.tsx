import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  message: string;
}

/** Stands in for a music section that has nothing to show. */
export default function EmptyState({ icon: Icon, message }: EmptyStateProps) {
  return (
    <div className="mt-12 panel rounded-2xl p-12 text-center">
      <Icon
        size={40}
        aria-hidden="true"
        className="mx-auto mb-4 text-slate-600"
      />
      <p className="text-slate-400">{message}</p>
    </div>
  );
}
