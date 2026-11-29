import { NextResponse, connection } from "next/server";
import { getFeed } from "@/lib/discovery";

export async function GET() {
  await connection();
  try {
    const feed = getFeed();
    return NextResponse.json(feed, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("GET /feed error:", error);
    return NextResponse.json(
      { error: "Failed to load discovery feed." },
      { status: 500 }
    );
  }
}

