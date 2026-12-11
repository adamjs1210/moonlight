import { CalendarDays } from "lucide-react";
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

  return (
    <section className="flex h-full min-h-0 flex-col rounded-2xl border border-white/10 bg-slate-900/70 p-2.5 backdrop-blur-md">
      <div className="mb-1.5 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <CalendarDays className="h-4 w-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-white">Next 5 Days</h2>
        </div>
        <span className="text-[11px] font-medium text-slate-400">
          {days.reduce((sum, d) => sum + d.events.length, 0)} events
        </span>
      </div>

      <div className="min-h-0 flex-1 divide-y divide-white/5 overflow-hidden rounded-xl border border-white/5 bg-slate-950/40">
        {days.map((day) => (
          <div key={day.offset} className="flex items-start gap-2 px-2 py-1">
            <div className="w-14 shrink-0 pt-0.5 leading-tight">
              <div className="text-[11px] font-semibold text-slate-200">{day.day}</div>
              <div className="text-[10px] text-slate-500">{day.date}</div>
            </div>

            <div className="min-w-0 flex-1 space-y-0.5">
              {day.events.length === 0 ? (
                <div className="py-0.5 text-xs text-slate-600">No events</div>
              ) : (
                day.events.map((evt) => (
                  <button
                    key={evt.id}
                    type="button"
                    onClick={() => onSelectEvent(evt, `${day.day}, ${day.date}`)}
                    className="flex w-full items-center gap-2 rounded px-1 py-0.5 text-left text-xs leading-snug transition hover:bg-white/5"
                  >
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOT_MAP[evt.color]}`}
                    />
                    <span className="shrink-0 tabular-nums text-[11px] text-slate-400">
                      {evt.time}
                    </span>
                    <span className="min-w-0 truncate font-medium text-slate-100">
                      {evt.title}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
