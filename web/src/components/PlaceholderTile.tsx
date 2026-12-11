import { ReactNode } from "react";

interface PlaceholderTileProps {
  icon: ReactNode;
  title: string;
  badge: string;
  subtitle: string;
  description: string;
  className?: string;
}

export function PlaceholderTile({
  icon,
  title,
  badge,
  subtitle,
  description,
  className = "",
}: PlaceholderTileProps) {
  return (
    <section
      className={`flex h-full min-h-0 flex-col justify-between rounded-2xl border border-dashed border-white/15 bg-slate-900/40 p-2.5 backdrop-blur-md ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          {icon}
          <h2 className="truncate text-sm font-semibold text-white">{title}</h2>
        </div>
        <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-medium text-slate-300">
          {badge}
        </span>
      </div>

      <div className="my-auto py-1 text-center">
        <p className="text-xs font-medium text-slate-300">{subtitle}</p>
        <p className="mt-0.5 text-[11px] text-slate-500">{description}</p>
      </div>
    </section>
  );
}
