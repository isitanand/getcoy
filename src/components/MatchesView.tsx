"use client";

import type { MatchRecord } from "@/lib/types";
import { ProfilePhoto } from "./ProfilePhoto";

interface MatchesViewProps {
  matches: MatchRecord[];
  isLoading: boolean;
  onBackToSwipe: () => void;
}

export function MatchesView({
  matches,
  isLoading,
  onBackToSwipe,
}: MatchesViewProps) {
  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center py-16">
        <p className="text-sm font-semibold text-[#15121D]/70">
          Loading your matches...
        </p>
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-12">
        <div className="w-16 h-16 rounded-2xl bg-[#FFE5EF] coy-border coy-shadow flex items-center justify-center text-2xl mb-4">
          👀
        </div>
        <h2 className="text-xl font-extrabold text-[#15121D]">
          No mutual matches yet
        </h2>
        <p className="mt-1.5 text-sm text-[#15121D]/75 max-w-xs">
          Coy never reveals who liked you unless it&apos;s mutual. Keep swiping
          in Discover to find a match!
        </p>
        <button
          type="button"
          onClick={onBackToSwipe}
          className="mt-5 px-6 py-2.5 rounded-full bg-[#FF3D81] text-white font-bold text-sm coy-border coy-shadow active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-transform cursor-pointer"
        >
          Start swiping
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-3">
      <div className="flex items-center justify-between pt-1 pb-1">
        <p className="text-xs font-bold uppercase tracking-wider text-[#15121D]/60">
          {matches.length} Mutual {matches.length === 1 ? "Match" : "Matches"}
        </p>
        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#EDE6FF] border border-[#15121D]">
          100% Mutual Only
        </span>
      </div>

      {matches.map(({ profile, matchedAt }) => (
        <article
          key={profile.id}
          className="flex items-center gap-3.5 p-3 rounded-2xl bg-white coy-border coy-shadow"
        >
          <div className="w-16 h-16 rounded-2xl overflow-hidden coy-border shrink-0">
            <ProfilePhoto
              src={profile.photo}
              name={profile.name}
              className="w-full h-full"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-base text-[#15121D] truncate">
                {profile.name}, {profile.age}
              </h3>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#FFE5EF] text-[#15121D] border border-[#15121D] shrink-0">
                Matched
              </span>
            </div>
            <p className="text-xs font-medium text-[#15121D]/70 truncate">
              {profile.cityOrCollege}
            </p>
            <p className="mt-1 text-xs text-[#15121D]/85 line-clamp-1">
              {profile.bio}
            </p>
            <p className="mt-1 text-[10px] font-medium text-[#15121D]/50">
              Matched{" "}
              {new Date(matchedAt).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
              })}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}

