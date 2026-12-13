import type { Direction, TrainingAttempt, VocabularyItem } from "@/lib/types";

export function normalizeAnswer(value: string): string {
  return value
    .normalize("NFKC")
    .trim()
    .toLocaleLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[.!?,;:]+$/g, "");
}

export function isAnswerCorrect(answer: string, expected: string): boolean {
  return normalizeAnswer(answer) === normalizeAnswer(expected);
}

export function sourceFor(item: VocabularyItem, direction: Direction): string {
  return direction === "ru-en" ? item.russian : item.english;
}

export function targetFor(item: VocabularyItem, direction: Direction): string {
  return direction === "ru-en" ? item.english : item.russian;
}

export function uniqueTargetCount(items: VocabularyItem[], direction: Direction): number {
  return new Set(items.filter((item) => !item.archivedAt).map((item) => normalizeAnswer(targetFor(item, direction)))).size;
}

export function generateOptions(
  current: VocabularyItem,
  items: VocabularyItem[],
  direction: Direction,
  random: () => number = Math.random,
): string[] {
  const correct = targetFor(current, direction);
  const unique = Array.from(
    new Map(
      items
        .filter((item) => !item.archivedAt)
        .map((item) => [normalizeAnswer(targetFor(item, direction)), targetFor(item, direction)]),
    ).values(),
  ).filter((value) => normalizeAnswer(value) !== normalizeAnswer(correct));

  for (let index = unique.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [unique[index], unique[swapIndex]] = [unique[swapIndex], unique[index]];
  }

  const options = [correct, ...unique.slice(0, 3)];
  for (let index = options.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [options[index], options[swapIndex]] = [options[swapIndex], options[index]];
  }
  return options;
}

export function cardWeight(item: VocabularyItem, attempts: TrainingAttempt[], direction?: Direction, now = new Date()): number {
  const itemAttempts = attempts
    .filter((attempt) => attempt.vocabularyItemId === item.id && (!direction || attempt.direction === direction))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (itemAttempts.length === 0) return 4;
  if (!itemAttempts[0].isCorrect) return 6;
  const days = Math.max(0, Math.floor((now.getTime() - new Date(itemAttempts[0].createdAt).getTime()) / 86_400_000));
  return 1 + Math.min(3, Math.floor(days / 3));
}

export function pickWeightedItem(
  items: VocabularyItem[],
  attempts: TrainingAttempt[],
  lastItemId?: string,
  direction?: Direction,
  random: () => number = Math.random,
): VocabularyItem | null {
  const active = items.filter((item) => !item.archivedAt);
  const pool = active.length > 1 ? active.filter((item) => item.id !== lastItemId) : active;
  if (pool.length === 0) return null;
  const weighted = pool.map((item) => ({ item, weight: cardWeight(item, attempts, direction) }));
  const total = weighted.reduce((sum, entry) => sum + entry.weight, 0);
  let cursor = random() * total;
  for (const entry of weighted) {
    cursor -= entry.weight;
    if (cursor <= 0) return entry.item;
  }
  return weighted.at(-1)?.item ?? null;
}

export function getDailyStats(attempts: TrainingAttempt[], timezone: string, now = new Date()) {
  const formatter = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" });
  const today = formatter.format(now);
  const daily = attempts.filter((attempt) => formatter.format(new Date(attempt.createdAt)) === today);
  const correct = daily.filter((attempt) => attempt.isCorrect).length;
  return {
    reviewed: new Set(daily.map((attempt) => attempt.vocabularyItemId)).size,
    correct,
    attempts: daily.length,
    accuracy: daily.length === 0 ? 0 : Math.round((correct / daily.length) * 100),
  };
}
