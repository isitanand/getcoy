"use client";

import { useState } from "react";
import { DiscoverView } from "@/components/DiscoverView";

type MainTab = "home" | "discover";

export default function AppPage() {
  const [activeTab, setActiveTab] = useState<MainTab>("discover");

  return (
    <div className="min-h-dvh flex justify-center bg-[#F8F7FA]">
      <div className="w-full max-w-[430px] min-h-dvh bg-white flex flex-col border-x border-[#15121D]/10 relative">
        <header className="px-5 pt-4 pb-3 flex items-center justify-center shrink-0">
          <span className="text-[28px] font-extrabold tracking-tight leading-none text-[#15121D] select-none">
            coy<span className="text-[#FF3D81]">.</span>
          </span>
        </header>

        <main className="flex-1 flex flex-col min-h-0 pb-20">
          {activeTab === "home" ? (
            <div
              aria-label="Home placeholder"
              className="flex-1"
            />
          ) : (
            <DiscoverView />
          )}
        </main>

        <nav
          aria-label="Main"
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white border-t-2 border-[#15121D] px-6 py-2.5 flex items-center justify-around z-30"
        >
          <button
            type="button"
            onClick={() => setActiveTab("home")}
            className="flex flex-col items-center gap-1 cursor-pointer group"
          >
            <span
              className={`px-5 py-1.5 rounded-full transition-all flex items-center justify-center ${
                activeTab === "home"
                  ? "bg-[#FF3D81] text-white coy-border coy-shadow"
                  : "text-[#15121D]/70 group-hover:text-[#15121D]"
              }`}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 10.5 12 3l9 7.5" />
                <path d="M5 9.5V20h14V9.5" />
              </svg>
            </span>
            <span
              className={`text-[11px] font-bold ${
                activeTab === "home" ? "text-[#15121D]" : "text-[#15121D]/60"
              }`}
            >
              Home
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("discover")}
            className="flex flex-col items-center gap-1 cursor-pointer group"
          >
            <span
              className={`px-5 py-1.5 rounded-full transition-all flex items-center justify-center ${
                activeTab === "discover"
                  ? "bg-[#FF3D81] text-white coy-border coy-shadow"
                  : "text-[#15121D]/70 group-hover:text-[#15121D]"
              }`}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 21s-7-4.35-7-10a4 4 0 0 1 7-2.65A4 4 0 0 1 19 11c0 5.65-7 10-7 10z" />
              </svg>
            </span>
            <span
              className={`text-[11px] font-bold ${
                activeTab === "discover"
                  ? "text-[#15121D]"
                  : "text-[#15121D]/60"
              }`}
            >
              Discover
            </span>
          </button>
        </nav>
      </div>
    </div>
  );
}
