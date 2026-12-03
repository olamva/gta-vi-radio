import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Login } from "@/components/login";
import { ProfileAvatar } from "@/components/profile-avatar";
import { Results } from "@/components/results";
import { rankStations, weighHistory, type Ranking } from "@/match.ts";
import {
  SpotifyError,
  completeLogin,
  hasClientId,
  isLoggedIn,
  listeningHistory,
  login,
  logout,
  type Profile,
  type Profiles,
} from "@/spotify.ts";
import { STATIONS } from "@/stations.ts";

type State =
  | { status: "login"; error?: string }
  | { status: "loading" }
  | {
      status: "done";
      rankings: Ranking[];
      profiles: Profiles;
      account: Profile;
    };

const loadRankings = async (): Promise<State> => {
  if (!hasClientId())
    return { status: "login", error: "Spotify login is not set up yet." };
  try {
    await completeLogin();
    if (!isLoggedIn()) return { status: "login" };
    const { history, profiles, account } = await listeningHistory();
    return {
      status: "done",
      rankings: rankStations(weighHistory(history), STATIONS),
      profiles,
      account,
    };
  } catch (error) {
    return {
      status: "login",
      error:
        error instanceof SpotifyError
          ? error.message
          : "Something went wrong. Try again.",
    };
  }
};

const pending = isLoggedIn() || location.search !== "";
const initialLoad = loadRankings();

const Loading = () => (
  <div className="mx-auto grid max-w-6xl gap-3 px-4 pt-6 sm:px-6">
    <Skeleton className="mb-10 h-72 w-full max-w-72" />
    {Array.from({ length: 6 }, (_, index) => (
      <Skeleton key={index} className="h-24 w-full" />
    ))}
  </div>
);

export const App = () => {
  const [state, setState] = useState<State>(
    pending ? { status: "loading" } : { status: "login" },
  );
  const [path, setPath] = useState(location.pathname);

  useEffect(() => {
    initialLoad.then(setState);
    const sync = () => setPath(location.pathname);
    addEventListener("popstate", sync);
    return () => removeEventListener("popstate", sync);
  }, []);

  const navigate = (to: string) => {
    history.pushState(null, "", to);
    setPath(to);
    scrollTo(0, 0);
  };

  const signOut = () => {
    logout();
    setState({ status: "login" });
    navigate("/");
  };

  const results = state.status !== "login" && path === "/results";

  return (
    <>
      {results && (
        <header className="absolute inset-x-0 top-0 z-10">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
            <a
              href="/"
              onClick={(event) => {
                event.preventDefault();
                navigate("/");
              }}
              className="flex items-center gap-3"
            >
              <img
                src="/favicon.svg"
                alt="Grand Theft Auto VI"
                className="h-9"
              />
              <span className="font-display text-xl font-black uppercase">
                Radio Match
              </span>
            </a>
            {state.status === "done" && (
              <div className="flex items-center gap-2">
                <Button asChild variant="ghost" className="px-1 sm:pr-3">
                  <a
                    href={state.account.url}
                    target="_blank"
                    rel="noreferrer"
                    title="Open your Spotify profile"
                  >
                    <ProfileAvatar
                      name={state.account.name}
                      image={state.account.image}
                      className="size-7"
                    />
                    <span className="hidden max-w-40 truncate sm:block">
                      {state.account.name}
                    </span>
                  </a>
                </Button>
                <Button variant="ghost" onClick={signOut}>
                  Log out
                </Button>
              </div>
            )}
          </div>
        </header>
      )}
      <main className={results ? "pt-20" : ""}>
        {!results && (
          <Login
            error={state.status === "login" ? state.error : undefined}
            loggedIn={state.status !== "login"}
            onLogin={
              state.status === "login" ? login : () => navigate("/results")
            }
          />
        )}
        {results && state.status === "loading" && <Loading />}
        {results && state.status === "done" && (
          <Results rankings={state.rankings} profiles={state.profiles} />
        )}
      </main>
    </>
  );
};
