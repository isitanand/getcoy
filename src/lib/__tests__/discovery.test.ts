import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import {
  AlreadySwipedError,
  NotFoundError,
  ValidationError,
  getFeed,
  getMatches,
  recordSwipe,
} from "../discovery";
import { SEED_INCOMING_LIKES, SEED_PROFILES } from "../seed";
import { resetStore } from "../store";

describe("Coy Discover backend logic", () => {
  let tempDir: string;
  let storePath: string;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "coy-discover-test-"));
    storePath = path.join(tempDir, "store.json");
    resetStore(storePath);
  });

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it("seeds at least 30 profiles and never leaks incomingLikes in GET /feed", () => {
    const feed = getFeed(storePath);
    assert.ok(SEED_PROFILES.length >= 30, "Expected at least 30 seeded profiles");
    assert.equal(feed.profiles.length, SEED_PROFILES.length);
    assert.equal(feed.remainingCount, SEED_PROFILES.length);

    for (const profile of feed.profiles) {
      assert.equal("hasLikedUser" in profile, false);
      assert.equal("incomingLikes" in profile, false);
      assert.equal("likedUser" in profile, false);
    }
  });

  it("never reveals an incoming like when the user passes", () => {
    const admirerId = SEED_INCOMING_LIKES[0];
    const result = recordSwipe(admirerId, "pass", storePath);

    assert.equal(result.recorded, true);
    assert.equal(result.isMatch, false);
    assert.equal(result.match, null);

    const { matches } = getMatches(storePath);
    assert.equal(matches.length, 0);
  });

  it("does not match when user likes a profile that did not like them back", () => {
    const nonAdmirer = SEED_PROFILES.find(
      (p) => !SEED_INCOMING_LIKES.includes(p.id)
    );
    assert.ok(nonAdmirer);

    const result = recordSwipe(nonAdmirer.id, "like", storePath);
    assert.equal(result.recorded, true);
    assert.equal(result.isMatch, false);
    assert.equal(result.match, null);

    const { matches } = getMatches(storePath);
    assert.equal(matches.length, 0);
  });

  it("creates a mutual match when user likes a profile that already liked them", () => {
    const admirerId = SEED_INCOMING_LIKES[0];
    const result = recordSwipe(admirerId, "like", storePath);

    assert.equal(result.recorded, true);
    assert.equal(result.isMatch, true);
    assert.ok(result.match);
    assert.equal(result.match.profile.id, admirerId);

    const { matches } = getMatches(storePath);
    assert.equal(matches.length, 1);
    assert.equal(matches[0].profile.id, admirerId);
  });

  it("persists swipes across reads and never shows a swiped profile again", () => {
    const first = SEED_PROFILES[0];
    const second = SEED_PROFILES[1];

    recordSwipe(first.id, "pass", storePath);
    recordSwipe(second.id, "like", storePath);

    const feed = getFeed(storePath);
    assert.equal(feed.remainingCount, SEED_PROFILES.length - 2);
    assert.equal(
      feed.profiles.some((p) => p.id === first.id || p.id === second.id),
      false
    );
  });

  it("rejects duplicate swipes, unknown profiles, and invalid actions", () => {
    const target = SEED_PROFILES[0];
    recordSwipe(target.id, "like", storePath);

    assert.throws(
      () => recordSwipe(target.id, "pass", storePath),
      AlreadySwipedError
    );
    assert.throws(
      () => recordSwipe("non-existent-id", "like", storePath),
      NotFoundError
    );
    assert.throws(
      () => recordSwipe(SEED_PROFILES[1].id, "superlike" as "like", storePath),
      ValidationError
    );
  });

  it("restores all profiles and clears matches on resetStore", () => {
    recordSwipe(SEED_INCOMING_LIKES[0], "like", storePath);
    assert.equal(getMatches(storePath).matches.length, 1);

    resetStore(storePath);
    assert.equal(getMatches(storePath).matches.length, 0);
    assert.equal(getFeed(storePath).remainingCount, SEED_PROFILES.length);
  });
});

