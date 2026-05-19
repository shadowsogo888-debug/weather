import { useEffect, useRef, useState } from "react";
import { Loader2, MapPin, Search, Star } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { geocode, reverseGeocode, type GeoLocation } from "@/lib/weather";

interface Props {
  onSelect: (loc: GeoLocation) => void;
}

export const SearchBar = ({ onSelect }: Props) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeoLocation[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const r = await geocode(query);
        setResults(r);
        setOpen(true);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const pick = (loc: GeoLocation) => {
    onSelect(loc);
    setQuery("");
    setResults([]);
    setOpen(false);
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) return;
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const loc = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
        if (loc) onSelect(loc);
        setGeoLoading(false);
      },
      () => setGeoLoading(false),
      { timeout: 10000 },
    );
  };

  return (
    <div ref={wrapRef} className="relative w-full max-w-xl">
      <div className="glass-strong flex items-center gap-2 px-3 py-2">
        <Search className="h-5 w-5 text-foreground/70" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          placeholder="Search any city, country, or place…"
          className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-base placeholder:text-foreground/50"
          aria-label="Search location"
        />
        {loading && <Loader2 className="h-4 w-4 animate-spin text-foreground/60" />}
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={useMyLocation}
          disabled={geoLoading}
          className="gap-1.5 text-foreground/80 hover:text-foreground hover:bg-white/10"
          aria-label="Use my location"
        >
          {geoLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
          <span className="hidden sm:inline">My location</span>
        </Button>
      </div>

      {open && results.length > 0 && (
        <ul className="glass-strong absolute z-50 mt-2 max-h-80 w-full overflow-auto p-1 animate-fade-in">
          {results.map((r) => (
            <li key={`${r.id}-${r.latitude}`}>
              <button
                onClick={() => pick(r)}
                className="flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left hover:bg-white/10 transition-colors"
              >
                <Star className="mt-0.5 h-4 w-4 text-foreground/50" />
                <div className="min-w-0 flex-1">
                  <div className="font-medium truncate">
                    {r.name}
                    {r.admin1 && <span className="text-foreground/60">, {r.admin1}</span>}
                  </div>
                  <div className="text-xs text-foreground/60 truncate">
                    {r.country} • {r.latitude.toFixed(2)}, {r.longitude.toFixed(2)}
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
