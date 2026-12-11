import { useEffect } from "react";
import { AlignLeft, Calendar, Clock, MapPin, X } from "lucide-react";
import { TodayEvent } from "../types";

interface EventDetailModalProps {
  event: TodayEvent | null;
  dateLabel?: string;
  onClose: () => void;
}

const BADGE_MAP: Record<TodayEvent["color"], string> = {
  sky: "bg-sky-500/20 text-sky-300",
  emerald: "bg-emerald-500/20 text-emerald-300",
  amber: "bg-amber-500/20 text-amber-300",
  rose: "bg-rose-500/20 text-rose-300",
};

export function EventDetailModal({ event, dateLabel, onClose }: EventDetailModalProps) {
  useEffect(() => {
    if (!event) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [event, onClose]);

  if (!event) return null;

  const timeRange =
    event.end_time && event.time !== "All Day"
      ? `${event.time} – ${event.end_time}`
      : event.time;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={event.title}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] min-h-[70vh] w-full max-w-4xl flex-col rounded-2xl border border-white/15 bg-slate-900 p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium sm:text-sm ${BADGE_MAP[event.color]}`}
          >
            {event.member}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close event details"
            className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h3 className="mt-4 text-2xl font-semibold text-white sm:text-3xl">
          {event.title}
        </h3>

        <div className="mt-5 flex min-h-0 flex-1 flex-col gap-3 text-sm text-slate-300 sm:text-base">
          {dateLabel && (
            <div className="flex items-center gap-2.5">
              <Calendar className="h-5 w-5 shrink-0 text-sky-400" />
              <span>{dateLabel}</span>
            </div>
          )}

          <div className="flex items-center gap-2.5">
            <Clock className="h-5 w-5 shrink-0 text-emerald-400" />
            <span>{timeRange}</span>
          </div>

          {event.location && (
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              <span className="break-words">{event.location}</span>
            </div>
          )}

          {event.description ? (
            <div className="mt-2 flex min-h-0 flex-1 items-start gap-3 rounded-xl border border-white/10 bg-slate-950/60 p-4 text-sm leading-relaxed text-slate-200 sm:text-base">
              <AlignLeft className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
              <p className="h-full overflow-y-auto whitespace-pre-wrap break-words pr-1">
                {event.description}
              </p>
            </div>
          ) : !event.location ? (
            <div className="mt-2 flex flex-1 items-center justify-center rounded-xl border border-dashed border-white/10 bg-slate-950/30 text-sm text-slate-500">
              No location or description provided.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
