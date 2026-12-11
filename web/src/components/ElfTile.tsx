import { Gift, Sparkles } from "lucide-react";
import { ElfData } from "../types";

interface ElfTileProps {
  elf: ElfData;
  christmasTheme: boolean;
}

export function ElfTile({ elf, christmasTheme }: ElfTileProps) {
  return (
    <section
      className={`flex h-full min-h-0 flex-col justify-between rounded-2xl border p-2.5 backdrop-blur-md transition ${
        christmasTheme
          ? "border-rose-400/30 bg-gradient-to-br from-rose-950/70 via-slate-900/80 to-emerald-950/70"
          : "border-white/10 bg-slate-900/70"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <Gift className="h-4 w-4 shrink-0 text-rose-400" />
          <h2 className="truncate text-sm font-semibold text-white">
            Elf on the Shelf · {elf.name}
          </h2>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
          <Sparkles className="h-3 w-3" />
          {elf.days_until_christmas}d
        </span>
      </div>
      <p className="mt-1.5 text-xs text-slate-200">{elf.status}</p>
    </section>
  );
}
