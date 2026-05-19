import { aqiCategory, pollenLevel, type AirQualityResponse } from "@/lib/weather";

interface Props {
  data: AirQualityResponse;
}

export const AirQualityCard = ({ data }: Props) => {
  const aqi = data.current.european_aqi;
  const cat = aqiCategory(aqi);
  const pct = Math.min(100, (aqi / 100) * 100);

  // Use first hourly reading (current hour)
  const h = data.hourly;
  const i = 0;
  const pollens = h
    ? [
        { name: "Grass", v: h.grass_pollen?.[i] },
        { name: "Tree (birch)", v: h.birch_pollen?.[i] },
        { name: "Tree (alder)", v: h.alder_pollen?.[i] },
        { name: "Tree (olive)", v: h.olive_pollen?.[i] },
        { name: "Weed (ragweed)", v: h.ragweed_pollen?.[i] },
        { name: "Mugwort", v: h.mugwort_pollen?.[i] },
      ].filter((p) => p.v !== undefined && p.v !== null)
    : [];

  return (
    <section className="glass-strong p-5 md:p-6 animate-slide-up">
      <h2 className="mb-4 text-lg font-semibold">Air quality &amp; pollen</h2>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="glass p-5">
          <div className="text-xs uppercase tracking-wide text-foreground/60">European AQI</div>
          <div className="mt-2 flex items-end gap-3">
            <div className="text-5xl font-light tabular-nums">{Math.round(aqi)}</div>
            <div className="pb-1">
              <div className="text-lg font-semibold" style={{ color: cat.color }}>
                {cat.label}
              </div>
              <div className="text-xs text-foreground/60">{cat.advice}</div>
            </div>
          </div>
          <div className="mt-4 h-2 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${pct}%`, background: cat.color }}
            />
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-foreground/50">
            <span>0 Good</span>
            <span>50</span>
            <span>100+ Very poor</span>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2 text-sm">
            <Pol label="PM2.5" value={data.current.pm2_5} unit="µg/m³" />
            <Pol label="PM10" value={data.current.pm10} unit="µg/m³" />
            <Pol label="O₃" value={data.current.ozone} unit="µg/m³" />
            <Pol label="NO₂" value={data.current.nitrogen_dioxide} unit="µg/m³" />
            <Pol label="SO₂" value={data.current.sulphur_dioxide} unit="µg/m³" />
            <Pol label="CO" value={data.current.carbon_monoxide} unit="µg/m³" />
          </div>
        </div>

        <div className="glass p-5">
          <div className="text-xs uppercase tracking-wide text-foreground/60">Pollen levels</div>
          {pollens.length === 0 ? (
            <p className="mt-3 text-sm text-foreground/70">Pollen data not available for this location.</p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {pollens.map((p) => {
                const lvl = pollenLevel(p.v);
                return (
                  <li key={p.name} className="flex items-center gap-3">
                    <span className="w-32 text-sm">{p.name}</span>
                    <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, ((p.v ?? 0) / 100) * 100)}%`,
                          background: lvl.color,
                        }}
                      />
                    </div>
                    <span className="w-20 text-right text-xs" style={{ color: lvl.color }}>
                      {lvl.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
};

const Pol = ({ label, value, unit }: { label: string; value: number; unit: string }) => (
  <div className="rounded-lg bg-white/5 px-3 py-2">
    <div className="text-[10px] uppercase tracking-wide text-foreground/60">{label}</div>
    <div className="mt-0.5 text-sm font-semibold tabular-nums">
      {value?.toFixed(1) ?? "—"} <span className="text-[10px] font-normal text-foreground/60">{unit}</span>
    </div>
  </div>
);
