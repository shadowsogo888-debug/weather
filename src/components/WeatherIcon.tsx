import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
  type LucideIcon,
} from "lucide-react";

const map: Record<string, LucideIcon> = {
  Sun,
  Moon,
  Cloud,
  CloudSun,
  CloudMoon,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
};

interface Props {
  name: string;
  className?: string;
}

export const WeatherIcon = ({ name, className }: Props) => {
  const Icon = map[name] ?? Cloud;
  return <Icon className={className} aria-hidden />;
};
