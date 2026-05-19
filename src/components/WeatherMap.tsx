import { useEffect } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";

// Fix default marker icons for bundlers
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconRetinaUrl from "leaflet/dist/images/marker-icon-2x.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";
L.Icon.Default.mergeOptions({ iconUrl, iconRetinaUrl, shadowUrl });

interface Props {
  lat: number;
  lon: number;
  onPick: (lat: number, lon: number) => void;
}

const Recenter = ({ lat, lon }: { lat: number; lon: number }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lon], 9, { duration: 1.2 });
  }, [lat, lon, map]);
  return null;
};

const ClickHandler = ({ onPick }: { onPick: (lat: number, lon: number) => void }) => {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

export const WeatherMap = ({ lat, lon, onPick }: Props) => {
  return (
    <section className="glass-strong p-5 md:p-6 animate-slide-up">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Map</h2>
        <span className="text-xs text-foreground/60">Click anywhere to fetch weather</span>
      </div>
      <div className="overflow-hidden rounded-xl">
        <MapContainer
          center={[lat, lon]}
          zoom={9}
          scrollWheelZoom={false}
          style={{ height: 380, width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={[lat, lon]} />
          <Recenter lat={lat} lon={lon} />
          <ClickHandler onPick={onPick} />
        </MapContainer>
      </div>
    </section>
  );
};
