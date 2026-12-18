import { useRef } from "react";
import { Calendar } from "lucide-react";
import { useFitFontSize } from "../hooks/useFitFontSize";
import { TodayEvent } from "../types";

interface DayCalendarCardProps {
  todayEvents: TodayEvent[];
  eventsByOffset?: Record<string, TodayEvent[]>;
  timezone?: string;
  onSelectEvent: (event: TodayEvent, dateLabel: string) => void;
}

const COLOR_MAP: Record<TodayEvent["color"], string> = {
  sky: "border-l-sky-400 bg-sky-500/10 text-sky-200",
  emerald: "border-l-emerald-400 bg-emerald-500/10 text-emerald-200",
  amber: "border-l-amber-400 bg-amber-500/10 text-amber-200",
  rose: "border-l-rose-400 bg-rose-500/10 text-rose-200",
};

function formatModalDate(timezone?: string): string {
  const now = new Date();
  try {
    return now.toLocaleDateString([], {
      weekday: "short",
      month: "short",
      day: "numeric",
      timeZone: timezone,
    });
  } catch {
    return now.toLocaleDateString([], {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  }
}

export function DayCalendarCard({
  todayEvents,
  eventsByOffset,
  timezone,
  onSelectEvent,
}: DayCalendarCardProps) {
  const events = eventsByOffset?.["0"] ?? todayEvents;
  const dateLabel = formatModalDate(timezone);

  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const fontSize = useFitFontSize(containerRef, contentRef, {
    minFontSize: 6,
    maxFontSize: 48,
    defaultFontSize: 15,
    deps: [events],
  });

  return (
    <section className="flex flex-col rounded-2xl border border-white/10 bg-slate-900/70 p-2.5 backdrop-blur-md sm:col-span-3 sm:h-full sm:min-h-0">
      <div className="mb-1.5 flex shrink-0 items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Calendar className="h-4 w-4 text-sky-400 sm:h-5 sm:w-5" />
          <h2 className="text-sm font-semibold text-white sm:text-base">{dateLabel}</h2>
        </div>
        <span className="text-xs font-medium text-slate-400">
          {events.length} {events.length === 1 ? "event" : "events"}
        </span>
      </div>

      {/* All Events for Today, dynamically scaled to fill the grid square */}
      <div ref={containerRef} className="sm:min-h-0 sm:flex-1 sm:overflow-hidden">
        {events.length === 0 ? (
          <div className="flex h-full min-h-16 items-center justify-center rounded-xl border border-dashed border-white/10 bg-slate-950/30 text-sm text-slate-500 sm:text-lg">
            No events scheduled
          </div>
        ) : (
          <div
            ref={contentRef}
            style={{ fontSize: `${fontSize}px` }}
            className="flex flex-col gap-[0.2em]"
          >
            {events.map((event) => (
              <button
                key={event.id}
                type="button"
                onClick={() => onSelectEvent(event, dateLabel)}
                className={`flex w-full items-baseline gap-[0.45em] rounded-[0.45em] border border-white/5 border-l-4 px-[0.55em] py-[0.22em] text-left transition hover:brightness-125 ${COLOR_MAP[event.color]}`}
              >
                <span className="shrink-0 text-[0.8em] tabular-nums text-slate-300">
                  {event.time}
                </span>
                <span className="min-w-0 break-words font-medium leading-tight text-white">
                  {event.title}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
