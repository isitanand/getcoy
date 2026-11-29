"use client";

import { useState } from "react";

interface ProfilePhotoProps {
  src: string;
  name: string;
  className?: string;
}

const FALLBACK_BG = [
  "bg-[#EDE6FF]",
  "bg-[#FFE5EF]",
  "bg-[#FFF2B2]",
  "bg-[#E0F7EE]",
];

export function ProfilePhoto({ src, name, className = "" }: ProfilePhotoProps) {
  const [failed, setFailed] = useState(false);
  const bgClass =
    FALLBACK_BG[name.charCodeAt(0) % FALLBACK_BG.length] ?? "bg-[#EDE6FF]";

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center ${bgClass} text-[#15121D] select-none ${className}`}
      >
        <span className="text-5xl font-extrabold tracking-tight">
          {name.slice(0, 2).toUpperCase()}
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={name}
      draggable={false}
      onError={() => setFailed(true)}
      className={`object-cover select-none ${className}`}
    />
  );
}

