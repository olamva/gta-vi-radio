import type { Station } from "@/match.ts";
import { cn } from "@/lib/utils";

interface StationArtProps {
  station: Station;
  className?: string;
}

export const StationArt = ({ station, className }: StationArtProps) => (
  <img
    src={station.icon}
    alt={`${station.name} logo`}
    loading="lazy"
    className={cn("aspect-square shrink-0 object-cover", className)}
  />
);
