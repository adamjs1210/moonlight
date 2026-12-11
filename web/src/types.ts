export interface DashboardConfig {
  family_name: string;
  weather_location: string;
  timezone: string;
  time_format: "12h" | "24h" | string;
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
  low_f: number;
  condition: string;
}

export interface WeatherData {
  location: string;
  temp_f: number;
  condition: string;
  high_f: number;
  low_f: number;
  rain_chance: number;
  forecast: ForecastDay[];
}

export interface ListItem {
  id: string;
  text: string;
  done: boolean;
}

export interface ElfData {
  name: string;
  status: string;
  days_until_christmas: number;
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
