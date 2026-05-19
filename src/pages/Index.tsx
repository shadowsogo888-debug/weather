import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CloudSun, Loader2 } from "lucide-react";
import { SearchBar } from "@/components/SearchBar";
import { UnitsToggle } from "@/components/UnitsToggle";
import { QuickLocations } from "@/components/QuickLocations";
import { CurrentHero } from "@/components/CurrentHero";
import { HourlyForecast } from "@/components/HourlyForecast";
import { DailyForecast } from "@/components/DailyForecast";
import { AirQualityCard } from "@/components/AirQualityCard";
import { WeatherMap } from "@/components/WeatherMap";
import {
  fetchAirQuality,
  fetchWeather,
  reverseGeocode,
  weatherInfo,
  type GeoLocation,
} from "@/lib/weather";
import {
  favKey,
  getFavorites,
  getTempUnit,
  getWindUnit,
  saveFavorites,
  setTempUnit as persistTemp,
  setWindUnit as persistWind,
  type Favorite,
  type TempUnit,
  type WindUnit,
} from "@/lib/units";

const DEFAULT_LOCATION: GeoLocation = {
  id: 0,
  name: "London",
  country: "United Kingdom",
  latitude: 51.5074,
  longitude: -0.1278,
};

const Index = () => {
  const [location, setLocation] = useState<GeoLocation>(DEFAULT_LOCATION);
  const [tempUnit, setTempUnitState] = useState<TempUnit>(getTempUnit());
  const [windUnit, setWindUnitState] = useState<WindUnit>(getWindUnit());
  const [favorites, setFavorites] = useState<Favorite[]>(getFavorites());

  const onTempChange = (u: TempUnit) => {
    setTempUnitState(u);
    persistTemp(u);
  };
  const onWindChange = (u: WindUnit) => {
    setWindUnitState(u);
    persistWind(u);
  };

  const weatherQ = useQuery({
    queryKey: ["weather", location.latitude, location.longitude, tempUnit, windUnit],
    queryFn: () => fetchWeather(location.latitude, location.longitude, tempUnit, windUnit),
    staleTime: 1000 * 60 * 10,
  });

  const airQ = useQuery({
    queryKey: ["air", location.latitude, location.longitude],
    queryFn: () => fetchAirQuality(location.latitude, location.longitude),
    staleTime: 1000 * 60 * 30,
  });

  // Dynamic background based on current weather + day/night
  useEffect(() => {
    const w = weatherQ.data?.current;
    if (!w) return;
    const info = weatherInfo(w.weather_code, w.is_day);
    document.body.style.setProperty("--weather-bg", `var(--${info.gradient})`);
  }, [weatherQ.data]);

  const isFavorite = useMemo(
    () => favorites.some((f) => f.id === favKey(location.latitude, location.longitude)),
    [favorites, location],
  );

  const toggleFavorite = () => {
    const id = favKey(location.latitude, location.longitude);
    let next: Favorite[];
    if (isFavorite) {
      next = favorites.filter((f) => f.id !== id);
    } else {
      next = [
        ...favorites,
        {
          id,
          name: location.name,
          country: location.country,
          latitude: location.latitude,
          longitude: location.longitude,
        },
      ];
    }
    setFavorites(next);
    saveFavorites(next);
  };

  const handleMapPick = async (lat: number, lon: number) => {
    const loc = await reverseGeocode(lat, lon);
    if (loc) setLocation(loc);
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 backdrop-blur-xl bg-background/30">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 md:flex-row md:items-center">
          <div className="flex items-center gap-2 shrink-0">
            <CloudSun className="h-7 w-7 text-foreground" />
            <span className="text-lg font-semibold tracking-tight">Weather Explorer</span>
          </div>
          <div className="flex-1 flex justify-center">
            <SearchBar onSelect={setLocation} />
          </div>
          <UnitsToggle
            tempUnit={tempUnit}
            windUnit={windUnit}
            onTempChange={onTempChange}
            onWindChange={onWindChange}
          />
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 md:py-8">
        <QuickLocations
          favorites={favorites}
          onSelect={setLocation}
          onRemove={(id) => {
            const next = favorites.filter((f) => f.id !== id);
            setFavorites(next);
            saveFavorites(next);
          }}
        />

        {weatherQ.isLoading && (
          <div className="glass-strong flex items-center justify-center gap-3 p-12 text-foreground/80">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading weather…
          </div>
        )}
        {weatherQ.isError && (
          <div className="glass-strong p-6 text-center text-foreground/80">
            Couldn't load weather. Please try another location.
          </div>
        )}

        {weatherQ.data && (
          <>
            <CurrentHero
              location={location}
              current={weatherQ.data.current}
              timezone={weatherQ.data.timezone}
              tempUnit={tempUnit}
              windUnit={windUnit}
              isFavorite={isFavorite}
              onToggleFavorite={toggleFavorite}
            />
            <HourlyForecast hourly={weatherQ.data.hourly} tempUnit={tempUnit} />
            <DailyForecast daily={weatherQ.data.daily} tempUnit={tempUnit} windUnit={windUnit} />
            {airQ.data && <AirQualityCard data={airQ.data} />}
            <WeatherMap lat={location.latitude} lon={location.longitude} onPick={handleMapPick} />
          </>
        )}

        <footer className="py-8 text-center text-xs text-foreground/60">
          Data by <a className="underline" href="https://open-meteo.com" target="_blank" rel="noreferrer">Open-Meteo</a> • Map by OpenStreetMap
        </footer>
      </main>
    </div>
  );
};

export default Index;
