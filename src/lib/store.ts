import fs from "node:fs";
import path from "node:path";
import { SEED_INCOMING_LIKES } from "./seed";
import type { StoreData } from "./types";

function getDefaultStorePath(): string {
  return process.env.COY_STORE_PATH || path.join(process.cwd(), "data", "store.json");
}

export function createInitialStore(): StoreData {
  return {
    swipes: {},
    incomingLikes: [...SEED_INCOMING_LIKES],
    matches: {},
  };
}

export function readStore(storePath = getDefaultStorePath()): StoreData {
  if (!fs.existsSync(/*turbopackIgnore: true*/ storePath)) {
    const initial = createInitialStore();
    writeStore(initial, storePath);
    return initial;
  }

  const raw = fs.readFileSync(/*turbopackIgnore: true*/ storePath, "utf8");
  const parsed = JSON.parse(raw) as Partial<StoreData>;

  return {
    swipes: parsed.swipes ?? {},
    incomingLikes: Array.isArray(parsed.incomingLikes)
      ? parsed.incomingLikes
      : [...SEED_INCOMING_LIKES],
    matches: parsed.matches ?? {},
  };
}

export function writeStore(data: StoreData, storePath = getDefaultStorePath()): void {
  const dir = path.dirname(storePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const tempPath = `${storePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tempPath, storePath);
}

export function resetStore(storePath = getDefaultStorePath()): StoreData {
  const initial = createInitialStore();
  writeStore(initial, storePath);
  return initial;
}

