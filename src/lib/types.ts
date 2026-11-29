export interface Profile {
  id: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  cityOrCollege: string;
  interests: string[];
}

export type SwipeAction = "like" | "pass";

export interface SwipeRecord {
  profileId: string;
  action: SwipeAction;
  swipedAt: string;
}

export interface MatchRecord {
  profile: Profile;
  matchedAt: string;
}

export interface StoreData {
  swipes: Record<string, SwipeRecord>;
  incomingLikes: string[];
  matches: Record<string, string>;
}

export interface FeedResponse {
  profiles: Profile[];
  remainingCount: number;
  totalCount: number;
}

export interface SwipeResponse {
  recorded: boolean;
  isMatch: boolean;
  match: MatchRecord | null;
}

export interface MatchesResponse {
  matches: MatchRecord[];
}

