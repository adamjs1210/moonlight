export interface DashboardConfig {
  screen_name: string;
  weather_location: string;
  timezone: string;
  time_format: "12h" | "24h" | string;
  temp_unit?: "f" | "c" | "both" | string;
  snowfall_theme?: boolean;
  fireworks_theme?: boolean;
}

export interface TodayEvent {
  id: string;
  title: string;
  time: string;
  end_time?: string;
  member: string;
  color: "sky" | "emerald" | "amber" | "rose";
  location?: string;
  description?: string;
}

export interface WeekEvent {
  id: string;
  day: string;
  date: string;
  title: string;
  time: string;
}

export interface ForecastDay {
  day: string;
  high_f: number;
  high_c?: number;
  low_f: number;
  low_c?: number;
  condition: string;
}

export interface HourlyForecastItem {
  time: string;
  temp_f: number;
  temp_c?: number;
  precip_chance: number;
  condition: string;
}

export interface WeatherData {
  location: string;
  temp_f: number;
  temp_c?: number;
  condition: string;
  high_f: number;
  high_c?: number;
  low_f: number;
  low_c?: number;
  rain_chance: number;
  hourly?: HourlyForecastItem[];
  forecast: ForecastDay[];
}

export interface ListItem {
  id: string;
  text: string;
  done: boolean;
}

export interface ElfHistoryItem {
  date_key: string;
  label: string;
  status: string;
  days_until_christmas: number;
  image_url: string;
  joke_question?: string | null;
  joke_answer?: string | null;
}

export interface ElfData {
  enabled?: boolean;
  name: string;
  status: string;
  days_until_christmas: number;
  date_key?: string;
  image_url?: string | null;
  joke_question?: string | null;
  joke_answer?: string | null;
  history?: ElfHistoryItem[];
}

export interface CameraButtonConfig {
  id: string;
  label: string;
  image_url: string;
}

export interface DashboardData {
  config: DashboardConfig;
  today_events: TodayEvent[];
  events_by_offset?: Record<string, TodayEvent[]>;
  week_events: WeekEvent[];
  weather: WeatherData;
  lists: {
    grocery: ListItem[];
    todo: ListItem[];
  };
  elf: ElfData;
  cameras?: CameraButtonConfig[];
}
