import { NextResponse, connection } from "next/server";
import { getMatches } from "@/lib/discovery";

export async function GET() {
  await connection();
  try {
    const data = getMatches();
    return NextResponse.json(data, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("GET /matches error:", error);
    return NextResponse.json(
      { error: "Failed to load matches." },
      { status: 500 }
    );
  }
}

