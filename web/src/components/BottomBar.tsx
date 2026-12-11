import { Mic } from "lucide-react";
import { CameraButtonConfig } from "../types";

interface BottomBarProps {
  cameras: CameraButtonConfig[];
  activeCameraId?: string | null;
  onSelectCamera?: (camera: CameraButtonConfig) => void;
  onVoiceClick?: () => void;
}

export function BottomBar({
  cameras,
  activeCameraId,
  onSelectCamera,
  onVoiceClick,
}: BottomBarProps) {
  return (
    <footer className="flex shrink-0 items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/70 px-3 py-2 backdrop-blur-md">
      {/* Variable camera buttons */}
      <div className="flex min-w-0 flex-1 items-center gap-2.5 overflow-x-auto py-0.5">
        {cameras.map((cam) => {
          const isActive = activeCameraId === cam.id;
          return (
            <button
              key={cam.id}
              type="button"
              onClick={() => onSelectCamera?.(cam)}
              title={cam.label}
              aria-label={cam.label}
              className={`group relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border bg-slate-950/60 p-0.5 transition hover:scale-105 active:scale-95 ${
                isActive
                  ? "border-sky-400 ring-2 ring-sky-400/40"
                  : "border-white/15 hover:border-sky-400/50"
              }`}
            >
              <img
                src={cam.image_url}
                alt={cam.label}
                className="h-full w-full rounded-[10px] object-cover"
              />
            </button>
          );
        })}
      </div>

      {/* Voice microphone button in bottom right */}
      <button
        type="button"
        onClick={onVoiceClick}
        title="Voice & Timers"
        aria-label="Voice & Timers"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/15 text-emerald-300 shadow-inner transition hover:scale-105 hover:border-emerald-400/60 hover:bg-emerald-500/25 active:scale-95"
      >
        <Mic className="h-5 w-5" />
      </button>
    </footer>
  );
}
