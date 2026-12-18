import { useEffect, useRef, useState } from "react";
import { Gift, Home, Star, X } from "lucide-react";
import { HeaderBar } from "./components/HeaderBar";
import { BottomBar } from "./components/BottomBar";
import { DayCalendarCard } from "./components/DayCalendarCard";
import { WeekCalendarCard } from "./components/WeekCalendarCard";
import { ListsModal, ListType } from "./components/ListsModal";
import { SingleListCard } from "./components/SingleListCard";
import { PhotoFrameTile } from "./components/PhotoFrameTile";
import { ElfTile } from "./components/ElfTile";
import { PlaceholderTile } from "./components/PlaceholderTile";
import { SnowfallOverlay } from "./components/SnowfallOverlay";
import { WinterPopupsOverlay } from "./components/WinterPopupsOverlay";
import { FireworksOverlay } from "./components/FireworksOverlay";
import { WeatherModal } from "./components/WeatherModal";
import { EventDetailModal } from "./components/EventDetailModal";
import { DUMMY_DASHBOARD } from "./data/dummyData";
import { DashboardData, ListItem, TodayEvent, WeatherData } from "./types";

const WEATHER_REFRESH_MS = 15 * 60 * 1000;

// Temporary override: set to false to restore the Rewards & Home Assistant panels.
const TEMP_HIDE_REWARDS_AND_HA = true;
const DEFAULT_PHOTO_OVERLAY_SRC = "/temp-panel.svg";

export function App() {
  const mainRef = useRef<HTMLElement>(null);
  const [data, setData] = useState<DashboardData>(DUMMY_DASHBOARD);
  const [christmasTheme] = useState(true);
  const [weatherModalOpen, setWeatherModalOpen] = useState(false);
  const [tempPanelModalOpen, setTempPanelModalOpen] = useState(false);
  const [photoOverlaySrc, setPhotoOverlaySrc] = useState(DEFAULT_PHOTO_OVERLAY_SRC);
  const [activeListModal, setActiveListModal] = useState<ListType | null>(null);
  const [grocery, setGrocery] = useState<ListItem[]>(DUMMY_DASHBOARD.lists.grocery);
  const [todo, setTodo] = useState<ListItem[]>(DUMMY_DASHBOARD.lists.todo);
  const [selectedEvent, setSelectedEvent] = useState<{
    event: TodayEvent;
    dateLabel?: string;
  } | null>(null);

  useEffect(() => {
    if (!TEMP_HIDE_REWARDS_AND_HA) return;
    fetch("/api/photo-overlay")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { image_url?: string } | null) => {
        if (json?.image_url) {
          setPhotoOverlaySrc(json.image_url);
        }
      })
      .catch(() => {
        // Keep fallback placeholder when API is unavailable
      });
  }, []);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: DashboardData | null) => {
        if (json) {
          setData(json);
          setGrocery(json.lists.grocery);
          setTodo(json.lists.todo);
        }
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

  const getListState = (tab: ListType) =>
    tab === "grocery" ? ([grocery, setGrocery] as const) : ([todo, setTodo] as const);

  const toggleListItem = async (tab: ListType, id: string) => {
    const [items, setItems] = getListState(tab);
    const target = items.find((i) => i.id === id);
    if (!target) return;
    const nextDone = !target.done;

    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: nextDone } : item))
    );

    try {
      const res = await fetch(`/api/lists/items/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: nextDone }),
      });
      if (!res.ok) throw new Error("Failed to update item");
    } catch {
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, done: target.done } : item))
      );
    }
  };

  const addListItem = async (tab: ListType, text: string) => {
    const [, setItems] = getListState(tab);
    try {
      const res = await fetch(`/api/lists/${tab}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (res.ok) {
        const created: ListItem = await res.json();
        setItems((prev) => [...prev, created]);
      }
    } catch {
      // Fallback for standalone UI without API
      setItems((prev) => [
        ...prev,
        { id: `${tab}-${Date.now()}`, text, done: false },
      ]);
    }
  };

  const deleteListItem = async (tab: ListType, id: string) => {
    const [items, setItems] = getListState(tab);
    const previous = items;
    setItems((prev) => prev.filter((item) => item.id !== id));

    try {
      const res = await fetch(`/api/lists/items/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete item");
    } catch {
      setItems(previous);
    }
  };

  const clearCompletedListItems = async (tab: ListType) => {
    const [items, setItems] = getListState(tab);
    const previous = items;
    setItems((prev) => prev.filter((item) => !item.done));

    try {
      const res = await fetch(`/api/lists/${tab}/completed`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to clear completed");
    } catch {
      setItems(previous);
    }
  };

  const snowfallEnabled = Boolean(data.config.snowfall_theme);
  const fireworksEnabled = Boolean(data.config.fireworks_theme);

  return (
    <div
      className={`min-h-screen w-full bg-slate-950 transition-colors duration-500 sm:h-screen sm:w-screen sm:overflow-hidden ${
        snowfallEnabled ? "snowfall-theme" : ""
      } ${fireworksEnabled ? "fireworks-theme" : ""}`}
    >
      {snowfallEnabled && <SnowfallOverlay />}
      {fireworksEnabled && <FireworksOverlay />}
      <div className="flex min-h-screen w-full flex-col gap-2 p-2 sm:h-full sm:min-h-0">
        <HeaderBar
          config={data.config}
          weather={data.weather}
          onOpenWeather={() => setWeatherModalOpen(true)}
        />

        {/* 6-column x 3-row grid for vertical monitor, stacked on narrow phones */}
        <main
          ref={mainRef}
          className="relative grid grid-cols-1 gap-2 sm:min-h-0 sm:flex-1 sm:grid-cols-6 sm:grid-rows-3"
        >
          {snowfallEnabled && <WinterPopupsOverlay containerRef={mainRef} />}
          {/* Row 1, Left 50%: Today Calendar */}
          <DayCalendarCard
            todayEvents={data.today_events}
            eventsByOffset={data.events_by_offset}
            timezone={data.config.timezone}
            onSelectEvent={(event, dateLabel) => setSelectedEvent({ event, dateLabel })}
          />

          {/* Row 1, Right 50%: Next 5 Days Calendar */}
          <WeekCalendarCard
            eventsByOffset={data.events_by_offset}
            timezone={data.config.timezone}
            onSelectEvent={(event, dateLabel) => setSelectedEvent({ event, dateLabel })}
          />

          {/* Row 2, Left 2/3: Photo Frame */}
          <PhotoFrameTile />

          {/* Row 2, Right 1/3: Stacked Grocery & To-Do Rectangles */}
          <div className="flex min-h-0 flex-col gap-2 sm:col-span-2">
            <SingleListCard
              type="grocery"
              items={grocery}
              onToggleItem={toggleListItem}
              onAddItem={addListItem}
              onDeleteItem={deleteListItem}
              onExpand={(tab) => setActiveListModal(tab)}
            />
            <SingleListCard
              type="todo"
              items={todo}
              onToggleItem={toggleListItem}
              onAddItem={addListItem}
              onDeleteItem={deleteListItem}
              onExpand={(tab) => setActiveListModal(tab)}
            />
          </div>

          {/* Row 3, Left 2/3: Digital Elf Plugin */}
          {data.elf.enabled === false ? (
            <PlaceholderTile
              icon={<Gift className="h-5 w-5 text-rose-400" />}
              title="Elf on the Shelf"
              badge="Plugin Off"
              subtitle="Seasonal Elf Plugin"
              description="Set ELF_ENABLED=true in .env to enable daily Elf adventures."
              className="sm:col-span-4"
            />
          ) : (
            <ElfTile elf={data.elf} christmasTheme={christmasTheme} />
          )}

          {/* Row 3, Right 1/3: Temporary static image override (replaces Rewards & Home Assistant) */}
          {TEMP_HIDE_REWARDS_AND_HA ? (
            <section
              onClick={() => setTempPanelModalOpen(true)}
              className="relative flex h-full min-h-40 w-full cursor-pointer select-none overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-md transition hover:border-white/25 sm:col-span-2"
            >
              <img
                src={photoOverlaySrc}
                alt="Photo overlay"
                draggable={false}
                className="h-full w-full object-contain"
              />
            </section>
          ) : (
            <div className="flex min-h-0 flex-col gap-2 sm:col-span-2">
              <PlaceholderTile
                icon={<Star className="h-4 w-4 text-amber-400" />}
                title="Rewards"
                badge="Phase 2"
                subtitle="Daily Chores & Stars"
                description="Reserved for kids' routines and star rewards."
                className="flex-1"
              />
              <PlaceholderTile
                icon={<Home className="h-4 w-4 text-sky-400" />}
                title="Home Assistant"
                badge="Plugin"
                subtitle="Smart Home Controls"
                description="Reserved for lights, scenes, and sensors."
                className="flex-1"
              />
            </div>
          )}
        </main>

        <BottomBar
          cameras={data.cameras ?? DUMMY_DASHBOARD.cameras ?? []}
        />
      </div>

      <ListsModal
        activeList={activeListModal}
        grocery={grocery}
        todo={todo}
        onChangeTab={(tab) => setActiveListModal(tab)}
        onToggleItem={toggleListItem}
        onAddItem={addListItem}
        onDeleteItem={deleteListItem}
        onClearCompleted={clearCompletedListItems}
        onClose={() => setActiveListModal(null)}
      />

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

      {TEMP_HIDE_REWARDS_AND_HA && tempPanelModalOpen ? (
        <div
          onClick={() => setTempPanelModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-slate-900 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setTempPanelModalOpen(false)}
              aria-label="Close itinerary image"
              className="absolute right-3 top-3 z-10 rounded-full bg-slate-950/75 p-1.5 text-white transition hover:bg-slate-950"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="bg-slate-950">
              <img
                src={photoOverlaySrc}
                alt="Photo overlay"
                draggable={false}
                className="max-h-[85vh] w-full object-contain"
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default App;
