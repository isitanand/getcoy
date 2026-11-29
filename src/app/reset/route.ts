import { NextResponse } from "next/server";
import { resetStore } from "@/lib/store";

export async function POST() {
  try {
    resetStore();
    return NextResponse.json({ reset: true }, { status: 200 });
  } catch (error) {
    console.error("POST /reset error:", error);
    return NextResponse.json(
      { error: "Failed to reset demo data." },
      { status: 500 }
    );
  }
}

