// Open-Meteo API helpers + weather code mapping

export interface GeoLocation {
  id: number;
  name: string;
  country: string;
  country_code?: string;
  admin1?: string;
  admin2?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  population?: number;
  feature_code?: string;
}

export interface CurrentWeather {
  temperature_2m: number;
  apparent_temperature: number;
  relative_humidity_2m: number;
  precipitation: number;
  weather_code: number;
  cloud_cover: number;
  pressure_msl: number;
  surface_pressure: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
  wind_gusts_10m: number;
  is_day: number;
  time: string;
}

export interface HourlyData {
  time: string[];
  temperature_2m: number[];
  apparent_temperature: number[];
  precipitation_probability: number[];
  precipitation: number[];
  weather_code: number[];
  wind_speed_10m: number[];
  relative_humidity_2m: number[];
  uv_index: number[];
  visibility: number[];
  is_day: number[];
}

export interface DailyData {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  apparent_temperature_max: number[];
  apparent_temperature_min: number[];
  sunrise: string[];
  sunset: string[];
  daylight_duration: number[];
  uv_index_max: number[];
  precipitation_sum: number[];
  precipitation_probability_max: number[];
  wind_speed_10m_max: number[];
  wind_gusts_10m_max: number[];
  wind_direction_10m_dominant: number[];
}

export interface WeatherResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  current: CurrentWeather;
  current_units: Record<string, string>;
  hourly: HourlyData;
  daily: DailyData;
}

export interface AirQualityResponse {
  current: {
    time: string;
    pm10: number;
    pm2_5: number;
    carbon_monoxide: number;
    nitrogen_dioxide: number;
    sulphur_dioxide: number;
    ozone: number;
    european_aqi: number;
    us_aqi: number;
  };
  hourly?: {
    time: string[];
    alder_pollen?: number[];
    birch_pollen?: number[];
    grass_pollen?: number[];
    mugwort_pollen?: number[];
    olive_pollen?: number[];
    ragweed_pollen?: number[];
  };
}

export async function geocode(query: string): Promise<GeoLocation[]> {
  if (!query.trim()) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=8&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Geocoding failed");
  const data = await res.json();
  return data.results ?? [];
}

export async function reverseGeocode(lat: number, lon: number): Promise<GeoLocation | null> {
  // Open-Meteo doesn't have a true reverse geocode; use BigDataCloud free endpoint as fallback
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`,
    );
    if (!res.ok) throw new Error();
    const d = await res.json();
    return {
      id: Date.now(),
      name: d.city || d.locality || d.principalSubdivision || "Selected location",
      country: d.countryName || "",
      country_code: d.countryCode,
      admin1: d.principalSubdivision,
      latitude: lat,
      longitude: lon,
    };
  } catch {
    return {
      id: Date.now(),
      name: `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
      country: "",
      latitude: lat,
      longitude: lon,
    };
  }
}

export async function fetchWeather(
  lat: number,
  lon: number,
  tempUnit: "celsius" | "fahrenheit" = "celsius",
  windUnit: "kmh" | "mph" = "kmh",
): Promise<WeatherResponse> {
  const params = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lon.toString(),
    current:
      "temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,is_day",
    hourly:
      "temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,relative_humidity_2m,uv_index,visibility,is_day",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,daylight_duration,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant",
    timezone: "auto",
    forecast_days: "7",
    temperature_unit: tempUnit,
    wind_speed_unit: windUnit,
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!res.ok) throw new Error("Weather fetch failed");
  return res.json();
}

export async function fetchAirQuality(lat: number, lon: number): Promise<AirQualityResponse> {
  const params = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lon.toString(),
    current: "pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,european_aqi,us_aqi",
    hourly: "alder_pollen,birch_pollen,grass_pollen,mugwort_pollen,olive_pollen,ragweed_pollen",
    timezone: "auto",
    forecast_days: "1",
  });
  const res = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${params}`);
  if (!res.ok) throw new Error("Air quality fetch failed");
  return res.json();
}

// Map WMO weather codes → label, icon name, gradient key
export interface WeatherInfo {
  label: string;
  icon: string; // lucide name
  gradient: string; // CSS variable name without --
}

export function weatherInfo(code: number, isDay = 1): WeatherInfo {
  const day = isDay === 1;
  if (code === 0) return { label: day ? "Clear sky" : "Clear night", icon: day ? "Sun" : "Moon", gradient: day ? "grad-clear-day" : "grad-clear-night" };
  if (code === 1) return { label: "Mainly clear", icon: day ? "Sun" : "Moon", gradient: day ? "grad-clear-day" : "grad-clear-night" };
  if (code === 2) return { label: "Partly cloudy", icon: day ? "CloudSun" : "CloudMoon", gradient: day ? "grad-cloudy" : "grad-cloudy-night" };
  if (code === 3) return { label: "Overcast", icon: "Cloud", gradient: day ? "grad-cloudy" : "grad-cloudy-night" };
  if (code === 45 || code === 48) return { label: "Fog", icon: "CloudFog", gradient: "grad-fog" };
  if (code >= 51 && code <= 57) return { label: "Drizzle", icon: "CloudDrizzle", gradient: "grad-rain" };
  if (code >= 61 && code <= 67) return { label: "Rain", icon: "CloudRain", gradient: "grad-rain" };
  if (code >= 71 && code <= 77) return { label: "Snow", icon: "CloudSnow", gradient: "grad-snow" };
  if (code >= 80 && code <= 82) return { label: "Rain showers", icon: "CloudRain", gradient: "grad-rain" };
  if (code >= 85 && code <= 86) return { label: "Snow showers", icon: "CloudSnow", gradient: "grad-snow" };
  if (code >= 95) return { label: "Thunderstorm", icon: "CloudLightning", gradient: "grad-storm" };
  return { label: "Unknown", icon: "Cloud", gradient: "grad-cloudy" };
}

export function aqiCategory(aqi: number): { label: string; color: string; advice: string } {
  if (aqi <= 20) return { label: "Good", color: "hsl(140 70% 50%)", advice: "Air quality is excellent." };
  if (aqi <= 40) return { label: "Fair", color: "hsl(80 70% 50%)", advice: "Air quality is acceptable." };
  if (aqi <= 60) return { label: "Moderate", color: "hsl(45 95% 55%)", advice: "Sensitive groups take care." };
  if (aqi <= 80) return { label: "Poor", color: "hsl(20 90% 55%)", advice: "Limit prolonged outdoor exertion." };
  if (aqi <= 100) return { label: "Very poor", color: "hsl(0 80% 55%)", advice: "Avoid outdoor activities." };
  return { label: "Extremely poor", color: "hsl(300 70% 50%)", advice: "Stay indoors if possible." };
}

export function pollenLevel(value?: number): { label: string; color: string } {
  const v = value ?? 0;
  if (v < 1) return { label: "None", color: "hsl(140 60% 50%)" };
  if (v < 20) return { label: "Low", color: "hsl(100 60% 50%)" };
  if (v < 50) return { label: "Moderate", color: "hsl(45 90% 55%)" };
  if (v < 100) return { label: "High", color: "hsl(20 90% 55%)" };
  return { label: "Very high", color: "hsl(0 80% 55%)" };
}

export function windDirectionLabel(deg: number): string {
  const dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  return dirs[Math.round(deg / 22.5) % 16];
}

export const POPULAR_CITIES: GeoLocation[] = [
  { id: 1, name: "London", country: "United Kingdom", latitude: 51.5074, longitude: -0.1278 },
  { id: 2, name: "New York", country: "United States", latitude: 40.7128, longitude: -74.006 },
  { id: 3, name: "Tokyo", country: "Japan", latitude: 35.6762, longitude: 139.6503 },
  { id: 4, name: "Paris", country: "France", latitude: 48.8566, longitude: 2.3522 },
  { id: 5, name: "Sydney", country: "Australia", latitude: -33.8688, longitude: 151.2093 },
  { id: 6, name: "Dubai", country: "United Arab Emirates", latitude: 25.2048, longitude: 55.2708 },
  { id: 7, name: "Singapore", country: "Singapore", latitude: 1.3521, longitude: 103.8198 },
  { id: 8, name: "Cape Town", country: "South Africa", latitude: -33.9249, longitude: 18.4241 },
];
