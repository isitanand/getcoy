"use client";

import type { MatchRecord } from "@/lib/types";
import { ProfilePhoto } from "./ProfilePhoto";

interface MatchModalProps {
  match: MatchRecord;
  onKeepSwiping: () => void;
  onViewMatches: () => void;
}

export function MatchModal({
  match,
  onKeepSwiping,
  onViewMatches,
}: MatchModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#15121D]/70 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-sm rounded-3xl bg-white coy-border coy-shadow-lg overflow-hidden animate-[fadeIn_180ms_ease-out]">
        <div className="bg-[#EDE6FF] px-6 pt-6 pb-5 border-b-2 border-[#15121D] text-center">
          <span className="inline-block px-3 py-1 rounded-full bg-[#FFE44D] text-[#15121D] text-xs font-extrabold uppercase tracking-wider coy-border mb-3">
            Mutual Crush ✨
          </span>
          <h2
            id="match-modal-title"
            className="text-3xl font-extrabold tracking-tight text-[#15121D]"
          >
            It&apos;s a match!
          </h2>
          <p className="mt-1 text-sm text-[#15121D]/80">
            You and <span className="font-bold">{match.profile.name}</span> both
            liked each other.
          </p>
        </div>

        <div className="p-6 flex flex-col items-center text-center">
          <div className="w-28 h-28 rounded-full overflow-hidden coy-border coy-shadow mb-3">
            <ProfilePhoto
              src={match.profile.photo}
              name={match.profile.name}
              className="w-full h-full"
            />
          </div>
          <p className="font-bold text-lg text-[#15121D]">
            {match.profile.name}, {match.profile.age}
          </p>
          <p className="text-xs font-medium text-[#15121D]/70">
            {match.profile.cityOrCollege}
          </p>

          <div className="mt-5 w-full space-y-2.5">
            <button
              type="button"
              onClick={onViewMatches}
              className="w-full py-3 rounded-full bg-[#FF3D81] text-white font-bold text-sm coy-border coy-shadow active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-transform cursor-pointer"
            >
              View Matches
            </button>
            <button
              type="button"
              onClick={onKeepSwiping}
              className="w-full py-2.5 rounded-full bg-white text-[#15121D] font-bold text-sm coy-border hover:bg-[#F8F7FA] cursor-pointer"
            >
              Keep swiping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

