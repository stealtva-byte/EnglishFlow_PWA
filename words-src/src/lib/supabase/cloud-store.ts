import type { SupabaseClient } from "@supabase/supabase-js";
import { defaultSettings, type AppSnapshot, type Settings, type TrainingAttempt, type VocabularyItem } from "@/lib/types";

type ItemRow = {
  id: string; russian: string; english: string; created_at: string; updated_at: string; archived_at: string | null;
};
type AttemptRow = {
  id: string; vocabulary_item_id: string; direction: TrainingAttempt["direction"]; difficulty: TrainingAttempt["difficulty"];
  answer: string; is_correct: boolean; created_at: string;
};

const toItem = (row: ItemRow): VocabularyItem => ({
  id: row.id, russian: row.russian, english: row.english, createdAt: row.created_at, updatedAt: row.updated_at, archivedAt: row.archived_at,
});
const toAttempt = (row: AttemptRow): TrainingAttempt => ({
  id: row.id, vocabularyItemId: row.vocabulary_item_id, direction: row.direction, difficulty: row.difficulty,
  answer: row.answer, isCorrect: row.is_correct, createdAt: row.created_at,
});

const pairKey = (item: Pick<VocabularyItem, "russian" | "english">) =>
  `${item.russian.trim().toLowerCase()}::${item.english.trim().toLowerCase()}`;

const chunk = <T,>(items: T[], size = 200): T[][] => {
  const result: T[][] = [];
  for (let index = 0; index < items.length; index += size) result.push(items.slice(index, index + size));
  return result;
};

export type LocalImportPlan = {
  items: VocabularyItem[];
  attempts: TrainingAttempt[];
};

export function buildLocalImportPlan(local: AppSnapshot, cloud: AppSnapshot): LocalImportPlan {
  const cloudItemsByPair = new Map(
    cloud.items
      .filter((item) => !item.archivedAt)
      .map((item) => [pairKey(item), item] as const),
  );
  const targetItemIds = new Map<string, string>();
  const items: VocabularyItem[] = [];

  const cloudIds = new Set(cloud.items.map(item => item.id));
  for (const item of local.items) {
    if (cloudIds.has(item.id)) { targetItemIds.set(item.id, item.id); continue; }
    const existing = item.archivedAt ? undefined : cloudItemsByPair.get(pairKey(item));
    targetItemIds.set(item.id, existing?.id ?? item.id);
    if (!existing) {
      items.push(item);
      if (!item.archivedAt) cloudItemsByPair.set(pairKey(item), item);
    }
  }

  const attempts = local.attempts.flatMap((attempt) => {
    const vocabularyItemId = targetItemIds.get(attempt.vocabularyItemId);
    return vocabularyItemId ? [{ ...attempt, vocabularyItemId }] : [];
  });

  return { items, attempts };
}

export async function loadCloudActiveWords(client: SupabaseClient, userId: string): Promise<string[]> {
  const words: string[] = [];
  const size = 200;
  for (let from = 0; ; from += size) {
    const { data, error } = await client.from("vocabulary_items").select("english").eq("user_id", userId)
      .is("archived_at", null).order("id").range(from, from + size - 1);
    if (error) throw error;
    const batch = (data ?? []) as { english: string }[];
    words.push(...batch.map(({ english }) => english));
    if (batch.length < size) return words;
  }
}

export async function loadCloudSnapshot(client: SupabaseClient, userId: string): Promise<AppSnapshot> {
  const allRows = async <T,>(table: string, columns: string) => {
    const rows: T[] = [];
    const size = 200;
    for (let from = 0; ; from += size) {
      const {data, error} = await client.from(table).select(columns).eq("user_id", userId)
        .order("created_at", {ascending:false}).order("id", {ascending:false}).range(from, from + size - 1);
      if (error) throw error;
      const batch = (data ?? []) as unknown as T[];
      rows.push(...batch);
      if (batch.length < size) return rows;
    }
  };
  const [{ data: profile, error: profileError }, items, attempts] = await Promise.all([
    client.from("profiles").select("locale, theme, difficulty, timezone").eq("id", userId).maybeSingle(),
    allRows<ItemRow>("vocabulary_items", "id, russian, english, created_at, updated_at, archived_at"),
    allRows<AttemptRow>("training_attempts", "id, vocabulary_item_id, direction, difficulty, answer, is_correct, created_at"),
  ]);
  if (profileError) throw profileError;
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  return {
    settings: { ...defaultSettings, ...profile, timezone: profile?.timezone || timezone } as Settings,
    items: items.map(toItem),
    attempts: attempts.map(toAttempt),
  };
}

export async function importLocalSnapshot(
  client: SupabaseClient,
  userId: string,
  local: AppSnapshot,
  cloud: AppSnapshot,
): Promise<AppSnapshot> {
  const plan = buildLocalImportPlan(local, cloud);

  for (const batch of chunk(plan.items)) {
    const { error } = await client.from("vocabulary_items").upsert(
      batch.map((item) => ({
        id: item.id,
        user_id: userId,
        russian: item.russian,
        english: item.english,
        created_at: item.createdAt,
        updated_at: item.updatedAt,
        archived_at: item.archivedAt,
      })),
      { onConflict: "id", ignoreDuplicates: true },
    );
    if (error) throw error;
  }

  for (const batch of chunk(plan.attempts)) {
    const { error } = await client.from("training_attempts").upsert(
      batch.map((attempt) => ({
        id: attempt.id,
        user_id: userId,
        vocabulary_item_id: attempt.vocabularyItemId,
        direction: attempt.direction,
        difficulty: attempt.difficulty,
        answer: attempt.answer,
        is_correct: attempt.isCorrect,
        created_at: attempt.createdAt,
      })),
      { onConflict: "id", ignoreDuplicates: true },
    );
    if (error) throw error;
  }

  if (cloud.items.length === 0 && cloud.attempts.length === 0) {
    await saveCloudSettings(client, userId, local.settings);
  }

  return loadCloudSnapshot(client, userId);
}

export async function saveCloudSettings(client: SupabaseClient, userId: string, settings: Settings): Promise<void> {
  const { error } = await client.from("profiles").upsert({ id: userId, ...settings, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export async function createCloudItem(client: SupabaseClient, userId: string, russian: string, english: string): Promise<VocabularyItem> {
  const { data, error } = await client.from("vocabulary_items").insert({ user_id: userId, russian, english }).select().single();
  if (error) throw error;
  return toItem(data as ItemRow);
}

export async function updateCloudItem(client: SupabaseClient, id: string, russian: string, english: string): Promise<VocabularyItem> {
  const { data, error } = await client.from("vocabulary_items").update({ russian, english, updated_at: new Date().toISOString() }).eq("id", id).select().single();
  if (error) throw error;
  return toItem(data as ItemRow);
}

export async function archiveCloudItem(client: SupabaseClient, id: string): Promise<void> {
  const { error } = await client.from("vocabulary_items").update({ archived_at: new Date().toISOString() }).eq("id", id);
  if (error) throw error;
}

export async function createCloudAttempt(client: SupabaseClient, userId: string, attempt: TrainingAttempt): Promise<void> {
  const { error } = await client.from("training_attempts").insert({
    id: attempt.id, user_id: userId, vocabulary_item_id: attempt.vocabularyItemId, direction: attempt.direction,
    difficulty: attempt.difficulty, answer: attempt.answer, is_correct: attempt.isCorrect, created_at: attempt.createdAt,
  });
  if (error) throw error;
}
