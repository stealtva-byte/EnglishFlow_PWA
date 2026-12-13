import type {AppSnapshot, Settings, VocabularyItem, TrainingAttempt} from "@/lib/types";
import {defaultSettings} from "@/lib/types";

type RecordValue = Record<string, unknown>;
const record = (input: unknown): input is RecordValue => !!input && typeof input === "object" && !Array.isArray(input);
const str = (v: unknown): v is string => typeof v === "string";
const date = (v: unknown): v is string => str(v) && Number.isFinite(Date.parse(v));
const itemIsValid = (v: unknown): v is VocabularyItem => record(v) && str(v.id) && !!v.id && str(v.russian) && !!v.russian.trim() && str(v.english) && !!v.english.trim() && date(v.createdAt) && date(v.updatedAt) && (v.archivedAt === null || date(v.archivedAt));
const attemptIsValid = (v: unknown): v is TrainingAttempt => record(v) && str(v.id) && !!v.id && str(v.vocabularyItemId) && ["ru-en","en-ru"].includes(String(v.direction)) && ["easy","hard"].includes(String(v.difficulty)) && str(v.answer) && typeof v.isCorrect === "boolean" && date(v.createdAt);
const uniq = (entries: {id:string}[]) => new Set(entries.map(e=>e.id)).size === entries.length;
export function encodeBackup(snapshot: AppSnapshot) {
  return JSON.stringify({ app:"FlowWords", version:1, exportedAt:new Date().toISOString(), snapshot },null,2);
}
export function decodeBackup(text: string): AppSnapshot {
  if (text.length > 10_000_000) throw Error("Oversized backup");
  const file: unknown = JSON.parse(text);
  if (!record(file) || file.app !== "FlowWords" || file.version !== 1 || !record(file.snapshot)) throw Error("Unsupported backup");
  const {items, attempts, settings} = file.snapshot;
  if (!Array.isArray(items) || !items.every(itemIsValid) || !uniq(items) || !Array.isArray(attempts) || !attempts.every(attemptIsValid) || !uniq(attempts) || !record(settings)) throw Error("Invalid backup");
  const ids = new Set(items.map(i => i.id));
  if (attempts.some(a => !ids.has(a.vocabularyItemId))) throw Error("Orphan attempt");
  const normalized: Settings = {...defaultSettings};
  if (settings.locale === "ru" || settings.locale === "en") normalized.locale = settings.locale;
  if (settings.theme === "light" || settings.theme === "dark" || settings.theme === "system") normalized.theme = settings.theme;
  if (settings.difficulty === "easy" || settings.difficulty === "hard") normalized.difficulty = settings.difficulty;
  if (str(settings.timezone)) { new Intl.DateTimeFormat("en",{timeZone:settings.timezone}); normalized.timezone=settings.timezone; }
  return {settings:normalized,items,attempts};
}
