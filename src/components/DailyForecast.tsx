import { useState } from "react";
import { format } from "date-fns";
import { ChevronDown, Sunrise, Sunset, Wind } from "lucide-react";
import { WeatherIcon } from "./WeatherIcon";
import { weatherInfo, windDirectionLabel, type DailyData } from "@/lib/weather";
import { tempSymbol, windSymbol, type TempUnit, type WindUnit } from "@/lib/units";

interface Props {
  daily: DailyData;
  tempUnit: TempUnit;
  windUnit: WindUnit;
}

export const DailyForecast = ({ daily, tempUnit, windUnit }: Props) => {
  const [open, setOpen] = useState<number | null>(null);

  const overallMax = Math.max(...daily.temperature_2m_max);
  const overallMin = Math.min(...daily.temperature_2m_min);
  const range = Math.max(1, overallMax - overallMin);

  return (
    <section className="glass-strong p-5 md:p-6 animate-slide-up">
      <h2 className="mb-4 text-lg font-semibold">7-day forecast</h2>
      <ul className="divide-y divide-white/10">
        {daily.time.map((day, i) => {
          const info = weatherInfo(daily.weather_code[i], 1);
          const max = daily.temperature_2m_max[i];
          const min = daily.temperature_2m_min[i];
          const left = ((min - overallMin) / range) * 100;
          const width = ((max - min) / range) * 100;
          const isOpen = open === i;

          return (
            <li key={day}>
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                className="grid w-full grid-cols-[80px_40px_1fr_auto] sm:grid-cols-[100px_40px_60px_1fr_60px_24px] items-center gap-3 py-3 text-left hover:bg-white/5 px-2 rounded-lg transition-colors"
              >
                <div>
                  <div className="font-medium">
                    {i === 0 ? "Today" : format(new Date(day), "EEE")}
                  </div>
                  <div className="text-xs text-foreground/60">{format(new Date(day), "d MMM")}</div>
                </div>
                <WeatherIcon name={info.icon} className="h-7 w-7" />
                <div className="hidden sm:block text-sm text-sky-300">
                  {daily.precipitation_probability_max[i] ?? 0}%
                </div>
                <div className="relative h-2 rounded-full bg-white/10">
                  <div
                    className="absolute h-2 rounded-full bg-gradient-to-r from-sky-400 via-emerald-300 to-amber-400"
                    style={{ left: `${left}%`, width: `${width}%` }}
                  />
                </div>
                <div className="hidden sm:flex justify-end gap-2 text-sm tabular-nums">
                  <span className="text-foreground/60">{Math.round(min)}°</span>
                  <span className="font-semibold">{Math.round(max)}°</span>
                </div>
                <div className="sm:flex sm:justify-end hidden">
                  <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                </div>
                <div className="sm:hidden flex justify-end gap-2 text-sm tabular-nums col-span-1">
                  <span className="text-foreground/60">{Math.round(min)}°</span>
                  <span className="font-semibold">{Math.round(max)}°</span>
                </div>
              </button>

              {isOpen && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 px-2 pb-4 animate-fade-in">
                  <Detail
                    icon={<Sunrise className="h-4 w-4" />}
                    label="Sunrise"
                    value={format(new Date(daily.sunrise[i]), "HH:mm")}
                  />
                  <Detail
                    icon={<Sunset className="h-4 w-4" />}
                    label="Sunset"
                    value={format(new Date(daily.sunset[i]), "HH:mm")}
                  />
                  <Detail
                    icon={<Wind className="h-4 w-4" />}
                    label="Max wind"
                    value={`${Math.round(daily.wind_speed_10m_max[i])} ${windSymbol(windUnit)} ${windDirectionLabel(daily.wind_direction_10m_dominant[i])}`}
                  />
                  <Detail
                    icon={<span className="text-xs">UV</span>}
                    label="UV index"
                    value={`${Math.round(daily.uv_index_max[i] ?? 0)}`}
                  />
                  <Detail
                    icon={<span className="text-xs">↑</span>}
                    label="Feels max"
                    value={`${Math.round(daily.apparent_temperature_max[i])}${tempSymbol(tempUnit)}`}
                  />
                  <Detail
                    icon={<span className="text-xs">↓</span>}
                    label="Feels min"
                    value={`${Math.round(daily.apparent_temperature_min[i])}${tempSymbol(tempUnit)}`}
                  />
                  <Detail
                    icon={<span className="text-xs">☔</span>}
                    label="Precip total"
                    value={`${daily.precipitation_sum[i]} mm`}
                  />
                  <Detail
                    icon={<span className="text-xs">☀️</span>}
                    label="Daylight"
                    value={`${Math.round(daily.daylight_duration[i] / 3600)} h`}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

const Detail = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
  <div className="glass px-3 py-2">
    <div className="flex items-center gap-1.5 text-xs text-foreground/60">
      {icon}
      {label}
    </div>
    <div className="mt-0.5 font-semibold">{value}</div>
  </div>
);
