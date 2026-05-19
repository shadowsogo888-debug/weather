import { format } from "date-fns";
import { Heart, MapPin } from "lucide-react";
import { WeatherIcon } from "./WeatherIcon";
import { Button } from "@/components/ui/button";
import {
  weatherInfo,
  windDirectionLabel,
  type CurrentWeather,
  type GeoLocation,
} from "@/lib/weather";
import { tempSymbol, windSymbol, type TempUnit, type WindUnit } from "@/lib/units";

interface Props {
  location: GeoLocation;
  current: CurrentWeather;
  timezone: string;
  tempUnit: TempUnit;
  windUnit: WindUnit;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export const CurrentHero = ({
  location,
  current,
  timezone,
  tempUnit,
  windUnit,
  isFavorite,
  onToggleFavorite,
}: Props) => {
  const info = weatherInfo(current.weather_code, current.is_day);
  const localTime = new Date(current.time);

  return (
    <section className="glass-strong p-6 md:p-10 animate-slide-up">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-foreground/80">
            <MapPin className="h-4 w-4" />
            <h1 className="text-xl md:text-2xl font-semibold text-shadow-soft">
              {location.name}
              {location.admin1 && <span className="text-foreground/70">, {location.admin1}</span>}
              {location.country && <span className="text-foreground/70">, {location.country}</span>}
            </h1>
          </div>
          <p className="mt-1 text-sm text-foreground/70">
            {format(localTime, "EEEE, d MMMM • HH:mm")} ({timezone})
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleFavorite}
          className="gap-1.5 text-foreground/90 hover:bg-white/10"
        >
          <Heart className={`h-4 w-4 ${isFavorite ? "fill-current text-red-400" : ""}`} />
          {isFavorite ? "Saved" : "Save"}
        </Button>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-6 md:gap-10">
        <WeatherIcon name={info.icon} className="h-28 w-28 md:h-36 md:w-36 text-foreground drop-shadow-lg" />
        <div>
          <div className="text-7xl md:text-8xl font-light leading-none text-shadow-soft">
            {Math.round(current.temperature_2m)}
            <span className="text-4xl md:text-5xl align-top text-foreground/80">{tempSymbol(tempUnit)}</span>
          </div>
          <div className="mt-2 text-xl md:text-2xl font-medium">{info.label}</div>
          <div className="text-foreground/70">
            Feels like {Math.round(current.apparent_temperature)}
            {tempSymbol(tempUnit)}
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Stat label="Humidity" value={`${current.relative_humidity_2m}%`} />
        <Stat
          label="Wind"
          value={`${Math.round(current.wind_speed_10m)} ${windSymbol(windUnit)}`}
          sub={windDirectionLabel(current.wind_direction_10m)}
        />
        <Stat label="Gusts" value={`${Math.round(current.wind_gusts_10m)} ${windSymbol(windUnit)}`} />
        <Stat label="Pressure" value={`${Math.round(current.pressure_msl)} hPa`} />
        <Stat label="Cloud cover" value={`${current.cloud_cover}%`} />
        <Stat label="Precipitation" value={`${current.precipitation} mm`} />
      </div>
    </section>
  );
};

const Stat = ({ label, value, sub }: { label: string; value: string; sub?: string }) => (
  <div className="glass glass-hover px-4 py-3">
    <div className="text-xs uppercase tracking-wide text-foreground/60">{label}</div>
    <div className="mt-1 text-lg font-semibold">{value}</div>
    {sub && <div className="text-xs text-foreground/60">{sub}</div>}
  </div>
);
