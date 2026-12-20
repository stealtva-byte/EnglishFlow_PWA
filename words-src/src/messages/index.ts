import type { Locale } from "@/lib/types";

const ru = {
  brand: "EnglishFlow", tagline: "Ваш личный словарь",
  welcomeTitle: "Запоминайте то, что важно вам",
  welcomeBody: "Добавляйте свои слова и фразы. EnglishFlow поможет возвращаться к сложным переводам чаще.",
  continueLocal: "Продолжить локально", continueGoogle: "Войти через Google",
  emailLabel: "Email", emailPlaceholder: "you@example.com", sendLink: "Получить код",
  emailSent: "Код отправлен", emailLinkHint: "Введите одноразовый код из письма. Он действует только для одного входа.",
  otpLabel: "Код из письма", otpPlaceholder: "000000", verifyCode: "Войти", changeEmail: "Изменить email",
  cloudHint: "Подключите Supabase, чтобы включить синхронизацию между устройствами.",
  localImportReady: "После входа добавим в облако локальные карточки: {count}.",
  syncNow: "Включить синхронизацию", syncDescription: "Войдите по email, чтобы словарь был доступен на телефоне и компьютере.",
  cloudMode: "Синхронизация включена", synced: "Словарь хранится в облаке и обновляется между устройствами.",
  syncing: "Синхронизируем словарь...", authError: "Не удалось войти. Проверьте соединение и повторите попытку.",
  authRateLimit: "Слишком много запросов. Подождите минуту и запросите новый код.",
  authInvalidCode: "Код неверный или уже истёк. Запросите новый код.",
  syncError: "Вы вошли, но не удалось загрузить облачный словарь. Повторите попытку.",
  backup: "Копия личного словаря", backupExport: "Скачать копию", backupImport: "Восстановить в пустой локальный словарь", backupFailed: "Не удалось восстановить: проверьте файл и убедитесь, что словарь пуст.", backupEmptyOnly: "Восстановление возможно только в пустой словарь.", stats: "Статистика", allTime: "За всё время", today: "Сегодня", repeated: "Повторено", correct: "Правильно", accuracy: "Точность", attempts: "Ответов",
  add: "Добавить", addWord: "Новое слово или фраза", editWord: "Изменить карточку",
  russian: "Русский", english: "English", russianPlaceholder: "например, зависит", englishPlaceholder: "for example, depends",
  save: "Сохранить", saved: "Сохранено", cancel: "Отмена", addAnother: "Добавить ещё", startTraining: "Начать тренировку",
  chooseDirection: "Выберите направление", ruEn: "РУС → АНГЛ", enRu: "АНГЛ → РУС",
  translateToEnglish: "Выберите перевод на английский", translateToRussian: "Выберите перевод на русский",
  typeEnglish: "Введите перевод на английском", typeRussian: "Введите перевод на русском",
  check: "Проверить", next: "Дальше", finish: "Завершить", correctAnswer: "Верно", incorrectAnswer: "Неверно", wrongAnswer: "Правильный ответ:",
  sessionComplete: "Тренировка завершена", sessionEmpty: "Вы ещё не ответили ни на один вопрос.", trainAgain: "Ещё раз", backHome: "На главную",
  easy: "Легко", hard: "Сложно", easyDescription: "Четыре варианта ответа", hardDescription: "Печатный или голосовой ответ",
  notEnoughTitle: "Нужно больше вариантов", notEnoughBody: "Для лёгкой тренировки добавьте ещё карточек:",
  addToDictionary: "Добавить слово", myWords: "Мои слова", words: "Словарь", search: "Поиск", searchPlaceholder: "Слово или перевод",
  emptyTitle: "Ваш словарь пока пуст", emptyBody: "Добавьте первую пару, чтобы начать собирать личную коллекцию.", noResults: "Ничего не найдено",
  edit: "Изменить", archive: "Архивировать", duplicate: "Такая пара уже есть в словаре.", required: "Заполните оба поля.",
  settings: "Настройки", appearance: "Оформление", theme: "Тема", system: "Как в системе", light: "Светлая", dark: "Тёмная",
  language: "Язык приложения", training: "Тренировка", difficulty: "Сложность по умолчанию",
  account: "Аккаунт", localMode: "Локальный режим", signOut: "Выйти", home: "Главная", close: "Закрыть",
  listen: "Ответить голосом", listening: "Слушаю...", speechUnavailable: "Голосовой ввод недоступен в этом браузере.",
  storageError: "Не удалось сохранить изменения. Попробуйте ещё раз.", loading: "Загрузка...", retry: "Повторить",
} as const;

export type MessageKey = keyof typeof ru;

const en: Record<MessageKey, string> = {
  brand: "EnglishFlow", tagline: "Your personal vocabulary",
  welcomeTitle: "Remember what matters to you", welcomeBody: "Add your own words and phrases. EnglishFlow brings difficult translations back more often.",
  continueLocal: "Continue locally", continueGoogle: "Continue with Google", emailLabel: "Email", emailPlaceholder: "you@example.com",
  sendLink: "Send code", emailSent: "Code sent", emailLinkHint: "Enter the one-time code from the email. It can only be used once.",
  otpLabel: "Email code", otpPlaceholder: "000000", verifyCode: "Sign in", changeEmail: "Change email",
  cloudHint: "Connect Supabase to enable sync across devices.",
  localImportReady: "After sign-in, we will add your local cards to the cloud: {count}.",
  syncNow: "Enable sync", syncDescription: "Sign in by email to keep your dictionary available on your phone and computer.",
  cloudMode: "Sync is enabled", synced: "Your dictionary is stored in the cloud and updated across devices.",
  syncing: "Syncing your dictionary...", authError: "Could not sign in. Check your connection and try again.",
  authRateLimit: "Too many requests. Wait one minute, then request a new code.",
  authInvalidCode: "The code is invalid or expired. Request a new code.",
  syncError: "You are signed in, but the cloud dictionary could not be loaded. Try again.",
  backup: "Personal dictionary backup", backupExport: "Download backup", backupImport: "Restore to an empty local dictionary", backupFailed: "Could not restore: check the file and ensure the dictionary is empty.", backupEmptyOnly: "Restore is available only in an empty dictionary.", stats: "Statistics", allTime: "All time", today: "Today", repeated: "Reviewed", correct: "Correct", accuracy: "Accuracy", attempts: "Answers",
  add: "Add", addWord: "New word or phrase", editWord: "Edit card", russian: "Russian", english: "English",
  russianPlaceholder: "for example, зависит", englishPlaceholder: "for example, depends", save: "Save", saved: "Saved", cancel: "Cancel",
  addAnother: "Add another", startTraining: "Start training", chooseDirection: "Choose a direction", ruEn: "RU → EN", enRu: "EN → RU",
  translateToEnglish: "Choose the English translation", translateToRussian: "Choose the Russian translation",
  typeEnglish: "Type the English translation", typeRussian: "Type the Russian translation", check: "Check", next: "Next", finish: "Finish",
  correctAnswer: "Correct", incorrectAnswer: "Incorrect", wrongAnswer: "Correct answer:", sessionComplete: "Training complete",
  sessionEmpty: "You have not answered a question yet.", trainAgain: "Train again", backHome: "Back home",
  easy: "Easy", hard: "Hard", easyDescription: "Four answer choices", hardDescription: "Typed or spoken answer",
  notEnoughTitle: "More choices needed", notEnoughBody: "Add more cards for easy training:", addToDictionary: "Add a word", myWords: "My words", words: "Dictionary", search: "Search",
  searchPlaceholder: "Word or translation", emptyTitle: "Your dictionary is empty", emptyBody: "Add your first pair to start building a personal collection.",
  noResults: "Nothing found", edit: "Edit", archive: "Archive", duplicate: "This pair is already in your dictionary.", required: "Complete both fields.",
  settings: "Settings", appearance: "Appearance", theme: "Theme", system: "Use system", light: "Light", dark: "Dark",
  language: "App language", training: "Training", difficulty: "Default difficulty", account: "Account", localMode: "Local mode",
  signOut: "Sign out", home: "Home", close: "Close", listen: "Answer by voice", listening: "Listening...",
  speechUnavailable: "Voice input is not available in this browser.", storageError: "Could not save your changes. Try again.", loading: "Loading...", retry: "Retry",
};

export const messages: Record<Locale, Record<MessageKey, string>> = { ru, en };

export function translate(locale: Locale, key: MessageKey): string {
  return messages[locale][key];
}
