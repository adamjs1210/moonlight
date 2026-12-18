import { useRef } from "react";
import { CalendarDays } from "lucide-react";
import { useFitFontSize } from "../hooks/useFitFontSize";
import { TodayEvent } from "../types";

interface WeekCalendarCardProps {
  eventsByOffset?: Record<string, TodayEvent[]>;
  timezone?: string;
  onSelectEvent: (event: TodayEvent, dateLabel: string) => void;
}

const DOT_MAP: Record<TodayEvent["color"], string> = {
  sky: "bg-sky-400",
  emerald: "bg-emerald-400",
  amber: "bg-amber-400",
  rose: "bg-rose-400",
};

function getDayMeta(offset: number, timezone?: string): { day: string; date: string } {
  const target = new Date();
  target.setDate(target.getDate() + offset);
  try {
    return {
      day: target.toLocaleDateString([], { weekday: "short", timeZone: timezone }),
      date: target.toLocaleDateString([], { month: "short", day: "numeric", timeZone: timezone }),
    };
  } catch {
    return {
      day: target.toLocaleDateString([], { weekday: "short" }),
      date: target.toLocaleDateString([], { month: "short", day: "numeric" }),
    };
  }
}

export function WeekCalendarCard({
  eventsByOffset,
  timezone,
  onSelectEvent,
}: WeekCalendarCardProps) {
  const days = [1, 2, 3, 4, 5].map((offset) => ({
    offset,
    ...getDayMeta(offset, timezone),
    events: eventsByOffset?.[String(offset)] ?? [],
  }));

  const totalEvents = days.reduce((sum, d) => sum + d.events.length, 0);

  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const fontSize = useFitFontSize(containerRef, contentRef, {
    minFontSize: 6,
    maxFontSize: 36,
    defaultFontSize: 14,
    deps: [eventsByOffset, timezone],
  });

  return (
    <section className="flex flex-col rounded-2xl border border-white/10 bg-slate-900/70 p-2.5 backdrop-blur-md sm:col-span-3 sm:h-full sm:min-h-0">
      <div className="mb-1.5 flex shrink-0 items-center justify-between">
        <div className="flex items-center gap-1.5">
          <CalendarDays className="h-4 w-4 text-emerald-400 sm:h-5 sm:w-5" />
          <h2 className="text-sm font-semibold text-white sm:text-base">Next 5 Days</h2>
        </div>
        <span className="text-xs font-medium text-slate-400">
          {totalEvents} events
        </span>
      </div>

      <div
        ref={containerRef}
        className="rounded-xl border border-white/5 bg-slate-950/40 sm:min-h-0 sm:flex-1 sm:overflow-hidden"
      >
        <div
          ref={contentRef}
          style={{ fontSize: `${fontSize}px` }}
          className="divide-y divide-white/5"
        >
          {days.map((day) => (
            <div key={day.offset} className="flex items-start gap-[0.55em] px-[0.6em] py-[0.35em]">
              <div className="w-[4.4em] shrink-0 pt-[0.08em] leading-tight">
                <div className="text-[0.95em] font-semibold text-slate-200">{day.day}</div>
                <div className="text-[0.78em] text-slate-500">{day.date}</div>
              </div>

              <div className="min-w-0 flex-1 space-y-[0.18em]">
                {day.events.length === 0 ? (
                  <div className="py-[0.1em] text-[0.85em] text-slate-600">No events</div>
                ) : (
                  day.events.map((evt) => (
                    <button
                      key={evt.id}
                      type="button"
                      onClick={() => onSelectEvent(evt, `${day.day}, ${day.date}`)}
                      className="flex w-full items-baseline gap-[0.45em] rounded px-[0.25em] py-[0.1em] text-left leading-snug transition hover:bg-white/5"
                    >
                      <span
                        className={`h-[0.42em] w-[0.42em] shrink-0 self-center rounded-full ${DOT_MAP[evt.color]}`}
                      />
                      <span className="shrink-0 text-[0.82em] tabular-nums text-slate-400">
                        {evt.time}
                      </span>
                      <span className="min-w-0 break-words font-medium text-slate-100">
                        {evt.title}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
