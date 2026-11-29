"use client";

import { useRef, useState } from "react";
import type { Profile, SwipeAction } from "@/lib/types";
import { ProfilePhoto } from "./ProfilePhoto";

interface SwipeCardProps {
  profile: Profile;
  isTop: boolean;
  exitingDirection: SwipeAction | null;
  onSwipe: (action: SwipeAction) => void;
}

const SWIPE_THRESHOLD_PX = 95;

export function SwipeCard({
  profile,
  isTop,
  exitingDirection,
  onSwipe,
}: SwipeCardProps) {
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const startPoint = useRef<{ x: number; y: number } | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isTop || exitingDirection) return;
    startPoint.current = { x: e.clientX, y: e.clientY };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !startPoint.current || !isTop || exitingDirection) return;
    setDragOffset({
      x: e.clientX - startPoint.current.x,
      y: (e.clientY - startPoint.current.y) * 0.25,
    });
  };

  const finishDrag = () => {
    if (!isDragging) return;
    setIsDragging(false);
    startPoint.current = null;

    if (dragOffset.x >= SWIPE_THRESHOLD_PX) {
      onSwipe("like");
    } else if (dragOffset.x <= -SWIPE_THRESHOLD_PX) {
      onSwipe("pass");
    } else {
      setDragOffset({ x: 0, y: 0 });
    }
  };

  let translateX = dragOffset.x;
  let translateY = dragOffset.y;
  let rotation = dragOffset.x * 0.055;
  let opacity = 1;

  if (exitingDirection === "like") {
    translateX = 460;
    translateY = -20;
    rotation = 18;
    opacity = 0;
  } else if (exitingDirection === "pass") {
    translateX = -460;
    translateY = -20;
    rotation = -18;
    opacity = 0;
  }

  const likeIntensity =
    exitingDirection === "like"
      ? 1
      : Math.min(Math.max((dragOffset.x - 18) / 85, 0), 1);
  const passIntensity =
    exitingDirection === "pass"
      ? 1
      : Math.min(Math.max((-dragOffset.x - 18) / 85, 0), 1);

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      style={{
        transform: isTop
          ? `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotation}deg)`
          : "scale(0.96) translateY(10px)",
        opacity: isTop ? opacity : 0.92,
        transition: isDragging
          ? "none"
          : "transform 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease",
      }}
      className={`absolute inset-0 rounded-3xl bg-white coy-border coy-shadow-lg overflow-hidden flex flex-col ${
        isTop ? "z-20 cursor-grab active:cursor-grabbing touch-none" : "z-10 pointer-events-none"
      }`}
    >
      <div className="relative flex-1 min-h-0 bg-[#EDE6FF] overflow-hidden">
        <ProfilePhoto
          src={profile.photo}
          name={profile.name}
          className="w-full h-full"
        />

        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#15121D]/75 via-[#15121D]/25 to-transparent pointer-events-none" />

        {likeIntensity > 0 && (
          <div
            style={{ opacity: likeIntensity }}
            className="absolute top-5 left-5 -rotate-12 px-4 py-1.5 rounded-xl bg-[#FF3D81] text-white font-extrabold text-xl tracking-wider coy-border coy-shadow pointer-events-none"
          >
            LIKE ♥
          </div>
        )}

        {passIntensity > 0 && (
          <div
            style={{ opacity: passIntensity }}
            className="absolute top-5 right-5 rotate-12 px-4 py-1.5 rounded-xl bg-[#FFE44D] text-[#15121D] font-extrabold text-xl tracking-wider coy-border coy-shadow pointer-events-none"
          >
            PASS ✕
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          <div className="flex items-baseline gap-2">
            <h2 className="text-2xl font-extrabold tracking-tight leading-none">
              {profile.name}
            </h2>
            <span className="text-xl font-semibold opacity-95">{profile.age}</span>
          </div>
          <p className="mt-1 text-xs font-medium text-white/90 flex items-center gap-1">
            <span aria-hidden="true">📍</span>
            <span>{profile.cityOrCollege}</span>
          </p>
        </div>
      </div>

      <div className="p-4 bg-white border-t-2 border-[#15121D] space-y-2.5">
        <p className="text-sm text-[#15121D] leading-snug line-clamp-2">
          {profile.bio}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {profile.interests.map((interest) => (
            <span
              key={interest}
              className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#EDE6FF] text-[#15121D] border border-[#15121D]"
            >
              {interest}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

