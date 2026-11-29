import { NextRequest, NextResponse } from "next/server";
import {
  AlreadySwipedError,
  NotFoundError,
  ValidationError,
  recordSwipe,
} from "@/lib/discovery";
import type { SwipeAction } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => null)) as {
      profileId?: unknown;
      action?: unknown;
    } | null;

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Request body must be valid JSON." },
        { status: 400 }
      );
    }

    const result = recordSwipe(
      body.profileId as string,
      body.action as SwipeAction
    );

    return NextResponse.json(result, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error instanceof NotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    if (error instanceof AlreadySwipedError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }

    console.error("POST /swipe error:", error);
    return NextResponse.json(
      { error: "Failed to record swipe." },
      { status: 500 }
    );
  }
}

