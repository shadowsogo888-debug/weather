import { Star, X } from "lucide-react";
import { POPULAR_CITIES, type GeoLocation } from "@/lib/weather";
import type { Favorite } from "@/lib/units";

interface Props {
  favorites: Favorite[];
  onSelect: (loc: GeoLocation) => void;
  onRemove: (id: string) => void;
}

export const QuickLocations = ({ favorites, onSelect, onRemove }: Props) => {
  return (
    <section className="space-y-4">
      {favorites.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-medium text-foreground/70">Saved</h3>
          <div className="flex flex-wrap gap-2">
            {favorites.map((f) => (
              <div
                key={f.id}
                className="glass glass-hover group flex items-center gap-1.5 pl-3 pr-1 py-1.5"
              >
                <button
                  onClick={() =>
                    onSelect({
                      id: Date.now(),
                      name: f.name,
                      country: f.country,
                      latitude: f.latitude,
                      longitude: f.longitude,
                    })
                  }
                  className="flex items-center gap-1.5 text-sm"
                >
                  <Star className="h-3.5 w-3.5 fill-current text-amber-300" />
                  {f.name}
                  <span className="text-foreground/50">{f.country}</span>
                </button>
                <button
                  onClick={() => onRemove(f.id)}
                  className="rounded-md p-1 text-foreground/50 hover:bg-white/10 hover:text-foreground"
                  aria-label={`Remove ${f.name}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="mb-2 text-sm font-medium text-foreground/70">Popular cities</h3>
        <div className="flex flex-wrap gap-2">
          {POPULAR_CITIES.map((c) => (
            <button
              key={c.id}
              onClick={() => onSelect(c)}
              className="glass glass-hover px-3 py-1.5 text-sm"
            >
              {c.name}
              <span className="ml-1 text-foreground/50">{c.country}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
