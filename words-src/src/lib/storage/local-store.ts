import { defaultSettings, type AppSnapshot, type Settings } from "@/lib/types";

const SNAPSHOT_KEY = "englishflow.personalWords.v1";
const SESSION_KEY = "englishflow.personalWords.localSession.v1";
const SYNC_KEY_PREFIX = "englishflow.personalWords.localSync.";


export function detectLocale(): "ru" | "en" {
  return typeof navigator !== "undefined" && navigator.language.toLowerCase().startsWith("ru") ? "ru" : "en";
}

export function loadLocalSnapshot(): AppSnapshot {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  const fallback: Settings = { ...defaultSettings, locale: detectLocale(), timezone };
  try {
    const snapshot = localStorage.getItem(SNAPSHOT_KEY);
    if (snapshot) return JSON.parse(snapshot) as AppSnapshot;
    return { settings: fallback, items: [], attempts: [] };
  } catch {
    return { settings: fallback, items: [], attempts: [] };
  }
}

export function saveLocalSnapshot(snapshot: AppSnapshot): void {
  localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshot));
}

export function hasLocalSession(): boolean {
  return localStorage.getItem(SESSION_KEY) === "active";
}

export function setLocalSession(active: boolean): void {
  if (active) localStorage.setItem(SESSION_KEY, "active");
  else localStorage.removeItem(SESSION_KEY);
}

export function hasLocalContent(snapshot: AppSnapshot): boolean {
  return snapshot.items.length > 0 || snapshot.attempts.length > 0;
}

const snapshotVersion = (snapshot: AppSnapshot): string => {
  const value = JSON.stringify({
    items: snapshot.items
      .map((item) => ({ id: item.id, updatedAt: item.updatedAt, archivedAt: item.archivedAt }))
      .sort((left, right) => left.id.localeCompare(right.id)),
    attempts: snapshot.attempts.map((attempt) => attempt.id).sort(),
  });
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
};

export function wasLocalSnapshotSynced(userId: string, snapshot: AppSnapshot): boolean {
  return localStorage.getItem(`${SYNC_KEY_PREFIX}${userId}`) === snapshotVersion(snapshot);
}

export function markLocalSnapshotSynced(userId: string, snapshot: AppSnapshot): void {
  localStorage.setItem(`${SYNC_KEY_PREFIX}${userId}`, snapshotVersion(snapshot));
}
