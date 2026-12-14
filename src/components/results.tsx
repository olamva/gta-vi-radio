import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ProfileAvatar } from "@/components/profile-avatar";
import { ShareButton } from "@/components/share-button";
import { SpotifyIcon } from "@/components/spotify-icon";
import { StationArt } from "@/components/station-art";
import {
  matchLabel,
  normalize,
  playlistUrl,
  type Hit,
  type Ranking,
} from "@/match.ts";
import type { Profiles } from "@/spotify.ts";

interface ResultsProps {
  rankings: Ranking[];
  profiles: Profiles;
}

interface RowProps {
  ranking: Ranking;
  rank: number;
  profiles: Profiles;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface HitListProps {
  title: string;
  hits: Hit[];
  score: number;
  profiles: Profiles;
}

interface ShowMoreProps {
  children: ReactNode;
  expanded: boolean;
  onClick: () => void;
}

const MINOR_SHARE = 0.02;
const MIN_HIDDEN = 3;

const stationStyle = (color: string) =>
  ({ "--station": color }) as CSSProperties;

const ShowMore = ({ children, expanded, onClick }: ShowMoreProps) => (
  <Button
    variant="ghost"
    onClick={onClick}
    aria-expanded={expanded}
    className="text-muted-foreground"
  >
    {expanded ? "− Show less" : <>+ {children}</>}
  </Button>
);

const HitList = ({ title, hits, score, profiles }: HitListProps) => {
  const [expanded, setExpanded] = useState(false);
  const major = hits.filter(({ weight }) => weight / score >= MINOR_SHARE);
  const hidden = hits.length - major.length;
  const collapsible = hidden >= MIN_HIDDEN;
  const visible = expanded || !collapsible ? hits : major;
  return (
    hits.length > 0 && (
      <section>
        <h4 className="font-display text-base font-bold text-muted-foreground uppercase">
          {title}
        </h4>
        <ul className="mt-3 flex flex-wrap gap-2">
          {visible.map(({ artist }) => (
            <li key={artist} className="min-w-0">
              <a
                href={profiles.get(normalize(artist))?.url}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 min-w-0 items-center gap-2.5 bg-white/5 pr-3 transition-colors hover:bg-white/10"
              >
                <ProfileAvatar
                  name={artist}
                  image={profiles.get(normalize(artist))?.image}
                  className="size-9"
                />
                <span className="truncate text-sm font-medium">{artist}</span>
              </a>
            </li>
          ))}
          {collapsible && (
            <li>
              <ShowMore
                expanded={expanded}
                onClick={() => setExpanded(!expanded)}
              >
                {hidden} more
              </ShowMore>
            </li>
          )}
        </ul>
      </section>
    )
  );
};

const Row = ({ ranking, rank, profiles, open, onOpenChange }: RowProps) => {
  const { station, hits, score } = ranking;
  const morph = (part: string) => ({ viewTransitionName: `${part}-${rank}` });
  const toggle = (next: boolean) =>
    document.startViewTransition
      ? document.startViewTransition(() => flushSync(() => onOpenChange(next)))
      : onOpenChange(next);
  return (
    <li
      style={{ ...stationStyle(station.color), ...morph("row") }}
      className="border-b border-white/15 [view-transition-class:clip]"
    >
      <Collapsible
        open={open}
        onOpenChange={toggle}
        disabled={!hits.length}
        className="group/row"
      >
        {!open && (
          <div className="relative grid grid-cols-[2rem_3.5rem_minmax(0,1fr)_auto] items-center gap-x-3 py-4 sm:grid-cols-[3.5rem_4rem_minmax(0,1fr)_auto] sm:gap-x-4">
            <span
              style={morph("rank")}
              className="w-fit font-display text-3xl font-black text-muted-foreground tabular-nums transition-colors group-hover/row:text-[var(--station)] sm:text-4xl"
            >
              {rank}
            </span>
            <div style={morph("art")}>
              <StationArt station={station} className="w-full" />
            </div>
            <div className="min-w-0">
              <h2>
                <CollapsibleTrigger
                  style={morph("title")}
                  className="max-w-full text-left font-display text-xl leading-tight font-black uppercase outline-none after:absolute after:inset-0 enabled:cursor-pointer focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset sm:truncate sm:text-2xl"
                >
                  {station.name}
                </CollapsibleTrigger>
              </h2>
              <p
                style={morph("meta")}
                className="pointer-events-none text-sm text-muted-foreground [view-transition-class:clip]"
              >
                {matchLabel(hits)}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <Button
                asChild
                variant="ghost"
                size="icon"
                className="relative z-10 text-muted-foreground"
              >
                <a
                  href={playlistUrl(station)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open ${station.name} on Spotify`}
                  title="Open on Spotify"
                >
                  <SpotifyIcon className="size-5" />
                </a>
              </Button>
              <ChevronDown
                aria-hidden
                style={morph("chevron")}
                className={`pointer-events-none size-5 text-muted-foreground ${hits.length ? "" : "invisible"}`}
              />
            </div>
          </div>
        )}
        <CollapsibleContent>
          <div className="relative grid gap-8 pt-6 pb-14 md:grid-cols-[minmax(0,280px)_1fr]">
            <div style={morph("art")} className="w-full max-w-72">
              <StationArt station={station} className="w-full" />
            </div>
            <div className="min-w-0">
              <p className="w-fit font-display text-2xl font-bold text-foreground uppercase">
                Your{" "}
                <span className="text-[var(--station)] tabular-nums">
                  #
                  <span style={morph("rank")} className="inline-block">
                    {rank}
                  </span>
                </span>{" "}
                station
              </p>
              <h2 className="mt-2 font-display text-5xl leading-[0.85] font-black uppercase sm:text-8xl">
                <CollapsibleTrigger
                  style={morph("title")}
                  className="cursor-pointer text-left outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
                >
                  {station.name}
                </CollapsibleTrigger>
              </h2>
              <div
                style={morph("meta")}
                className="pointer-events-none [view-transition-class:clip] [&>*:not(p)]:pointer-events-auto"
              >
                <p className="mt-3 text-muted-foreground">{matchLabel(hits)}</p>
                <Button asChild size="lg" className="relative z-10 mt-6">
                  <a
                    href={playlistUrl(station)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <SpotifyIcon className="size-5" />
                    Listen on Spotify
                  </a>
                </Button>
                <div className="relative z-10 mt-10 grid gap-6">
                  <HitList
                    title="On this station"
                    hits={hits.filter(({ similar }) => !similar)}
                    score={score}
                    profiles={profiles}
                  />
                  <HitList
                    title="Matched by sound only"
                    hits={hits.filter(({ similar }) => similar)}
                    score={score}
                    profiles={profiles}
                  />
                </div>
              </div>
            </div>
            <span className="pointer-events-none absolute top-6 right-0 grid size-9 place-items-center text-muted-foreground">
              <ChevronDown
                aria-hidden
                style={morph("chevron")}
                className="size-5 rotate-180"
              />
            </span>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </li>
  );
};

export const Results = ({ rankings, profiles }: ResultsProps) => {
  const [expanded, setExpanded] = useState(false);
  const [open, setOpen] = useState(
    rankings[0]?.hits.length ? rankings[0].station.name : undefined,
  );
  const matched = rankings.filter(({ hits }) => hits.length);
  const top = matched.slice(0, 5);
  const visible = expanded ? rankings : top;
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const retarget = ({ target, clientX, clientY }: MouseEvent) => {
      if (target !== document.documentElement) return;
      [...(list.current?.children ?? [])]
        .find((row) => {
          const { transform, width, height } = getComputedStyle(
            document.documentElement,
            `::view-transition-group(${(row as HTMLElement).style.viewTransitionName})`,
          );
          const { e, f } = new DOMMatrix(transform);
          return (
            clientX >= e &&
            clientX <= e + parseFloat(width) &&
            clientY >= f &&
            clientY <= f + parseFloat(height)
          );
        })
        ?.querySelector<HTMLElement>("[data-slot=collapsible-trigger]")
        ?.click();
    };
    addEventListener("click", retarget);
    return () => removeEventListener("click", retarget);
  }, []);
  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
      {matched.length > 0 && (
        <div className="flex justify-end">
          <ShareButton rankings={rankings} profiles={profiles} />
        </div>
      )}
      {!matched.length && (
        <p className="py-14 text-lg text-muted-foreground">
          None of your top artists play on a GTA VI station yet.
        </p>
      )}
      <ol ref={list} className="mb-3">
        {visible.map((ranking, index) => (
          <Row
            key={ranking.station.name}
            ranking={ranking}
            rank={index + 1}
            profiles={profiles}
            open={open === ranking.station.name}
            onOpenChange={(next) =>
              setOpen(next ? ranking.station.name : undefined)
            }
          />
        ))}
      </ol>
      {top.length < rankings.length && (
        <div style={{ viewTransitionName: "more-stations" }}>
          <ShowMore expanded={expanded} onClick={() => setExpanded(!expanded)}>
            {rankings.length - top.length} more stations
          </ShowMore>
        </div>
      )}
    </div>
  );
};
