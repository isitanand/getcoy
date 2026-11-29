import { SEED_PROFILES } from "./seed";
import { readStore, writeStore } from "./store";
import type {
  FeedResponse,
  MatchRecord,
  MatchesResponse,
  Profile,
  SwipeAction,
  SwipeResponse,
} from "./types";

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
  }
}

export class AlreadySwipedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AlreadySwipedError";
  }
}

const PROFILE_MAP = new Map<string, Profile>(
  SEED_PROFILES.map((profile) => [profile.id, profile])
);

export function getFeed(storePath?: string): FeedResponse {
  const store = readStore(storePath);
  const profiles = SEED_PROFILES.filter((profile) => !(profile.id in store.swipes));

  return {
    profiles,
    remainingCount: profiles.length,
    totalCount: SEED_PROFILES.length,
  };
}

export function recordSwipe(
  profileId: string,
  action: SwipeAction,
  storePath?: string
): SwipeResponse {
  if (!profileId || typeof profileId !== "string") {
    throw new ValidationError("profileId is required.");
  }

  if (action !== "like" && action !== "pass") {
    throw new ValidationError("action must be 'like' or 'pass'.");
  }

  const profile = PROFILE_MAP.get(profileId);
  if (!profile) {
    throw new NotFoundError(`Profile '${profileId}' not found.`);
  }

  const store = readStore(storePath);

  if (profileId in store.swipes) {
    throw new AlreadySwipedError(`Profile '${profileId}' has already been swiped.`);
  }

  const now = new Date().toISOString();
  store.swipes[profileId] = {
    profileId,
    action,
    swipedAt: now,
  };

  const isMatch = action === "like" && store.incomingLikes.includes(profileId);
  let match: MatchRecord | null = null;

  if (isMatch) {
    store.matches[profileId] = now;
    match = { profile, matchedAt: now };
  }

  writeStore(store, storePath);

  return {
    recorded: true,
    isMatch,
    match,
  };
}

export function getMatches(storePath?: string): MatchesResponse {
  const store = readStore(storePath);

  const matches: MatchRecord[] = Object.entries(store.matches)
    .filter(([profileId]) => {
      const swipe = store.swipes[profileId];
      return swipe?.action === "like" && store.incomingLikes.includes(profileId);
    })
    .map(([profileId, matchedAt]) => {
      const profile = PROFILE_MAP.get(profileId);
      return profile ? { profile, matchedAt } : null;
    })
    .filter((entry): entry is MatchRecord => entry !== null)
    .sort((a, b) => b.matchedAt.localeCompare(a.matchedAt));

  return { matches };
}

