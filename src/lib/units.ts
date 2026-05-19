export type TempUnit = "celsius" | "fahrenheit";
export type WindUnit = "kmh" | "mph";

const TEMP_KEY = "we_temp_unit";
const WIND_KEY = "we_wind_unit";
const FAV_KEY = "we_favorites";

export const getTempUnit = (): TempUnit => (localStorage.getItem(TEMP_KEY) as TempUnit) || "celsius";
export const setTempUnit = (u: TempUnit) => localStorage.setItem(TEMP_KEY, u);
export const getWindUnit = (): WindUnit => (localStorage.getItem(WIND_KEY) as WindUnit) || "kmh";
export const setWindUnit = (u: WindUnit) => localStorage.setItem(WIND_KEY, u);

export const tempSymbol = (u: TempUnit) => (u === "celsius" ? "°C" : "°F");
export const windSymbol = (u: WindUnit) => (u === "kmh" ? "km/h" : "mph");

export interface Favorite {
  id: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

export const getFavorites = (): Favorite[] => {
  try {
    return JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
  } catch {
    return [];
  }
};
export const saveFavorites = (favs: Favorite[]) => localStorage.setItem(FAV_KEY, JSON.stringify(favs));

export const favKey = (lat: number, lon: number) => `${lat.toFixed(3)}_${lon.toFixed(3)}`;
