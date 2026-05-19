import { Switch } from "@/components/ui/switch";
import type { TempUnit, WindUnit } from "@/lib/units";

interface Props {
  tempUnit: TempUnit;
  windUnit: WindUnit;
  onTempChange: (u: TempUnit) => void;
  onWindChange: (u: WindUnit) => void;
}

export const UnitsToggle = ({ tempUnit, windUnit, onTempChange, onWindChange }: Props) => {
  return (
    <div className="glass flex items-center gap-4 px-3 py-2 text-sm">
      <label className="flex items-center gap-2 cursor-pointer">
        <span className={tempUnit === "celsius" ? "font-semibold" : "text-foreground/60"}>°C</span>
        <Switch
          checked={tempUnit === "fahrenheit"}
          onCheckedChange={(c) => onTempChange(c ? "fahrenheit" : "celsius")}
          aria-label="Toggle temperature unit"
        />
        <span className={tempUnit === "fahrenheit" ? "font-semibold" : "text-foreground/60"}>°F</span>
      </label>
      <span className="text-foreground/30">|</span>
      <label className="flex items-center gap-2 cursor-pointer">
        <span className={windUnit === "kmh" ? "font-semibold" : "text-foreground/60"}>km/h</span>
        <Switch
          checked={windUnit === "mph"}
          onCheckedChange={(c) => onWindChange(c ? "mph" : "kmh")}
          aria-label="Toggle wind unit"
        />
        <span className={windUnit === "mph" ? "font-semibold" : "text-foreground/60"}>mph</span>
      </label>
    </div>
  );
};
