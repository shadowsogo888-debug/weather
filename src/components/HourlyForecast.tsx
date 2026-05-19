import { useMemo } from "react";
import { format } from "date-fns";
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { WeatherIcon } from "./WeatherIcon";
import { weatherInfo, type HourlyData } from "@/lib/weather";
import { tempSymbol, type TempUnit } from "@/lib/units";

interface Props {
  hourly: HourlyData;
  tempUnit: TempUnit;
}

export const HourlyForecast = ({ hourly, tempUnit }: Props) => {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const now = new Date();
  const startIdx = useMemo(() => {
    const idx = hourly.time.findIndex((t) => new Date(t) >= new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours()));
    return Math.max(0, idx);
  }, [hourly.time, now]);

  const slice = 48;
  const items = hourly.time.slice(startIdx, startIdx + slice).map((t, i) => {
    const j = startIdx + i;
    return {
      time: t,
      hour: format(new Date(t), "HH:mm"),
      day: format(new Date(t), "EEE"),
      temp: Math.round(hourly.temperature_2m[j]),
      precip: hourly.precipitation_probability[j] ?? 0,
      code: hourly.weather_code[j],
      isDay: hourly.is_day[j],
    };
  });

  return (
    <section className="glass-strong p-5 md:p-6 animate-slide-up">
      <h2 className="mb-4 text-lg font-semibold">Next 48 hours</h2>

      <div className="-mx-2 overflow-x-auto scrollbar-hide">
        <div className="flex gap-2 px-2 pb-2">
          {items.map((it) => {
            const info = weatherInfo(it.code, it.isDay);
            return (
              <div
                key={it.time}
                className="glass glass-hover flex min-w-[78px] flex-col items-center gap-1 px-2 py-3"
              >
                <div className="text-xs text-foreground/70">{it.hour}</div>
                <WeatherIcon name={info.icon} className="h-7 w-7" />
                <div className="font-semibold">
                  {it.temp}
                  {tempSymbol(tempUnit)}
                </div>
                <div className="text-xs text-sky-300">{it.precip}%</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 h-56 w-full">
        <ResponsiveContainer>
          <ComposedChart data={items} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(45 95% 65%)" stopOpacity={0.6} />
                <stop offset="100%" stopColor="hsl(200 95% 60%)" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 100% / 0.1)" />
            <XAxis dataKey="hour" stroke="hsl(0 0% 100% / 0.6)" fontSize={11} interval={3} />
            <YAxis yAxisId="t" stroke="hsl(0 0% 100% / 0.6)" fontSize={11} />
            <YAxis yAxisId="p" orientation="right" stroke="hsl(0 0% 100% / 0.4)" fontSize={11} domain={[0, 100]} hide />
            <Tooltip
              contentStyle={{
                background: "hsl(220 40% 14% / 0.95)",
                border: "1px solid hsl(0 0% 100% / 0.15)",
                borderRadius: "0.75rem",
                color: "hsl(210 40% 98%)",
              }}
              formatter={(value: number, name: string) => {
                if (name === "Temp") return [`${value}${tempSymbol(tempUnit)}`, name];
                if (name === "Precip %") return [`${value}%`, name];
                return [value, name];
              }}
            />
            <Bar yAxisId="p" dataKey="precip" name="Precip %" fill="hsl(200 95% 60% / 0.5)" radius={[4, 4, 0, 0]} />
            <Area
              yAxisId="t"
              type="monotone"
              dataKey="temp"
              name="Temp"
              stroke="hsl(45 95% 65%)"
              strokeWidth={2.5}
              fill="url(#tempGrad)"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};
