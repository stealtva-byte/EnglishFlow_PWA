export type Locale = "ru" | "en";
export type ThemePreference = "system" | "light" | "dark";
export type Difficulty = "easy" | "hard";
export type Direction = "ru-en" | "en-ru";

export interface Settings {
  locale: Locale;
  theme: ThemePreference;
  difficulty: Difficulty;
  timezone: string;
}

export interface VocabularyItem {
  id: string;
  russian: string;
  english: string;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
}

export interface TrainingAttempt {
  id: string;
  vocabularyItemId: string;
  direction: Direction;
  difficulty: Difficulty;
  answer: string;
  isCorrect: boolean;
  createdAt: string;
}

export interface AppSnapshot {
  settings: Settings;
  items: VocabularyItem[];
  attempts: TrainingAttempt[];
}

export const defaultSettings: Settings = {
  locale: "ru",
  theme: "system",
  difficulty: "easy",
  timezone: "UTC",
};
