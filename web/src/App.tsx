import { useEffect, useState } from "react";
import { Gift, Star } from "lucide-react";
import { HeaderBar } from "./components/HeaderBar";
import { BottomBar } from "./components/BottomBar";
import { DayCalendarCard } from "./components/DayCalendarCard";
import { WeekCalendarCard } from "./components/WeekCalendarCard";
import { ListsTile } from "./components/ListsTile";
import { PhotoFrameTile } from "./components/PhotoFrameTile";
import { ElfTile } from "./components/ElfTile";
import { PlaceholderTile } from "./components/PlaceholderTile";
import { WeatherModal } from "./components/WeatherModal";
import { EventDetailModal } from "./components/EventDetailModal";
import { DUMMY_DASHBOARD } from "./data/dummyData";
import { DashboardData, TodayEvent, WeatherData } from "./types";

const WEATHER_REFRESH_MS = 15 * 60 * 1000;

export function App() {
  const [data, setData] = useState<DashboardData>(DUMMY_DASHBOARD);
  const [christmasTheme] = useState(true);
  const [weatherModalOpen, setWeatherModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<{
    event: TodayEvent;
    dateLabel?: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: DashboardData | null) => {
        if (json) setData(json);
      })
      .catch(() => {
        // Fallback to local dummy data when running UI standalone
      });

    const weatherTimer = setInterval(() => {
      fetch("/api/weather")
        .then((res) => (res.ok ? res.json() : null))
        .then((weather: WeatherData | null) => {
          if (weather) {
            setData((prev) => ({ ...prev, weather }));
          }
        })
        .catch(() => {
          // Keep existing weather state if refresh fails
        });
    }, WEATHER_REFRESH_MS);

    return () => clearInterval(weatherTimer);
  }, []);

  return (
    <div
      className={`min-h-screen w-full transition-colors duration-500 sm:h-screen sm:w-screen sm:overflow-hidden ${
        christmasTheme
          ? "bg-gradient-to-br from-slate-950 via-rose-950/20 to-emerald-950/30"
          : "bg-slate-950"
      }`}
    >
      <div className="flex h-full w-full flex-col gap-2 p-2">
        <HeaderBar
          config={data.config}
          weather={data.weather}
          onOpenWeather={() => setWeatherModalOpen(true)}
        />

        {/* 2 columns x 3 rows for vertical 16:9 (9:16) monitor, stacked on narrow phones */}
        <main className="grid min-h-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-2 sm:grid-rows-3">
          {/* Row 1, Col 1 (Top Left): Today Calendar */}
          <DayCalendarCard
            todayEvents={data.today_events}
            eventsByOffset={data.events_by_offset}
            timezone={data.config.timezone}
            onSelectEvent={(event, dateLabel) => setSelectedEvent({ event, dateLabel })}
          />

          {/* Row 1, Col 2 (Top Right): Next 5 Days Calendar */}
          <WeekCalendarCard
            eventsByOffset={data.events_by_offset}
            timezone={data.config.timezone}
            onSelectEvent={(event, dateLabel) => setSelectedEvent({ event, dateLabel })}
          />

          {/* Row 2, Col 1: Grocery & To-Do Lists */}
          <ListsTile
            initialGrocery={data.lists.grocery}
            initialTodo={data.lists.todo}
          />

          {/* Row 2, Col 2: Photo Frame */}
          <PhotoFrameTile />

          {/* Row 3, Col 1: Digital Elf Plugin */}
          {data.elf.enabled === false ? (
            <PlaceholderTile
              icon={<Gift className="h-5 w-5 text-rose-400" />}
              title="Elf on the Shelf"
              badge="Plugin Off"
              subtitle="Seasonal Elf Plugin"
              description="Set ELF_ENABLED=true in .env to enable daily Elf adventures."
            />
          ) : (
            <ElfTile elf={data.elf} christmasTheme={christmasTheme} />
          )}

          {/* Row 3, Col 2: Phase 2 Checklists */}
          <PlaceholderTile
            icon={<Star className="h-5 w-5 text-amber-400" />}
            title="Family Checklists"
            badge="Phase 2"
            subtitle="Daily Chores & Star Rewards"
            description="Reserved tile for kids' daily routines and rewards."
          />
        </main>

        <BottomBar
          cameras={data.cameras ?? DUMMY_DASHBOARD.cameras ?? []}
        />
      </div>

      <WeatherModal
        weather={data.weather}
        tempUnit={data.config.temp_unit}
        open={weatherModalOpen}
        onClose={() => setWeatherModalOpen(false)}
      />

      <EventDetailModal
        event={selectedEvent?.event ?? null}
        dateLabel={selectedEvent?.dateLabel}
        onClose={() => setSelectedEvent(null)}
      />
    </div>
  );
}

export default App;
