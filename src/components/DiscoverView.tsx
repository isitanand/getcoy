"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  FeedResponse,
  MatchRecord,
  MatchesResponse,
  Profile,
  SwipeAction,
  SwipeResponse,
} from "@/lib/types";
import { MatchModal } from "./MatchModal";
import { MatchesView } from "./MatchesView";
import { SwipeCard } from "./SwipeCard";

type DiscoverSubTab = "swipe" | "matches";

export function DiscoverView() {
  const [subTab, setSubTab] = useState<DiscoverSubTab>("swipe");
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const [isLoadingFeed, setIsLoadingFeed] = useState(true);
  const [isLoadingMatches, setIsLoadingMatches] = useState(true);
  const [exitingDirection, setExitingDirection] = useState<SwipeAction | null>(
    null
  );
  const [activeMatch, setActiveMatch] = useState<MatchRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  const fetchAll = useCallback(async () => {
    const [feedRes, matchesRes] = await Promise.all([
      fetch("/feed", { cache: "no-store" }),
      fetch("/matches", { cache: "no-store" }),
    ]);

    if (!feedRes.ok || !matchesRes.ok) {
      throw new Error("Failed to load discovery data.");
    }

    const feedData = (await feedRes.json()) as FeedResponse;
    const matchesData = (await matchesRes.json()) as MatchesResponse;

    return { feedData, matchesData };
  }, []);

  const loadData = useCallback(async () => {
    setIsLoadingFeed(true);
    setIsLoadingMatches(true);
    setErrorMessage(null);

    try {
      const { feedData, matchesData } = await fetchAll();
      setProfiles(feedData.profiles);
      setMatches(matchesData.matches);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setIsLoadingFeed(false);
      setIsLoadingMatches(false);
    }
  }, [fetchAll]);

  useEffect(() => {
    let cancelled = false;

    fetchAll()
      .then(({ feedData, matchesData }) => {
        if (cancelled) return;
        setProfiles(feedData.profiles);
        setMatches(matchesData.matches);
      })
      .catch((err) => {
        if (cancelled) return;
        setErrorMessage(
          err instanceof Error ? err.message : "Something went wrong."
        );
      })
      .finally(() => {
        if (cancelled) return;
        setIsLoadingFeed(false);
        setIsLoadingMatches(false);
      });

    return () => {
      cancelled = true;
    };
  }, [fetchAll]);

  const handleSwipe = useCallback(
    async (action: SwipeAction) => {
      if (exitingDirection || profiles.length === 0) return;

      const currentProfile = profiles[0];
      setExitingDirection(action);
      setErrorMessage(null);

      await new Promise((resolve) => setTimeout(resolve, 240));

      setProfiles((prev) => prev.filter((p) => p.id !== currentProfile.id));
      setExitingDirection(null);

      try {
        const res = await fetch("/swipe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            profileId: currentProfile.id,
            action,
          }),
        });

        if (!res.ok) {
          const errBody = (await res.json().catch(() => ({}))) as {
            error?: string;
          };
          throw new Error(errBody.error || "Failed to record swipe.");
        }

        const result = (await res.json()) as SwipeResponse;
        if (result.isMatch && result.match) {
          setMatches((prev) => [result.match!, ...prev]);
          setActiveMatch(result.match);
        }
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : "Could not save swipe."
        );
        void loadData();
      }
    },
    [exitingDirection, profiles, loadData]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (subTab !== "swipe" || activeMatch || profiles.length === 0) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        void handleSwipe("pass");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        void handleSwipe("like");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [subTab, activeMatch, profiles.length, handleSwipe]);

  const handleResetDemo = async () => {
    setIsResetting(true);
    try {
      await fetch("/reset", { method: "POST" });
      await loadData();
      setSubTab("swipe");
    } finally {
      setIsResetting(false);
    }
  };

  const topProfile = profiles[0];
  const nextProfile = profiles[1];

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="px-4 pb-3 flex items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-full bg-[#F2F0F5] border-2 border-[#15121D]">
          <button
            type="button"
            onClick={() => setSubTab("swipe")}
            className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition-colors cursor-pointer ${
              subTab === "swipe"
                ? "bg-[#FF3D81] text-white border border-[#15121D]"
                : "text-[#15121D]/75 hover:text-[#15121D]"
            }`}
          >
            Discover
          </button>
          <button
            type="button"
            onClick={() => setSubTab("matches")}
            className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition-colors flex items-center gap-1.5 cursor-pointer ${
              subTab === "matches"
                ? "bg-[#FF3D81] text-white border border-[#15121D]"
                : "text-[#15121D]/75 hover:text-[#15121D]"
            }`}
          >
            <span>Matches</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold border border-[#15121D] ${
                subTab === "matches"
                  ? "bg-[#FFE44D] text-[#15121D]"
                  : "bg-white text-[#15121D]"
              }`}
            >
              {matches.length}
            </span>
          </button>
        </div>

        {subTab === "swipe" && !isLoadingFeed && profiles.length > 0 && (
          <span className="text-xs font-bold text-[#15121D]/65">
            {profiles.length} left
          </span>
        )}
      </div>

      {errorMessage && (
        <div className="mx-4 mb-3 px-3.5 py-2 rounded-xl bg-[#FFE5EF] border-2 border-[#15121D] text-xs font-bold text-[#15121D]">
          {errorMessage}
        </div>
      )}

      {subTab === "matches" ? (
        <MatchesView
          matches={matches}
          isLoading={isLoadingMatches}
          onBackToSwipe={() => setSubTab("swipe")}
        />
      ) : isLoadingFeed ? (
        <div className="flex-1 flex flex-col items-center justify-center px-6">
          <div className="w-full max-w-[360px] h-[460px] rounded-3xl bg-[#EDE6FF] coy-border coy-shadow animate-pulse flex items-center justify-center">
            <span className="text-sm font-bold text-[#15121D]/70">
              Finding people nearby...
            </span>
          </div>
        </div>
      ) : !topProfile ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-10">
          <div className="w-20 h-20 rounded-3xl bg-[#EDE6FF] coy-border coy-shadow flex items-center justify-center text-3xl mb-4">
            🎉
          </div>
          <h2 className="text-2xl font-extrabold text-[#15121D]">
            You&apos;re all caught up!
          </h2>
          <p className="mt-2 text-sm text-[#15121D]/75 max-w-xs">
            There are no more profiles to discover right now. Check your mutual
            matches or reset the demo deck to try again.
          </p>
          <div className="mt-6 flex flex-col w-full max-w-xs gap-2.5">
            <button
              type="button"
              onClick={() => setSubTab("matches")}
              className="w-full py-3 rounded-full bg-[#FF3D81] text-white font-bold text-sm coy-border coy-shadow active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-transform cursor-pointer"
            >
              View Matches ({matches.length})
            </button>
            <button
              type="button"
              disabled={isResetting}
              onClick={handleResetDemo}
              className="w-full py-2.5 rounded-full bg-white text-[#15121D] font-bold text-sm coy-border hover:bg-[#F8F7FA] disabled:opacity-60 cursor-pointer"
            >
              {isResetting ? "Resetting..." : "Reset demo profiles"}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-between px-4 pb-5 min-h-0">
          <div className="relative w-full max-w-[375px] flex-1 min-h-[390px] max-h-[500px]">
            {nextProfile && (
              <SwipeCard
                key={nextProfile.id}
                profile={nextProfile}
                isTop={false}
                exitingDirection={null}
                onSwipe={() => {}}
              />
            )}
            <SwipeCard
              key={topProfile.id}
              profile={topProfile}
              isTop={true}
              exitingDirection={exitingDirection}
              onSwipe={(action) => void handleSwipe(action)}
            />
          </div>

          <div className="mt-4 flex items-center justify-center gap-6">
            <button
              type="button"
              aria-label="Pass"
              disabled={Boolean(exitingDirection)}
              onClick={() => void handleSwipe("pass")}
              className="w-16 h-16 rounded-full bg-white text-[#15121D] coy-border coy-shadow-lg flex items-center justify-center text-2xl font-extrabold hover:bg-[#FFE44D] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all disabled:opacity-50 cursor-pointer"
            >
              ✕
            </button>
            <button
              type="button"
              aria-label="Like"
              disabled={Boolean(exitingDirection)}
              onClick={() => void handleSwipe("like")}
              className="w-16 h-16 rounded-full bg-[#FF3D81] text-white coy-border coy-shadow-lg flex items-center justify-center text-2xl font-extrabold hover:brightness-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all disabled:opacity-50 cursor-pointer"
            >
              ♥
            </button>
          </div>

          <p className="mt-2.5 text-[11px] font-medium text-[#15121D]/55 text-center">
            Swipe or use <span className="font-bold">←</span> /{" "}
            <span className="font-bold">→</span> keys · Likes stay secret unless
            mutual
          </p>
        </div>
      )}

      {activeMatch && (
        <MatchModal
          match={activeMatch}
          onKeepSwiping={() => setActiveMatch(null)}
          onViewMatches={() => {
            setActiveMatch(null);
            setSubTab("matches");
          }}
        />
      )}
    </div>
  );
}

