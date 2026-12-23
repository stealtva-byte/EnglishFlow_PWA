const STORAGE_NAMESPACE = "englishflow";
const QA_ENTRY_PATH = "";
if (QA_ENTRY_PATH && ![QA_ENTRY_PATH, `${QA_ENTRY_PATH}index.html`].includes(window.location.pathname)) {
  document.body.textContent = "EnglishFlow QA: откройте /EnglishFlow_QA/ для безопасной проверки.";
  throw new Error("EnglishFlow QA must be served from its own path");
}
const STORAGE_KEY = `${STORAGE_NAMESPACE}.progress.v1`;
const VOICE_SETTINGS_KEY = `${STORAGE_NAMESPACE}.voice.v1`;
const APP_SETTINGS_KEY = `${STORAGE_NAMESPACE}.settings.v1`;
const PROFILES_KEY = `${STORAGE_NAMESPACE}.profiles.v1`;
const ACTIVE_PROFILE_KEY = `${STORAGE_NAMESPACE}.activeProfile.v1`;
const CELEBRATED_STAGES_KEY = `${STORAGE_NAMESPACE}.celebratedStages.v1`;
const DAY_MS = 24 * 60 * 60 * 1000;
const STAGE_TARGETS = [300, 600, 1000, 1500];
const NOVICE_HINT_WORD_LIMIT = 200;
const SHORT_REVIEW_GAP = 7;
const SHORT_REVIEW_LIMIT = 4;
const SHORT_REVIEW_MISS_LIMIT = 3;
// Key by card ID so examples always match the sense taught by that card.
const SPEECH_CONTEXTS = new Map([
  ["time-009", "Wait a minute."],
  ["weather-005", "The wind is cold."],
  ["verb-009", "I like to read at night."],
  ["verb-012", "Please close the door."],
  ["stage2-природа-027", "We drove through the desert."],
  ["stage2-город-022", "Meet me at the entrance."],
  ["stage2-покупки-007", "I got a discount on the shoes."],
  ["stage2-люди-и-работа-037", "We finished the project on time."],
  ["stage2-глаголы-007", "You can use my pen."],
  ["stage2-глаголы-026", "I live near the park."],
  ["stage2-глаголы-047", "Can you lead the way?"],
  ["ef-0611", "Let's invite Sam to dinner."],
  ["ef-0613", "I refuse to sign it."],
  ["ef-0676", "Let's go inside."],
  ["ef-0677", "The children are playing outside."],
  ["ef-0830", "She was upset about the news."],
  ["ef-0842", "Math is my favorite subject."],
  ["ef-0873", "We went to a concert last night."],
  ["ef-0914", "There's a new update for the app."],
  ["ef-1000", "It's a perfect day for a walk."],
  ["ef-1008", "Please sign this document."],
  ["ef-1015", "We signed the contract."],
  ["ef-1034", "They left out one important detail."],
  ["ef-1082", "You're making good progress."],
  ["ef-1088", "She speaks with an American accent."],
  ["ef-1172", "I asked the shop for a refund."],
  ["ef-1190", "You can transfer the money online."],
  ["ef-1220", "Could you refill my glass?"],
  ["ef-1464", "Be careful not to tear the paper."],
]);
const VISUAL_HINTS = {
  apple: "🍎",
  bag: "🎒",
  beach: "🏖️",
  block: "🧱",
  bread: "🍞",
  bus: "🚌",
  car: "🚗",
  cheese: "🧀",
  chest: "🧰",
  city: "🏙️",
  coffee: "☕",
  diamond: "💎",
  eye: "👁️",
  fuel: "⛽",
  hand: "✋",
  head: "🙂",
  hello: "👋",
  hotel: "🏨",
  house: "🏠",
  leg: "🦵",
  map: "🗺️",
  milk: "🥛",
  pickaxe: "⛏️",
  road: "🛣️",
  seat: "💺",
  stone: "🪨",
  sword: "⚔️",
  taxi: "🚕",
  tea: "🍵",
  ticket: "🎫",
  torch: "🔦",
  train: "🚆",
  water: "💧",
  wheel: "🛞",
  wood: "🪵",
  cat: "🐱",
  dog: "🐶",
  bird: "🐦",
  horse: "🐴",
  cow: "🐄",
  pig: "🐷",
  sheep: "🐑",
  goat: "🐐",
  duck: "🦆",
  rabbit: "🐰",
  mouse: "🐭",
  bear: "🐻",
  lion: "🦁",
  tiger: "🐯",
  monkey: "🐵",
  elephant: "🐘",
  giraffe: "🦒",
  zebra: "🦓",
  frog: "🐸",
  snake: "🐍",
  bee: "🐝",
  butterfly: "🦋",
  spider: "🕷️",
  tree: "🌳",
  flower: "🌸",
  grass: "🌿",
  leaf: "🍃",
  forest: "🌲",
  river: "🏞️",
  sea: "🌊",
  mountain: "⛰️",
  island: "🏝️",
  garden: "🌷",
  sun: "☀️",
  moon: "🌙",
  star: "⭐",
  rain: "🌧️",
  snow: "❄️",
  cloud: "☁️",
  fire: "🔥",
  ice: "🧊",
  plane: "✈️",
  ship: "🚢",
  boat: "⛵",
  bike: "🚲",
  truck: "🚚",
  metro: "🚇",
  tram: "🚋",
  suitcase: "🧳",
  bridge: "🌉",
  "traffic light": "🚦",
  church: "⛪",
  factory: "🏭",
  motorbike: "🏍️",
  coin: "🪙",
  money: "💵",
  card: "💳",
  receipt: "🧾",
  gift: "🎁",
  phone: "📱",
  computer: "💻",
  laptop: "💻",
  tablet: "📱",
  camera: "📷",
  book: "📘",
  pen: "🖊️",
  pencil: "✏️",
  teacher: "👩‍🏫",
  doctor: "🧑‍⚕️",
  lamp: "💡",
  door: "🚪",
  window: "🪟",
  bed: "🛏️",
  chair: "🪑",
  shirt: "👕",
  pants: "👖",
  dress: "👗",
  jacket: "🧥",
  shoes: "👟",
  hat: "🧢",
  sock: "🧦",
  ball: "⚽",
  guitar: "🎸",
  piano: "🎹",
  violin: "🎻",
  drum: "🥁",
  key: "🔑",
  mirror: "🪞",
  knife: "🔪",
  basket: "🧺",
  carrot: "🥕",
  onion: "🧅",
  cucumber: "🥒",
  mushroom: "🍄",
  lemon: "🍋",
  pear: "🍐",
  peach: "🍑",
  strawberry: "🍓",
  watermelon: "🍉",
  butter: "🧈",
  sandwich: "🥪",
  toothbrush: "🪥",
  soap: "🧼",
  headphones: "🎧",
  keyboard: "⌨️",
  battery: "🔋",
  tent: "⛺",
  ant: "🐜",
  feather: "🪶",
  nest: "🪹",
  envelope: "✉️",
  hammer: "🔨",
  screwdriver: "🪛",
  rainbow: "🌈",
  triangle: "🔺",
  shield: "🛡️",
  armor: "🛡️",
  gold: "🟡",
  furnace: "🔥",
  zombie: "🧟",
  skeleton: "💀",
};
const ABSTRACT_PICTURE_WORDS = new Set([
  "bad",
  "brake",
  "craft",
  "airport",
  "driver",
  "engine",
  "farm",
  "friend",
  "garage",
  "gate",
  "good",
  "lake",
  "help",
  "mine",
  "no",
  "ocean",
  "passport",
  "please",
  "sorry",
  "speed",
  "thanks",
  "traffic",
  "welcome",
  "yes",
]);
const CATEGORY_VISUALS = new Set(["🐾", "🌿", "🏙️", "🚗", "🧳", "🛒", "👥", "☀️", "✅", "✨"]);
const BAD_VISUAL_SYMBOLS = new Set(["▦", "⬒", "▥", "✦", "⌂", "▤", "▣", "◇", "▾", "✚", "○", "═", "≡", "◉", "▱", "↗", "!", "▭", "→", "□", "▰", "≈", "?", "✓", "×"]);
const MALE_VOICE_HINTS = [
  "daniel",
  "arthur",
  "oliver",
  "george",
  "thomas",
  "aaron",
  "david",
  "mark",
  "james",
  "matthew",
  "male",
  "man",
  "alex",
  "fred",
  "tom",
];
const FEMALE_VOICE_HINTS = [
  "samantha",
  "victoria",
  "karen",
  "moira",
  "susan",
  "tessa",
  "zira",
  "female",
  "woman",
  "serena",
  "ava",
];

const initialProfile = loadActiveProfile();

const state = {
  profile: initialProfile,
  words: [],
  dialogues: [],
  quizzes: [],
  sentences: [],
  pairs: [],
  blanks: [],
  currentIndex: 0,
  recentCards: [],
  cardTurn: 0,
  gameDecks: new Map(),
  translationVisible: false,
  currentQuiz: null,
  quizTopic: "Все",
  quizAnswered: false,
  quizStats: { correct: 0, wrong: 0, streak: 0 },
  currentSentence: null,
  sentenceBank: [],
  sentenceAnswer: [],
  sentenceSolved: false,
  currentPairs: [],
  pairWordsOrder: [],
  pairsMessage: "",
  pairsFeedbackStatus: "neutral",
  selectedPairImage: null,
  selectedPairWord: null,
  matchedPairs: new Set(),
  currentBlank: null,
  blankAnswered: false,
  currentPicture: null,
  pictureAnswered: false,
  currentWordBuild: null,
  wordBuildBank: [],
  wordBuildAnswer: [],
  wordBuildSolved: false,
  deferredInstallPrompt: null,
  progress: loadProgress(),
  voiceSettings: loadVoiceSettings(),
  appSettings: loadAppSettings(),
  voices: [],
};

const els = {
  viewTitle: document.getElementById("viewTitle"),
  wordText: document.getElementById("wordText"),
  wordExample: document.getElementById("wordExample"),
  speakExampleButton: document.getElementById("speakExampleButton"),
  wordTranscription: document.getElementById("wordTranscription"),
  wordEmoji: document.getElementById("wordEmoji"),
  cardTheme: document.getElementById("cardTheme"),
  translationBox: document.getElementById("translationBox"),
  translationText: document.getElementById("translationText"),
  revealButton: document.getElementById("revealButton"),
  knownButton: document.getElementById("knownButton"),
  unknownButton: document.getElementById("unknownButton"),
  speakButton: document.getElementById("speakButton"),
  xpValue: document.getElementById("xpValue"),
  streakValue: document.getElementById("streakValue"),
  levelValue: document.getElementById("levelValue"),
  dailyCount: document.getElementById("dailyCount"),
  todayReviewed: document.getElementById("todayReviewed"),
  knownWords: document.getElementById("knownWords"),
  weakWords: document.getElementById("weakWords"),
  themeList: document.getElementById("themeList"),
  totalReviewed: document.getElementById("totalReviewed"),
  activityBars: document.getElementById("activityBars"),
  weakList: document.getElementById("weakList"),
  dialogueScenarios: document.getElementById("dialogueScenarios"),
  voiceSelect: document.getElementById("voiceSelect"),
  voiceTestButton: document.getElementById("voiceTestButton"),
  voiceNote: document.getElementById("voiceNote"),
  hintNote: document.getElementById("hintNote"),
  quizWord: document.getElementById("quizWord"),
  quizTheme: document.getElementById("quizTheme"),
  quizEmoji: document.getElementById("quizEmoji"),
  quizOptions: document.getElementById("quizOptions"),
  quizFeedback: document.getElementById("quizFeedback"),
  quizTopicList: document.getElementById("quizTopicList"),
  quizCorrect: document.getElementById("quizCorrect"),
  quizWrong: document.getElementById("quizWrong"),
  quizStreak: document.getElementById("quizStreak"),
  nextQuizButton: document.getElementById("nextQuizButton"),
  speakQuizButton: document.getElementById("speakQuizButton"),
  speakQuizExampleButton: document.getElementById("speakQuizExampleButton"),
  sentenceTranslation: document.getElementById("sentenceTranslation"),
  sentenceBuild: document.getElementById("sentenceBuild"),
  sentenceBank: document.getElementById("sentenceBank"),
  sentenceFeedback: document.getElementById("sentenceFeedback"),
  checkSentenceButton: document.getElementById("checkSentenceButton"),
  nextSentenceButton: document.getElementById("nextSentenceButton"),
  pairImages: document.getElementById("pairImages"),
  pairWords: document.getElementById("pairWords"),
  pairsFeedback: document.getElementById("pairsFeedback"),
  nextPairsButton: document.getElementById("nextPairsButton"),
  blankTheme: document.getElementById("blankTheme"),
  blankTemplate: document.getElementById("blankTemplate"),
  blankTranslation: document.getElementById("blankTranslation"),
  blankOptions: document.getElementById("blankOptions"),
  blankFeedback: document.getElementById("blankFeedback"),
  nextBlankButton: document.getElementById("nextBlankButton"),
  pictureTheme: document.getElementById("pictureTheme"),
  picturePrompt: document.getElementById("picturePrompt"),
  pictureOptions: document.getElementById("pictureOptions"),
  pictureFeedback: document.getElementById("pictureFeedback"),
  nextPictureButton: document.getElementById("nextPictureButton"),
  wordBuildTheme: document.getElementById("wordBuildTheme"),
  wordBuildPrompt: document.getElementById("wordBuildPrompt"),
  letterSlots: document.getElementById("letterSlots"),
  letterBank: document.getElementById("letterBank"),
  wordBuildFeedback: document.getElementById("wordBuildFeedback"),
  checkWordBuildButton: document.getElementById("checkWordBuildButton"),
  nextWordBuildButton: document.getElementById("nextWordBuildButton"),
  installCard: document.getElementById("installCard"),
  installText: document.getElementById("installText"),
  installButton: document.getElementById("installButton"),
  heroLevel: document.getElementById("heroLevel"),
  heroXp: document.getElementById("heroXp"),
  heroStreak: document.getElementById("heroStreak"),
  heroDaily: document.getElementById("heroDaily"),
  heroKnown: document.getElementById("heroKnown"),
  heroStageTitle: document.getElementById("heroStageTitle"),
  heroStageWords: document.getElementById("heroStageWords"),
  levelProgressBar: document.getElementById("levelProgressBar"),
  nextLevelText: document.getElementById("nextLevelText"),
  stageTitle: document.getElementById("stageTitle"),
  stageText: document.getElementById("stageText"),
  stageIcon: document.getElementById("stageIcon"),
  stageWordCount: document.getElementById("stageWordCount"),
  stagePercent: document.getElementById("stagePercent"),
  stageProgressBar: document.getElementById("stageProgressBar"),
  stageRemaining: document.getElementById("stageRemaining"),
  stageReward: document.getElementById("stageReward"),
  stageCelebration: document.getElementById("stageCelebration"),
  celebrationTitle: document.getElementById("celebrationTitle"),
  celebrationText: document.getElementById("celebrationText"),
  celebrationButton: document.getElementById("celebrationButton"),
  splashScreen: document.getElementById("splashScreen"),
  continueLearningButton: document.getElementById("continueLearningButton"),
  avatarButton: document.getElementById("avatarButton"),
  profilePopover: document.getElementById("profilePopover"),
  profileModal: document.getElementById("profileModal"),
  profileModalClose: document.getElementById("profileModalClose"),
  profileModalTitle: document.getElementById("profileModalTitle"),
  profileAvatarButton: document.getElementById("profileAvatarButton"),
  avatarFileInput: document.getElementById("avatarFileInput"),
  profileNameInput: document.getElementById("profileNameInput"),
  profileSelect: document.getElementById("profileSelect"),
  createProfileButton: document.getElementById("createProfileButton"),
  profileStageValue: document.getElementById("profileStageValue"),
  profileLevelValue: document.getElementById("profileLevelValue"),
  profileXpValue: document.getElementById("profileXpValue"),
  modalVoiceSelect: document.getElementById("modalVoiceSelect"),
  modalVoiceTestButton: document.getElementById("modalVoiceTestButton"),
  modalVoiceNote: document.getElementById("modalVoiceNote"),
  statsKnownWords: document.getElementById("statsKnownWords"),
  statsBestStreak: document.getElementById("statsBestStreak"),
  statsTotalReviews: document.getElementById("statsTotalReviews"),
  statsGamesPlayed: document.getElementById("statsGamesPlayed"),
  statsFavoriteTheme: document.getElementById("statsFavoriteTheme"),
  exportBackupButton: document.getElementById("exportBackupButton"),
  importBackupButton: document.getElementById("importBackupButton"),
  backupFileInput: document.getElementById("backupFileInput"),
  resetProgressButton: document.getElementById("resetProgressButton"),
};

const viewTitles = {
  home: "Главная",
  cards: "Карточки",
  games: "Игры",
  dialogues: "Диалоги",
  progress: "Прогресс",
};

document.addEventListener("DOMContentLoaded", init);

async function init() {
  document.body.classList.add("home-active");
  bindNavigation();
  bindPersonalWords();
  bindCardActions();
  observeCardHeading();
  bindVoiceControls();
  bindHintControls();
  bindQuizControls();
  bindSentenceControls();
  bindPairsControls();
  bindBlankControls();
  bindPictureControls();
  bindWordBuildControls();
  bindInstallControls();
  bindCelebrationControls();
  bindHomeControls();
  bindProfileMenu();
  bindProfileModal();
  applyTheme();
  window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener?.("change", applyTheme);
  await loadData();
  applyTheme();
  setupVoices();
  chooseNextWord();
  chooseNextQuiz();
  chooseNextSentence();
  chooseNextPairs();
  chooseNextBlank();
  chooseNextPicture();
  chooseNextWordBuild();
  renderCard();
  renderStats();
  renderThemes();
  renderDialogues();
  renderQuizTopics();
  renderQuiz();
  renderSentence();
  renderPairs();
  renderBlank();
  renderPicture();
  renderWordBuild();
  renderHintControls();
  renderProfile();
  renderInstallCard();
  hideSplashScreen();
  registerServiceWorker();
}

async function loadData() {
  const [
    wordsResponse,
    dialoguesResponse,
    quizzesResponse,
    sentencesResponse,
    pairsResponse,
    blanksResponse,
  ] = await Promise.all([
    fetch("data/words.json"),
    fetch("data/dialogues.json"),
    fetch("data/quizzes.json"),
    fetch("data/sentences.json"),
    fetch("data/pairs.json"),
    fetch("data/blanks.json"),
  ]);
  state.words = await wordsResponse.json();
  state.dialogues = await dialoguesResponse.json();
  state.quizzes = await quizzesResponse.json();
  state.sentences = await sentencesResponse.json();
  state.pairs = await pairsResponse.json();
  state.blanks = await blanksResponse.json();
}

function bindNavigation() {
  const menu = document.getElementById("efMenu");
  const opener = document.getElementById("efMenuOpen");
  opener.addEventListener("click", () => menu.showModal());
  document.getElementById("efMenuClose").addEventListener("click", () => menu.close());
  menu.addEventListener("click", (event) => {
    if (event.target === menu) menu.close();
  });
  document.getElementById("efMenuSettings").addEventListener("click", () => {
    menu.close();
    openProfileModal("theme");
  });
  document.getElementById("heroStageButton").addEventListener("click", () => {
    const details = document.getElementById("efStages");
    details.focus({ preventScroll: true });
    details.scrollIntoView({ block: "start" });
  });
  document.querySelectorAll(".nav-item[data-view]").forEach((button) => {
    button.addEventListener("click", () => {
      const wasOpen = menu.open;
      if (wasOpen) menu.close();
      setView(button.dataset.view);
      if (wasOpen) {
        window.scrollTo(0, 0);
        els.viewTitle.focus({ preventScroll: true });
      }
    });
  });
}

const cardDictionary = { pending: null, requestId: 0, states: new Map(), savedWords: null, prepare: null };
const dictionaryWordKey = (word) => word.trim().normalize("NFC").toLowerCase();

function renderCardDictionary(word = currentWord()) {
  const button = document.getElementById("cardDictionaryButton");
  const status = document.getElementById("cardDictionaryStatus");
  const access = document.getElementById("cardDictionaryAccess");
  const lastResult = cardDictionary.states.get(word?.id);
  const saving = cardDictionary.pending?.wordId === word?.id && !!word;
  const saved = !!word && !!cardDictionary.savedWords?.has(dictionaryWordKey(word.word));
  const result = ["saved", "duplicate"].includes(lastResult) && !saved ? undefined : lastResult;
  const checking = !!word && cardDictionary.savedWords === null;
  button.disabled = !word || checking || !!cardDictionary.pending || saved;
  button.dataset.saved = String(saved);
  const label = saved ? "Уже в «Моих словах»" : checking ? "Проверяю словарь…" : "Добавить в «Мои слова»";
  button.setAttribute("aria-label", label);
  button.title = label;
  const notices = { saved:"Слово и перевод сохранены", duplicate:"Слово уже есть в словаре", access:"Сначала войди в «Мои слова» или выбери локальный режим", error:"Не удалось сохранить. Попробуй ещё раз" };
  status.textContent = saving ? "Сохраняю…" : notices[result] || "";
  status.hidden = !status.textContent;
  access.hidden = result !== "access";
}

// The outer document owns iOS safe areas; the same-origin frame owns the quiz flow.
const wordsTrainingMedia = matchMedia("(max-width: 680px), (max-width: 980px) and (hover: none)");
let wordsTrainingOpen = false;
function updateWordsTrainingLayout() {
  const full = wordsTrainingOpen && wordsTrainingMedia.matches && document.body.classList.contains("words-active");
  document.documentElement.classList.toggle("words-training-active", full);
  const viewport = window.visualViewport;
  const rootStyle = document.documentElement.style;
  // iOS shrinks the visual viewport, not necessarily dvh, for its software keyboard.
  if (full && viewport && Math.abs(viewport.scale - 1) < 0.01 && innerHeight - viewport.height > 64) {
    rootStyle.setProperty("--words-training-height", viewport.height + "px");
    rootStyle.setProperty("--words-training-top", viewport.offsetTop + "px");
    rootStyle.setProperty("--words-training-safe-bottom", "0px");
  } else {
    ["--words-training-height", "--words-training-top", "--words-training-safe-bottom"].forEach(name => rootStyle.removeProperty(name));
  }
}

function bindPersonalWords() {
  const menu = document.getElementById("efMenu");
  const frame = document.getElementById("efWordsFrame");
  const labels = { words: "Мои слова", training: "Тренировка", add: "Добавить слово", stats: "Статистика словаря", settings: "Настройки словаря" };
  let section = "words";
  let ready = false;
  let mode = "";
  let showSection = false;
  let lookupTimer;
  wordsTrainingMedia.addEventListener("change", updateWordsTrainingLayout);
  window.visualViewport?.addEventListener("resize", updateWordsTrainingLayout);
  window.visualViewport?.addEventListener("scroll", updateWordsTrainingLayout);
  const startFrame = (next, query = "") => {
    mode = next;
    ready = false;
    wordsTrainingOpen = false;
    updateWordsTrainingLayout();
    frame.src = "words/index.html?v=47" + query;
  };
  cardDictionary.prepare = () => {
    if (mode) return;
    startFrame("lookup", "&lookup=1");
    lookupTimer = setTimeout(() => {
      if (cardDictionary.savedWords !== null) return;
      cardDictionary.savedWords = new Set();
      renderCardDictionary();
    }, 5000);
  };
  const sendPending = () => {
    const pending = cardDictionary.pending;
    if (mode !== "active" || !ready || !pending || pending.sent) return;
    pending.sent = true;
    frame.contentWindow.postMessage({type:"englishflow:words:save-card", requestId:pending.requestId, english:pending.english, russian:pending.russian}, location.origin);
  };
  document.getElementById("cardDictionaryButton").addEventListener("click", () => {
    const word = currentWord();
    if (!word || cardDictionary.pending || cardDictionary.savedWords?.has(dictionaryWordKey(word.word))) return;
    const requestId = ++cardDictionary.requestId;
    const timer = setTimeout(() => {
      if (cardDictionary.pending?.requestId !== requestId) return;
      cardDictionary.pending = null;
      cardDictionary.states.set(word.id, "error");
      renderCardDictionary();
    }, 14000);
    cardDictionary.pending = {requestId, wordId:word.id, english:word.word, russian:word.translation, timer, sent:false};
    renderCardDictionary(word);
    if (mode !== "active") startFrame("active");
    sendPending();
  });
  const send = () => frame.contentWindow.postMessage({ type: "englishflow:words:navigate", section }, location.origin);
  document.querySelectorAll("[data-words-section]").forEach((button) => {
    button.addEventListener("click", () => {
      section = button.dataset.wordsSection;
      showSection = true;
      if (menu.open) menu.close();
      if (!els.profileModal.hidden) closeProfileModal();
      setView("myWords");
      els.viewTitle.textContent = labels[section];
      document.querySelectorAll(".nav-item[data-words-section]").forEach(item => {
        if(item.dataset.wordsSection === section) item.setAttribute("aria-current", "page");
      });
      if (mode !== "active") startFrame("active", "&view=" + encodeURIComponent(section));
      else if (ready) send();
      window.scrollTo(0, 0);
    });
  });
  window.addEventListener("message", (event) => {
    if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
    if (mode === "active" && event.data?.type === "englishflow:words:training-layout" &&
        typeof event.data.active === "boolean") {
      wordsTrainingOpen = event.data.active && document.body.classList.contains("words-active");
      updateWordsTrainingLayout();
      if (wordsTrainingOpen) window.scrollTo(0, 0);
    }
    const expectedMode = mode === "lookup";
    if (event.data?.type === "englishflow:words:ready" && event.data.lookupOnly === expectedMode) {
      ready = true;
      if (showSection && mode === "active") send();
      sendPending();
    }
    if (event.data?.type === "englishflow:words:membership" && event.data.lookupOnly === expectedMode && Array.isArray(event.data.words) &&
        event.data.words.every((word) => typeof word === "string")) {
      clearTimeout(lookupTimer);
      cardDictionary.savedWords = new Set(event.data.words);
      renderCardDictionary();
    }
    const pending = cardDictionary.pending;
    if (pending && event.data?.type === "englishflow:words:save-card-result" && event.data.requestId === pending.requestId &&
        ["saved", "duplicate", "access", "error"].includes(event.data.result)) {
      clearTimeout(pending.timer);
      cardDictionary.pending = null;
      cardDictionary.states.set(pending.wordId, event.data.result);
      if (["saved", "duplicate"].includes(event.data.result)) {
        cardDictionary.savedWords ??= new Set();
        cardDictionary.savedWords.add(dictionaryWordKey(pending.english));
      }
      renderCardDictionary();
    }
    if (event.data?.type === "englishflow:words:theme" && ["light", "dark", "system"].includes(event.data.theme)) {
      state.appSettings.themeMode = event.data.theme === "system" ? "auto" : event.data.theme;
      saveAppSettings();
      saveCurrentProfile();
      applyTheme();
    }
    if (event.data?.type === "englishflow:words:count" && Number.isSafeInteger(event.data.count) && event.data.count >= 0)
      document.getElementById("efWordsCount").textContent = "Слов в словаре: " + event.data.count;
  });
  const deepLink = new URLSearchParams(location.search).get("words");
  if (Object.hasOwn(labels, deepLink ?? ""))
    document.querySelector(`[data-words-section="${deepLink}"]`).click();
}

function bindCardActions() {
  els.revealButton.addEventListener("click", () => {
    state.translationVisible = true;
    renderCard();
  });

  els.knownButton.addEventListener("click", () => reviewCurrentWord(true));
  els.unknownButton.addEventListener("click", () => reviewCurrentWord(false));
  els.speakButton.addEventListener("click", speakCurrentWord);
  els.speakExampleButton.addEventListener("click", speakCurrentExample);
}

function bindVoiceControls() {
  document.querySelectorAll(".voice-mode-button").forEach((button) => {
    button.addEventListener("click", () => {
      state.voiceSettings.mode = button.dataset.voiceMode;
      state.voiceSettings.voiceURI = "";
      saveVoiceSettings();
      syncBestVoiceForMode();
      renderVoiceControls();
    });
  });

  els.voiceSelect.addEventListener("change", () => {
    state.voiceSettings.voiceURI = els.voiceSelect.value;
    saveVoiceSettings();
    renderVoiceControls();
  });

  els.voiceTestButton.addEventListener("click", () => speakText("Hello. This is your EnglishFlow voice."));
}

function bindHintControls() {
  document.querySelectorAll(".hint-mode-button").forEach((button) => {
    button.addEventListener("click", () => {
      state.appSettings.hintMode = button.dataset.hintMode;
      saveAppSettings();
      renderHintControls();
      renderCard();
    });
  });
}

function bindQuizControls() {
  els.nextQuizButton.addEventListener("click", () => {
    chooseNextQuiz();
    renderQuiz();
  });

  els.speakQuizButton.addEventListener("click", speakCurrentQuiz);
  els.speakQuizExampleButton.addEventListener("click", speakCurrentQuizExample);
}

function bindSentenceControls() {
  els.checkSentenceButton.addEventListener("click", checkSentenceAnswer);
  els.nextSentenceButton.addEventListener("click", () => {
    chooseNextSentence();
    renderSentence();
  });
}

function bindPairsControls() {
  els.nextPairsButton.addEventListener("click", () => {
    chooseNextPairs();
    renderPairs();
  });
}

function bindBlankControls() {
  els.nextBlankButton.addEventListener("click", () => {
    chooseNextBlank();
    renderBlank();
  });
}

function bindPictureControls() {
  els.nextPictureButton.addEventListener("click", () => {
    chooseNextPicture();
    renderPicture();
  });
}

function bindWordBuildControls() {
  els.checkWordBuildButton.addEventListener("click", checkWordBuildAnswer);
  els.nextWordBuildButton.addEventListener("click", () => {
    chooseNextWordBuild();
    renderWordBuild();
  });
}

function bindInstallControls() {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    state.deferredInstallPrompt = event;
    renderInstallCard();
  });

  window.addEventListener("appinstalled", () => {
    state.deferredInstallPrompt = null;
    renderInstallCard();
  });

  els.installButton.addEventListener("click", async () => {
    if (!state.deferredInstallPrompt) return;
    state.deferredInstallPrompt.prompt();
    await state.deferredInstallPrompt.userChoice;
    state.deferredInstallPrompt = null;
    renderInstallCard();
  });
}

function bindCelebrationControls() {
  els.celebrationButton.addEventListener("click", hideStageCelebration);
}

function bindHomeControls() {
  els.continueLearningButton.addEventListener("click", () => setView("cards"));
  document.querySelectorAll("[data-go-view]").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.goView));
  });
}

function bindProfileMenu() {
  els.avatarButton.addEventListener("click", () => {
    const isOpen = !els.profilePopover.hidden;
    els.profilePopover.hidden = isOpen;
    els.avatarButton.setAttribute("aria-expanded", String(!isOpen));
  });

  document.addEventListener("click", (event) => {
    if (els.profilePopover.hidden) return;
    if (event.target.closest(".profile-menu")) return;
    els.profilePopover.hidden = true;
    els.avatarButton.setAttribute("aria-expanded", "false");
  });

  els.profilePopover.querySelectorAll("[data-profile-section]").forEach((button) => {
    button.addEventListener("click", () => openProfileModal(button.dataset.profileSection));
  });
}

function bindProfileModal() {
  els.profileModalClose.addEventListener("click", closeProfileModal);
  els.profileModal.addEventListener("click", (event) => {
    if (event.target === els.profileModal) closeProfileModal();
  });

  document.querySelectorAll("[data-profile-tab]").forEach((button) => {
    button.addEventListener("click", () => showProfileSection(button.dataset.profileTab));
  });

  els.profileNameInput.addEventListener("change", () => {
    state.profile.name = els.profileNameInput.value.trim() || "Мой профиль";
    saveCurrentProfile();
    renderProfile();
  });

  els.profileAvatarButton.addEventListener("click", () => els.avatarFileInput.click());
  els.avatarFileInput.addEventListener("change", handleAvatarUpload);
  els.profileSelect.addEventListener("change", () => switchProfile(els.profileSelect.value));
  els.createProfileButton.addEventListener("click", createProfile);
  els.modalVoiceSelect.addEventListener("change", () => {
    state.voiceSettings.voiceURI = els.modalVoiceSelect.value;
    saveVoiceSettings();
    renderVoiceControls();
  });
  els.modalVoiceTestButton.addEventListener("click", () => speakText("Hello. This is your EnglishFlow profile voice."));
  document.querySelectorAll(".theme-mode-button").forEach((button) => {
    button.addEventListener("click", () => {
      state.appSettings.themeMode = button.dataset.themeMode;
      saveAppSettings();
      applyTheme();
      renderProfile();
    });
  });
  els.exportBackupButton.addEventListener("click", exportBackup);
  els.importBackupButton.addEventListener("click", () => els.backupFileInput.click());
  els.backupFileInput.addEventListener("change", importBackup);
  els.resetProgressButton.addEventListener("click", resetCurrentProfileProgress);
}

function setView(viewName) {
  document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
  document.getElementById(`${viewName}View`).classList.add("active");
  document.querySelectorAll(".nav-item[data-view]").forEach((button) => {
    const current = button.dataset.view === viewName;
    button.classList.toggle("active", current);
    if (current) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  document.querySelectorAll(".nav-item[data-words-section]").forEach(item => item.removeAttribute("aria-current"));
  document.body.classList.toggle("home-active", viewName === "home");
  document.body.classList.toggle("words-active", viewName === "myWords");
  if (viewName !== "myWords") wordsTrainingOpen = false;
  updateWordsTrainingLayout();
  els.profilePopover.hidden = true;
  els.avatarButton.setAttribute("aria-expanded", "false");
  els.viewTitle.textContent = viewTitles[viewName] || "EnglishFlow";
  if (viewName === "cards") {
    cardDictionary.prepare?.();
    renderCardDictionary();
    fitCardHeading(els.wordText);
  } else {
    for (const [id, result] of cardDictionary.states)
      if (result === "saved" || result === "duplicate") cardDictionary.states.delete(id);
  }
  if (viewName === "games") fitCardHeading(els.quizWord);
  renderStats();
}

function openProfileModal(section = "profile") {
  els.profilePopover.hidden = true;
  els.avatarButton.setAttribute("aria-expanded", "false");
  els.profileModal.hidden = false;
  showProfileSection(section);
  renderProfile();
}

function closeProfileModal() {
  els.profileModal.hidden = true;
}

function showProfileSection(section) {
  document.querySelectorAll("[data-profile-tab]").forEach((button) => {
    button.classList.toggle("active", button.dataset.profileTab === section);
  });
  document.querySelectorAll("[data-profile-panel]").forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.profilePanel === section);
  });
  const titles = {
    profile: "Профиль",
    voice: "Голос",
    theme: "Тема",
    stats: "Статистика",
    backup: "Резервная копия",
    reset: "Сброс прогресса",
  };
  els.profileModalTitle.textContent = titles[section] || "Профиль";
}

function renderProfile() {
  const avatar = String(state.profile.avatar || "🙂");
  const isImage = avatar.startsWith("data:image/");
  renderAvatarElement(els.avatarButton, avatar, isImage);
  renderAvatarElement(els.profileAvatarButton, avatar, isImage);
  els.profileNameInput.value = state.profile.name;

  const profiles = loadProfiles();
  els.profileSelect.innerHTML = profiles
    .map((profile) => `<option value="${profile.id}">${profile.name}</option>`)
    .join("");
  els.profileSelect.value = state.profile.id;

  const level = Math.max(1, Math.floor(state.progress.xp / 100) + 1);
  const known = getKnownWordCount();
  const stage = getVocabularyStage(known);
  els.profileStageValue.textContent = stage.shortTitle;
  els.profileLevelValue.textContent = level;
  els.profileXpValue.textContent = state.progress.xp;
  els.statsKnownWords.textContent = known;
  els.statsBestStreak.textContent = state.progress.bestStreak || 0;
  els.statsTotalReviews.textContent = state.progress.totalReviews || 0;
  els.statsGamesPlayed.textContent = state.progress.gamesPlayed || 0;
  els.statsFavoriteTheme.textContent = getFavoriteTheme();

  document.querySelectorAll(".theme-mode-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.themeMode === state.appSettings.themeMode);
  });
}

function renderAvatarElement(element, avatar, isImage) {
  element.textContent = "";
  if (isImage) {
    const image = document.createElement("img");
    image.src = avatar;
    image.alt = "";
    element.appendChild(image);
  } else {
    element.textContent = avatar;
  }
}

// Save a compact square instead of putting the original camera file in localStorage.
let avatarUploadSequence = 0;
async function handleAvatarUpload() {
  const file = els.avatarFileInput.files?.[0];
  els.avatarFileInput.value = "";
  if (!file) return;
  const profileId = state.profile.id;
  const sequence = ++avatarUploadSequence;
  const status = document.getElementById("profileAvatarStatus");
  const isCurrent = () => sequence === avatarUploadSequence && state.profile.id === profileId;
  status.textContent = "Сохраняем фото…";
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = url;
    });
    if (!isCurrent()) return;
    const { naturalWidth: width, naturalHeight: height } = image;
    const side = Math.min(width, height);
    if (!side) throw new Error("Unreadable image");
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("Canvas unavailable");
    for (const [limit, quality] of [[256, .84], [160, .72], [96, .65]]) {
      const size = Math.min(limit, side);
      canvas.width = canvas.height = size;
      ctx.fillStyle = "#182033";
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(image, (width - side) / 2, (height - side) / 2, side, side, 0, 0, size, size);
      const avatar = canvas.toDataURL("image/jpeg", quality);
      if (!avatar.startsWith("data:image/jpeg;")) throw new Error("Avatar encoding failed");
      const profiles = loadProfiles();
      const index = profiles.findIndex((profile) => profile.id === profileId);
      if (index < 0) throw new Error("Profile unavailable");
      profiles[index] = { ...profiles[index], avatar };
      try {
        saveProfiles(profiles);
      } catch (error) {
        if (error?.name === "QuotaExceededError") continue;
        status.textContent = "Не удалось сохранить фото на этом устройстве.";
        return;
      }
      state.profile.avatar = avatar;
      renderProfile();
      status.textContent = "Фото сохранено на этом устройстве.";
      return;
    }
    status.textContent = "Не хватило места для фото. Прежнее фото не изменилось.";
  } catch {
    if (isCurrent()) status.textContent = "Не удалось открыть фото. Попробуйте JPEG или PNG.";
  } finally {
    URL.revokeObjectURL(url);
  }
}

function createProfile() {
  const name = window.prompt("Имя нового профиля", "Новый ученик");
  if (!name) return;
  const profiles = loadProfiles();
  const profile = createProfileRecord(name.trim() || "Новый ученик");
  profiles.push(profile);
  saveProfiles(profiles);
  switchProfile(profile.id);
}

function switchProfile(profileId, force = false) {
  if (profileId === state.profile.id && !force) return;
  avatarUploadSequence += 1;
  document.getElementById("profileAvatarStatus").textContent = "";
  if (!force) saveCurrentProfile();
  localStorage.setItem(ACTIVE_PROFILE_KEY, profileId);
  const profile = loadProfiles().find((item) => item.id === profileId);
  if (!profile) return;
  state.profile = profile;
  state.progress = normalizeProgress(profile.progress);
  state.voiceSettings = normalizeVoiceSettings(profile.voiceSettings);
  state.appSettings = normalizeAppSettings(profile.appSettings);
  saveProgress();
  saveVoiceSettings();
  saveAppSettings();
  applyTheme();
  resetTrainingQueues();
  chooseNextWord();
  refreshGames();
  renderCard();
  renderStats();
  renderVoiceControls();
  renderHintControls();
  renderProfile();
}

function resetCurrentProfileProgress() {
  if (!window.confirm("Сбросить прогресс только текущего профиля?")) return;
  state.progress = normalizeProgress({});
  saveProgress();
  saveCurrentProfile();
  resetTrainingQueues();
  chooseNextWord();
  refreshGames();
  renderCard();
  renderStats();
  renderProfile();
}

function exportBackup() {
  saveCurrentProfile();
  const backup = {
    app: QA_ENTRY_PATH ? "EnglishFlow QA" : "EnglishFlow",
    version: 1,
    exportedAt: new Date().toISOString(),
    activeProfileId: state.profile.id,
    profiles: loadProfiles(),
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = QA_ENTRY_PATH ? "EnglishFlow_QA_Backup.json" : "EnglishFlow_Backup.json";
  link.click();
  URL.revokeObjectURL(url);
}

function importBackup() {
  const file = els.backupFileInput.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.addEventListener("load", () => {
    try {
      const backup = JSON.parse(String(reader.result));
      if (!QA_ENTRY_PATH && backup.app === "EnglishFlow QA") throw new Error("QA backup");
      if (!Array.isArray(backup.profiles)) throw new Error("Invalid backup");
      saveProfiles(backup.profiles.map(normalizeProfile));
      const nextId = backup.activeProfileId || backup.profiles[0]?.id;
      localStorage.setItem(ACTIVE_PROFILE_KEY, nextId);
      switchProfile(nextId, true);
      renderProfile();
    } catch {
      window.alert("Не удалось импортировать файл резервной копии.");
    } finally {
      els.backupFileInput.value = "";
    }
  });
  reader.readAsText(file);
}

function resetTrainingQueues() {
  state.recentCards = [];
  state.cardTurn = 0;
  state.quizTopic = "Все";
  state.quizStats = { correct: 0, wrong: 0, streak: 0 };
  state.gameDecks.clear();
}

function refreshGames() {
  chooseNextQuiz();
  chooseNextSentence();
  chooseNextPairs();
  chooseNextBlank();
  chooseNextPicture();
  chooseNextWordBuild();
  renderQuizTopics();
  renderQuiz();
  renderSentence();
  renderPairs();
  renderBlank();
  renderPicture();
  renderWordBuild();
}

function stageIndex(known = getKnownWordCount()) {
  const index = STAGE_TARGETS.findIndex((target) => known < target);
  return index < 0 ? STAGE_TARGETS.length - 1 : index;
}

function hasReviewed(progress) {
  return Boolean(progress && (progress.reviews || progress.correct || progress.mistakes));
}

function reviewDue(progress) {
  const balance = (progress.correct || 0) - (progress.mistakes || 0);
  const days = balance < 1 ? 0 : [1, 2, 4, 8, 16, 30][Math.min(5, balance - 1)];
  const reviewedAt = Date.parse(progress.lastReviewed);
  return Number.isFinite(reviewedAt) ? reviewedAt + days * DAY_MS : 0;
}

function getShortReviews() {
  const saved = state.progress.shortReviews;
  const validTurn = (value) => Number.isSafeInteger(value) && value >= 0;
  if (!saved || !validTurn(saved.turn) || !Array.isArray(saved.cards)) {
    return { turn: 0, retryAt: 0, cards: [] };
  }
  const ids = new Set();
  const cards = [];
  for (const card of saved.cards) {
    if (!card || typeof card.id !== "string" || ids.has(card.id) ||
        !validTurn(card.due) || card.due > saved.turn + SHORT_REVIEW_GAP ||
        !hasReviewed(state.progress.words[card.id])) continue;
    cards.push({ id: card.id, due: card.due, misses: validTurn(card.misses) ? card.misses : 0 });
    ids.add(card.id);
    if (cards.length >= SHORT_REVIEW_LIMIT) break;
  }
  return {
    turn: saved.turn,
    retryAt: validTurn(saved.retryAt) && saved.retryAt <= saved.turn + 1 ? saved.retryAt : 0,
    cards,
  };
}

function updateShortReviews(id, known, progress) {
  const queue = getShortReviews();
  const previous = queue.cards.find((card) => card.id === id);
  queue.cards = queue.cards.filter((card) => card.id !== id);
  queue.turn += 1;
  if (previous) queue.retryAt = queue.turn + 1;
  const misses = (previous?.misses || 0) + (previous && !known ? 1 : 0);
  // An item repeatedly missed in the short queue returns to the ordinary rotation.
  if ((!known || (previous && progress.correct <= progress.mistakes)) &&
      misses < SHORT_REVIEW_MISS_LIMIT && queue.cards.length < SHORT_REVIEW_LIMIT) {
    queue.cards.push({ id, due: queue.turn + SHORT_REVIEW_GAP, misses });
  }
  if (queue.cards.length) state.progress.shortReviews = queue;
  else delete state.progress.shortReviews;
}

function chooseNextWord(now = Date.parse(getTodayKey())) {
  if (!state.words.length) return;

  const stage = stageIndex();
  const target = STAGE_TARGETS[stage];
  const nextTarget = STAGE_TARGETS[stage + 1] || target;
  const recent = new Set(state.recentCards);
  const short = getShortReviews();
  const pending = new Map(short.cards.map(({ id, due }) => [id, due]));
  const unseen = [];
  const preview = [];
  const reviewed = [];
  const retries = [];
  state.words.forEach((word, index) => {
    const progress = state.progress.words[word.id];
    if (pending.has(word.id)) {
      retries.push({ index, due: pending.get(word.id) });
    } else if (hasReviewed(progress)) {
      reviewed.push({ index, progress, due: reviewDue(progress) });
    } else if (index < target) {
      unseen.push(index);
    } else if (index < nextTarget) {
      preview.push(index);
    }
  });

  const reviewOrder = reviewed
    .filter(({ index }) => !recent.has(index))
    .sort((a, b) => a.due - b.due || (a.progress.correct - a.progress.mistakes) - (b.progress.correct - b.progress.mistakes));
  const fresh = unseen.length ? unseen : preview;
  const freshOutsideRecent = fresh.filter((index) => !recent.has(index));
  const due = reviewOrder[0]?.due <= now ? reviewOrder[0] : null;
  const newTurn = !reviewed.length || state.cardTurn % 3 === 0;
  const nextReview = due || reviewOrder[state.cardTurn % (reviewOrder.length || 1)];
  // A ready short review may bypass the long rotation; ordinary picks cannot take it early.
  const ready = short.turn >= short.retryAt
    ? retries.filter(({ due }) => due <= short.turn).sort((a, b) => a.due - b.due)[0] : null;
  const next = ready?.index ?? (freshOutsideRecent.length && (newTurn || !due)
    ? freshOutsideRecent[Math.floor(Math.random() * Math.min(freshOutsideRecent.length, 20))]
    : nextReview?.index ?? fresh[0] ?? reviewed.find(({ index }) => index !== state.currentIndex)?.index ??
      retries.find(({ index }) => index !== state.currentIndex)?.index ?? state.currentIndex);
  state.currentIndex = next;
  state.recentCards.push(next);
  if (state.recentCards.length > Math.min(24, state.words.length - 1)) state.recentCards.shift();
  if (!ready) state.cardTurn += 1;
  state.translationVisible = false;
}

function currentWord() {
  return state.words[state.currentIndex];
}

function renderCard() {
  const word = currentWord();
  if (!word) return;

  renderCardHeading(els.wordText, word.word);
  els.wordTranscription.textContent = word.transcription;
  fitCardHeading(els.wordText);
  const visual = visualFor(word);
  els.wordEmoji.hidden = !visual;
  const showVisual = Boolean(visual && shouldShowWordHint());
  els.wordEmoji.textContent = showVisual ? visual : visual ? "👁" : "";
  els.wordEmoji.classList.toggle("hint-hidden", Boolean(visual && !showVisual));
  els.wordEmoji.closest?.(".word-card")?.classList.toggle("no-card-visual", !visual);
  els.cardTheme.textContent = word.theme;

  els.translationText.textContent = state.translationVisible
    ? word.translation
    : "Нажми «Показать перевод»";
  const example = exampleFor(word);
  els.wordExample.textContent = state.translationVisible ? example || "" : "";
  els.wordExample.hidden = !state.translationVisible || !example;
  els.speakExampleButton.hidden = els.wordExample.hidden;
  els.translationBox.querySelector("p").textContent = state.translationVisible
    ? "Перевод"
    : "Перевод скрыт";
  els.revealButton.textContent = state.translationVisible ? "Перевод открыт" : "Показать перевод";
  renderCardDictionary(word);
}

function renderCardHeading(title, text) {
  if (!title.replaceChildren) {
    title.textContent = text;
    return;
  }
  title.replaceChildren(...text.split(/(\s+)/).map((token) => {
    if (/^\s*$/.test(token)) return document.createTextNode(token);
    const word = document.createElement("span");
    word.textContent = token;
    return word;
  }));
}

// Keep each word intact using its rendered width, including Safari font metrics.
function fitCardHeading(title) {
  title.style.removeProperty("font-size");
  const width = title.clientWidth;
  if (!width || !title.children.length) return;
  const preferred = parseFloat(window.getComputedStyle(title).fontSize);
  if (!preferred) return;
  const fits = () => [...title.children].every((word) => word.getBoundingClientRect().width <= width - 2);
  if (fits()) return;
  let low = 1;
  let high = preferred;
  while (high - low > 0.25) {
    const mid = (low + high) / 2;
    title.style.fontSize = `${mid}px`;
    if (fits()) low = mid;
    else high = mid;
  }
  title.style.fontSize = `${low.toFixed(2)}px`;
}

function observeCardHeading() {
  const titles = [els.wordText, els.quizWord];
  if ("ResizeObserver" in window) {
    const lastWidths = new WeakMap();
    const observer = new ResizeObserver((entries) => {
      for (const { target, contentRect } of entries) {
        if (lastWidths.get(target) === contentRect.width) continue;
        lastWidths.set(target, contentRect.width);
        window.requestAnimationFrame(() => fitCardHeading(target));
      }
    });
    titles.forEach((title) => observer.observe(title));
  } else {
    window.addEventListener("resize", () => titles.forEach(fitCardHeading));
  }
  document.fonts?.ready.then(() => titles.forEach(fitCardHeading));
}

function shouldShowWordHint() {
  if (state.appSettings.hintMode === "always") return true;
  if (state.appSettings.hintMode === "never") return false;
  return getKnownWordCount() < NOVICE_HINT_WORD_LIMIT;
}

function visualFor(item) {
  const word = item.word?.toLowerCase();
  if (word && VISUAL_HINTS[word]) return VISUAL_HINTS[word];
  if (word && ABSTRACT_PICTURE_WORDS.has(word)) return "";
  if (item.id?.startsWith("stage2-") && CATEGORY_VISUALS.has(item.emoji)) return "";
  if (item.emoji && !BAD_VISUAL_SYMBOLS.has(item.emoji)) return item.emoji;
  return "";
}

function hasConcreteVisual(item) {
  const word = item.word?.toLowerCase();
  return Boolean(word && VISUAL_HINTS[word] && !ABSTRACT_PICTURE_WORDS.has(word));
}

function pictureWordPool() {
  const pictureKeys = new Set();
  return quizTrainingPool().filter((item) => {
    if (!hasConcreteVisual(item)) return false;
    const visual = visualFor(item);
    if (pictureKeys.has(visual)) return false;
    pictureKeys.add(visual);
    return true;
  });
}

function quizTrainingPool() {
  const seen = new Set();
  const target = STAGE_TARGETS[stageIndex()];
  return [...state.words.filter((item, index) => index < target || hasReviewed(state.progress.words[item.id])), ...state.quizzes].filter((item) => {
    if (!item.word || !item.translation) return false;
    const key = `${item.word.toLowerCase()}|${item.translation.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function drawGameItems(key, pool, count = 1, eligible = () => true) {
  let deck = state.gameDecks.get(key);
  if (!deck) {
    deck = { seen: new Set(), last: [] };
    state.gameDecks.set(key, deck);
  }
  const selected = [];
  const order = shuffle(pool);
  const append = (allowRecent) => {
    for (const item of order) {
      if (selected.length >= count) break;
      if (deck.seen.has(item.id) || selected.includes(item) || !eligible(item, selected)) continue;
      if (!allowRecent && deck.last.includes(item.id)) continue;
      selected.push(item);
      deck.seen.add(item.id);
    }
  };
  append(false);
  if (selected.length < count) append(true);
  if (selected.length < count) {
    deck.seen = new Set(selected.map((item) => item.id));
    append(false);
    if (selected.length < count) append(true);
  }
  deck.last = selected.map((item) => item.id);
  return selected;
}

function stagedExercises(items, minimum = 1) {
  const stage = stageIndex() + 1;
  const pool = items.filter((item) => (item.stage || 1) <= stage);
  return pool.length >= minimum ? pool : items;
}

function setFeedback(element, message, status = "neutral") {
  element.textContent = message;
  element.classList.remove("success", "error", "neutral");
  element.classList.add(status);
}

function applyTheme() {
  const mode = state.appSettings.themeMode || "light";
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  const isDark = mode === "dark" || (mode === "auto" && prefersDark);
  document.body.classList.toggle("dark-theme", isDark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isDark ? "#1D1530" : "#F3EEFC");
}

function renderHintControls() {
  document.querySelectorAll(".hint-mode-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.hintMode === state.appSettings.hintMode);
  });

  if (!els.hintNote) return;
  if (state.appSettings.hintMode === "always") {
    els.hintNote.textContent = "Картинки всегда видны рядом со словами.";
  } else if (state.appSettings.hintMode === "never") {
    els.hintNote.textContent = "Картинки скрыты, чтобы тренировать перевод без опоры.";
  } else {
    els.hintNote.textContent = `Картинки видны до ${NOVICE_HINT_WORD_LIMIT} знакомых слов, потом скрываются.`;
  }
}

function reviewCurrentWord(known) {
  const word = currentWord();
  if (!word) return;

  const today = getTodayKey();
  const previousStage = stageIndex();
  const wordProgress = state.progress.words[word.id] || {
    reviews: 0,
    correct: 0,
    mistakes: 0,
    lastReviewed: null,
  };

  wordProgress.reviews += 1;
  wordProgress.correct += known ? 1 : 0;
  wordProgress.mistakes += known ? 0 : 1;
  wordProgress.lastReviewed = today;

  state.progress.words[word.id] = wordProgress;
  updateShortReviews(word.id, known, wordProgress);
  state.progress.xp += known ? 5 : 3;
  state.progress.totalReviews += 1;
  state.progress.daily[today] = (state.progress.daily[today] || 0) + 1;
  updateStreak(today);
  saveProgress();

  chooseNextWord();
  if (previousStage !== stageIndex()) {
    state.quizTopic = "Все";
    state.gameDecks.clear();
    refreshGames();
  }
  renderCard();
  renderStats();
}

function exampleFor(item) {
  return item ? SPEECH_CONTEXTS.get(item.id) || item.example || "" : "";
}

function speakCurrentWord() {
  const word = currentWord();
  if (word) speakText(word.word);
}

function speakCurrentExample() {
  const example = exampleFor(currentWord());
  if (state.translationVisible && example) speakText(example);
}

function speakCurrentQuiz() {
  const quiz = state.currentQuiz;
  if (quiz) speakText(quiz.word);
}

function speakCurrentQuizExample() {
  const example = exampleFor(state.currentQuiz);
  if (state.quizAnswered && example) speakText(example);
}

function renderQuizSpeech() {
  els.speakQuizExampleButton.hidden = !state.quizAnswered || !exampleFor(state.currentQuiz);
}

function speakText(text) {
  if (!("speechSynthesis" in window)) return;

  const latestVoices = readEnglishVoices();
  if (latestVoices.length) state.voices = latestVoices;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const isMaleMode = state.voiceSettings.mode === "male";
  utterance.lang = "en-US";
  utterance.rate = isMaleMode ? 0.82 : 0.9;
  utterance.pitch = isMaleMode ? 0.68 : 1.08;
  utterance.volume = 1;

  const selectedVoice = resolveSelectedVoice();
  if (selectedVoice && canUseExplicitVoice()) utterance.voice = selectedVoice;

  window.speechSynthesis.resume();
  window.speechSynthesis.speak(utterance);

  setTimeout(() => {
    if (!window.speechSynthesis.speaking && !window.speechSynthesis.pending) {
      const fallback = new SpeechSynthesisUtterance(text);
      fallback.lang = "en-GB";
      fallback.rate = 0.88;
      fallback.pitch = isMaleMode ? 0.74 : 1.05;
      fallback.volume = 1;
      window.speechSynthesis.resume();
      window.speechSynthesis.speak(fallback);
    }
  }, 300);
}

function setupVoices() {
  if (!("speechSynthesis" in window)) {
    els.voiceSelect.innerHTML = `<option value="">SpeechSynthesis недоступен</option>`;
    els.voiceSelect.disabled = true;
    els.voiceTestButton.disabled = true;
    els.voiceNote.textContent = "Этот браузер не поддерживает браузерную озвучку.";
    return;
  }

  refreshVoices();
  window.speechSynthesis.onvoiceschanged = refreshVoices;
  [300, 1000, 2000].forEach((delay) => setTimeout(refreshVoices, delay));
}

function refreshVoices() {
  state.voices = readEnglishVoices();

  if (!state.voiceSettings.voiceURI) syncBestVoiceForMode();
  renderVoiceControls();
}

function readEnglishVoices() {
  if (!("speechSynthesis" in window)) return [];

  return window.speechSynthesis
    .getVoices()
    .filter((voice) => voice.lang && voice.lang.toLowerCase().startsWith("en"))
    .sort((a, b) => {
      const aUS = a.lang.toLowerCase().startsWith("en-us") ? 0 : 1;
      const bUS = b.lang.toLowerCase().startsWith("en-us") ? 0 : 1;
      return aUS - bUS || a.name.localeCompare(b.name);
    });
}

function syncBestVoiceForMode() {
  const bestVoice = resolveBestVoiceForMode(state.voiceSettings.mode);
  state.voiceSettings.voiceURI = bestVoice ? bestVoice.voiceURI : "";
  saveVoiceSettings();
}

function renderVoiceControls() {
  document.querySelectorAll(".voice-mode-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.voiceMode === state.voiceSettings.mode);
  });

  const hideVoicePicker = true;
  toggleVoicePicker(els.voiceSelect, hideVoicePicker);
  toggleVoicePicker(els.modalVoiceSelect, hideVoicePicker);
  els.voiceSelect.innerHTML = "";

  if (hideVoicePicker) {
    const note =
      isAndroidLikeDevice()
        ? "Android часто даёт только один системный голос. Женский режим использует системную озвучку; если тишина, проверь Google Speech Services в настройках телефона."
        : "Оставляем два режима: мужской ниже по тону, женский выше и мягче.";
    const option = document.createElement("option");
    option.value = "";
    option.textContent = state.voiceSettings.mode === "male" ? "Мужской режим" : "Женский режим";
    els.voiceSelect.appendChild(option);
    els.voiceSelect.disabled = true;
    if (els.modalVoiceSelect) {
      els.modalVoiceSelect.innerHTML = `<option value="">${option.textContent}</option>`;
      els.modalVoiceSelect.disabled = true;
      els.modalVoiceNote.textContent = note;
    }
    els.voiceNote.textContent = note;
    return;
  }

  if (!state.voices.length) {
    const note =
      "На Android список голосов часто скрыт. Мужской/женский режим всё равно меняет тон озвучки.";
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "Авто: голос браузера";
    els.voiceSelect.appendChild(option);
    els.voiceSelect.disabled = true;
    if (els.modalVoiceSelect) {
      els.modalVoiceSelect.innerHTML = `<option value="">Авто: голос браузера</option>`;
      els.modalVoiceSelect.disabled = true;
      els.modalVoiceNote.textContent = note;
    }
    els.voiceNote.textContent = note;
    return;
  }

  els.voiceSelect.disabled = false;
  if (els.modalVoiceSelect) {
    els.modalVoiceSelect.innerHTML = "";
    els.modalVoiceSelect.disabled = false;
  }
  const visibleVoices = voicesForCurrentMode();
  visibleVoices.forEach((voice) => {
    const option = document.createElement("option");
    option.value = voice.voiceURI;
    option.textContent = `${voice.name} (${voice.lang})${voice.localService ? "" : " · online"}`;
    els.voiceSelect.appendChild(option);
    if (els.modalVoiceSelect) els.modalVoiceSelect.appendChild(option.cloneNode(true));
  });

  const selectedVoice = resolveSelectedVoice();
  els.voiceSelect.value = selectedVoice ? selectedVoice.voiceURI : "";
  if (els.modalVoiceSelect) els.modalVoiceSelect.value = selectedVoice ? selectedVoice.voiceURI : "";
  els.voiceNote.textContent = buildVoiceNote(selectedVoice);
  if (els.modalVoiceNote) els.modalVoiceNote.textContent = els.voiceNote.textContent;
}

function resolveSelectedVoice() {
  if (!state.voices.length) return null;

  const visibleVoices = voicesForCurrentMode();
  const explicit = visibleVoices.find((voice) => voice.voiceURI === state.voiceSettings.voiceURI);
  if (explicit) return explicit;

  return resolveBestVoiceForMode(state.voiceSettings.mode);
}

function resolveBestVoiceForMode(mode) {
  if (!state.voices.length) return null;

  const pool = voicesForCurrentMode(mode);

  if (mode === "male") {
    return findVoiceByHints(pool, MALE_VOICE_HINTS) || pool[0] || null;
  }

  if (mode === "female") {
    return findVoiceByHints(pool, FEMALE_VOICE_HINTS) || pool[0] || null;
  }

  return pool[0] || null;
}

function voicesForCurrentMode(mode = state.voiceSettings.mode) {
  const usVoices = state.voices.filter((voice) => voice.lang.toLowerCase().startsWith("en-us"));
  const base = usVoices.length ? usVoices : state.voices;
  const hints = mode === "female" ? FEMALE_VOICE_HINTS : MALE_VOICE_HINTS;
  const matching = base.filter((voice) => voiceMatchesHints(voice, hints));
  return matching.length ? matching : base;
}

function voiceMatchesHints(voice, hints) {
  const label = `${voice.name} ${voice.voiceURI}`.toLowerCase();
  return hints.some((hint) => label.includes(hint));
}

function findVoiceByHints(voices, hints) {
  return hints.map((hint) => voices.find((voice) => voiceMatchesHints(voice, [hint]))).find(Boolean) || null;
}

function canUseExplicitVoice() {
  return !isAndroidLikeDevice();
}

function isAndroidLikeDevice() {
  const userAgent = navigator.userAgent || "";
  const userAgentPlatform = navigator.userAgentData?.platform || "";
  const platform = navigator.platform || "";
  const isIOS = /iphone|ipad|ipod/i.test(userAgent) || (/mac/i.test(platform) && navigator.maxTouchPoints > 1);
  const isTouch = navigator.maxTouchPoints > 0 || window.matchMedia?.("(pointer: coarse)")?.matches;
  return !isIOS && (/android/i.test(userAgent) || /android/i.test(userAgentPlatform) || (/linux/i.test(platform) && isTouch));
}

function toggleVoicePicker(select, hidden) {
  if (!select) return;
  select.hidden = hidden;
  const label = document.querySelector(`label[for="${select.id}"]`);
  if (label) label.hidden = hidden;
}

function buildVoiceNote(voice) {
  if (!voice) return "Используется голос браузера. Мужской/женский режим меняет тон озвучки.";

  const guessedType = voiceMatchesHints(voice, MALE_VOICE_HINTS)
    ? "похоже на мужской"
    : voiceMatchesHints(voice, FEMALE_VOICE_HINTS)
      ? "похоже на женский"
      : "тип голоса не определён браузером";

  return `${voice.name}: ${guessedType}. Если пол не определяется, режим дополнительно меняет тон.`;
}

function renderStats() {
  const today = getTodayKey();
  const wordValues = Object.values(state.progress.words);
  const known = getKnownWordCount();
  const weak = wordValues.filter((item) => item.mistakes > 0 && item.mistakes >= item.correct).length;
  const todayCount = state.progress.daily[today] || 0;
  const level = Math.max(1, Math.floor(state.progress.xp / 100) + 1);
  const xpIntoLevel = state.progress.xp % 100;
  const nextLevelXp = 100 - xpIntoLevel;

  els.xpValue.textContent = state.progress.xp;
  els.streakValue.textContent = state.progress.streak;
  els.levelValue.textContent = level;
  els.dailyCount.textContent = todayCount;
  els.todayReviewed.textContent = todayCount;
  els.knownWords.textContent = known;
  els.weakWords.textContent = weak;
  els.totalReviewed.textContent = state.progress.totalReviews;
  els.heroLevel.textContent = `Уровень ${level}`;
  els.heroXp.textContent = `${state.progress.xp.toLocaleString("ru-RU")} XP`;
  els.heroStreak.textContent = state.progress.streak;
  els.heroDaily.textContent = `${todayCount}/10`;
  els.heroKnown.textContent = known;
  els.levelProgressBar.style.width = `${xpIntoLevel}%`;
  els.nextLevelText.textContent = `До следующего уровня: ${nextLevelXp === 100 ? 100 : nextLevelXp} XP`;

  renderVocabularyStage(known);
  renderActivityBars();
  renderWeakList();
  renderProfile();
}

function getKnownWordCount() {
  return Object.values(state.progress.words).filter((item) => item.correct > item.mistakes).length;
}

function getVocabularyStage(known) {
  const index = stageIndex(known);
  return { shortTitle: `Этап ${index + 1}`, target: STAGE_TARGETS[index] };
}

function getFavoriteTheme() {
  const counts = {};
  Object.entries(state.progress.words).forEach(([wordId, progress]) => {
    const word = state.words.find((item) => item.id === wordId);
    if (!word || !progress.reviews) return;
    counts[word.theme] = (counts[word.theme] || 0) + progress.reviews;
  });
  const [theme] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0] || [];
  return theme || "—";
}

function renderVocabularyStage(known) {
  const stages = [
    {
      number: 1,
      target: 300,
      icon: "🏕️",
      title: "Этап 1 — Выживание",
      text: "Первые слова для простых бытовых ситуаций: дом, еда, семья, числа, цвета и короткие фразы.",
      reward: "Награда: уверенный старт и открытие более широких повседневных тем.",
    },
    {
      number: 2,
      target: 600,
      icon: "✈️",
      title: "Этап 2 — Туризм",
      text: "Словарь расширяется: путешествия, город, школа, транспорт, эмоции, вопросы и полезные действия.",
      reward: "Награда: больше игровых тем, фраз и заданий без постоянных визуальных подсказок.",
    },
    {
      number: 3,
      target: 1000,
      icon: "💬",
      title: "Этап 3 — Общение",
      text: "Крепкая beginner-база для чтения, поездок, разговорной практики и уверенного движения дальше.",
      reward: "Награда: цель EnglishFlow достигнута — 1000 слов активного словаря.",
    },
    {
      number: 4,
      target: 1500,
      icon: "🚀",
      title: "Этап 4 — Свободный английский",
      text: "Большой запас частых слов для уверенного чтения, поездок, бытовых диалогов и самостоятельной практики.",
      reward: "Награда: EnglishFlow Journey завершён — можно переходить к более живым диалогам и сложным темам.",
    },
  ];
  const currentStage = stages[stageIndex(known)];
  const previousTarget = stages[currentStage.number - 2]?.target || 0;
  const stageSpan = currentStage.target - previousTarget;
  const stageKnown = Math.max(0, known - previousTarget);
  const stagePercent = Math.min(100, Math.round((stageKnown / stageSpan) * 100));
  const remaining = Math.max(0, currentStage.target - known);

  els.stageIcon.textContent = currentStage.icon;
  els.stageTitle.textContent = currentStage.title;
  els.stageText.textContent = currentStage.text;
  els.heroStageTitle.textContent = currentStage.title;
  document.getElementById("heroStageIcon").setAttribute("href", ["#ef-tent", "#ef-plane", "#ef-chat", "#ef-rocket"][currentStage.number - 1]);
  document.getElementById("homeHeading").textContent = ["Начнём учиться!", "Продолжим учиться?", "Пора заговорить!", "Английский без границ!"][currentStage.number - 1];
  const heroPercent = Math.min(100, Math.round(100 * known / currentStage.target));
  document.getElementById("heroStagePercent").textContent = `${heroPercent}%`;
  document.getElementById("heroStageBar").style.width = `${heroPercent}%`;
  els.heroStageWords.textContent = `${known} / ${currentStage.target} слов`;
  els.stageWordCount.textContent = `${Math.min(stageSpan, stageKnown)} / ${stageSpan} слов на этапе`;
  els.stagePercent.textContent = `${stagePercent}%`;
  els.stageProgressBar.style.width = `${stagePercent}%`;
  els.stageRemaining.textContent = remaining
    ? `Осталось ${remaining} слов до следующего этапа`
    : "Этап завершён";
  els.stageReward.textContent = currentStage.reward;
  document.querySelectorAll(".stage-step").forEach((step) => {
    const stageNumber = Number(step.dataset.stageStep);
    const stage = stages[stageNumber - 1];
    step.classList.toggle("active", stageNumber === currentStage.number);
    step.classList.toggle("done", known >= stage.target);
  });
  maybeCelebrateCompletedStage(known, stages);
}

function maybeCelebrateCompletedStage(known, stages) {
  const completed = stages.filter((stage) => known >= stage.target);
  if (!completed.length) return;

  const celebrated = loadCelebratedStages();
  const freshStage = completed.find((stage) => !celebrated.includes(stage.number));
  if (!freshStage) return;

  celebrated.push(freshStage.number);
  saveCelebratedStages(celebrated);
  showStageCelebration(freshStage);
}

function showStageCelebration(stage) {
  els.celebrationTitle.textContent = `${stage.title} пройден`;
  els.celebrationText.textContent = stage.number < STAGE_TARGETS.length
    ? `${stage.reward} Следующий рубеж уже открыт.`
    : `${stage.reward} Повторение слов остаётся доступным.`;
  els.stageCelebration.hidden = false;
  window.setTimeout(() => els.stageCelebration.classList.add("show"), 20);
}

function hideStageCelebration() {
  els.stageCelebration.classList.remove("show");
  window.setTimeout(() => {
    els.stageCelebration.hidden = true;
  }, 220);
}

function loadCelebratedStages() {
  try {
    return JSON.parse(localStorage.getItem(CELEBRATED_STAGES_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveCelebratedStages(stages) {
  localStorage.setItem(CELEBRATED_STAGES_KEY, JSON.stringify(stages));
}

function renderThemes() {
  const counts = state.words.reduce((acc, word) => {
    acc[word.theme] = (acc[word.theme] || 0) + 1;
    return acc;
  }, {});

  els.themeList.innerHTML = Object.entries(counts)
    .map(([theme, count]) => `<div class="theme-pill"><span>${theme}</span><strong>${count}</strong></div>`)
    .join("");
}

function renderDialogues() {
  els.dialogueScenarios.innerHTML = state.dialogues
    .map((item) => `<div class="scenario-pill"><span>${item.title}</span><strong>${item.level}</strong></div>`)
    .join("");
}

function renderQuizTopics() {
  const topics = ["Все", ...new Set(quizTrainingPool().map((item) => item.theme))];
  els.quizTopicList.innerHTML = topics
    .map(
      (topic) =>
        `<button class="quiz-topic${topic === state.quizTopic ? " active" : ""}" data-quiz-topic="${topic}" type="button">${topic}</button>`,
    )
    .join("");

  els.quizTopicList.querySelectorAll(".quiz-topic").forEach((button) => {
    button.addEventListener("click", () => {
      state.quizTopic = button.dataset.quizTopic;
      chooseNextQuiz();
      renderQuizTopics();
      renderQuiz();
    });
  });
}

function chooseNextQuiz() {
  const results = filteredQuizzes();
  const pool = results.length ? results : quizTrainingPool();
  if (!pool.length) return;
  [state.currentQuiz] = drawGameItems(`quiz:${state.quizTopic}`, pool);
  state.quizAnswered = false;
}

function filteredQuizzes() {
  const pool = quizTrainingPool();
  if (state.quizTopic === "Все") return pool;
  return pool.filter((item) => item.theme === state.quizTopic);
}

function renderQuiz() {
  if (!state.currentQuiz) return;
  const options = buildQuizOptions(state.currentQuiz);
  const quizVisual = shouldShowWordHint() ? visualFor(state.currentQuiz) : "";
  renderCardHeading(els.quizWord, state.currentQuiz.word);
  els.quizTheme.textContent = state.currentQuiz.theme;
  els.quizEmoji.textContent = quizVisual;
  els.quizEmoji.classList.toggle("no-visual", !quizVisual);
  fitCardHeading(els.quizWord);
  setFeedback(els.quizFeedback, "Выбери правильный перевод.");
  renderAnswerOptions(els.quizOptions, "quiz-option", "answer", options, handleQuizAnswer);

  renderQuizSpeech();
  renderQuizStats();
}

function buildQuizOptions(quiz) {
  const ambiguous = new Set([...state.words, ...state.quizzes]
    .filter((item) => item.word.toLowerCase() === quiz.word.toLowerCase())
    .flatMap((item) => translationKeys(item.translation)));
  const pool = quizTrainingPool();
  const distractors = [...new Set([
    ...shuffle(pool), ...shuffle(state.words),
  ].filter((item) => !translationKeys(item.translation).some((key) => ambiguous.has(key)))
    .map((item) => item.translation))].slice(0, 3);
  return shuffle([quiz.translation, ...distractors]);
}

function translationKeys(text) {
  return text.toLowerCase().replaceAll("ё", "е").split("/").map((part) => part.trim());
}

function renderAnswerOptions(container, cssClass, answerKey, options, handleAnswer) {
  container.textContent = "";
  for (const option of options) {
    const button = document.createElement("button");
    button.className = cssClass;
    button.type = "button";
    button.dataset[answerKey] = option;
    button.textContent = option;
    button.addEventListener("click", () => handleAnswer(button));
    container.appendChild(button);
  }
}

function handleQuizAnswer(button) {
  if (state.quizAnswered || !state.currentQuiz) return;
  state.quizAnswered = true;
  renderQuizSpeech();

  const isCorrect = button.dataset.answer === state.currentQuiz.translation;
  button.classList.add(isCorrect ? "correct" : "wrong");

  els.quizOptions.querySelectorAll(".quiz-option").forEach((optionButton) => {
    optionButton.disabled = true;
    if (optionButton.dataset.answer === state.currentQuiz.translation) {
      optionButton.classList.add("correct");
    }
  });

  if (isCorrect) {
    state.quizStats.correct += 1;
    state.quizStats.streak += 1;
    state.progress.xp += 10;
    state.progress.gamesPlayed = (state.progress.gamesPlayed || 0) + 1;
    setFeedback(els.quizFeedback, `Верно: ${state.currentQuiz.word} — ${state.currentQuiz.translation}. +10 XP`, "success");
  } else {
    state.quizStats.wrong += 1;
    state.quizStats.streak = 0;
    state.progress.xp += 2;
    state.progress.gamesPlayed = (state.progress.gamesPlayed || 0) + 1;
    setFeedback(els.quizFeedback, `Почти. Правильно: ${state.currentQuiz.translation}. +2 XP за попытку`, "error");
  }

  state.progress.totalReviews += 1;
  state.progress.daily[getTodayKey()] = (state.progress.daily[getTodayKey()] || 0) + 1;
  updateStreak(getTodayKey());
  saveProgress();
  renderQuizStats();
  renderStats();
}

function renderQuizStats() {
  els.quizCorrect.textContent = state.quizStats.correct;
  els.quizWrong.textContent = state.quizStats.wrong;
  els.quizStreak.textContent = state.quizStats.streak;
}

function chooseNextSentence() {
  if (!state.sentences.length) return;
  [state.currentSentence] = drawGameItems("sentence", stagedExercises(state.sentences));
  state.sentenceAnswer = [];
  state.sentenceBank = shuffle([...state.currentSentence.words]);
  state.sentenceSolved = false;
}

function renderSentence() {
  if (!state.currentSentence) return;

  const punctuation = state.currentSentence.type === "Вопрос" ? "?" : ".";
  els.sentenceTranslation.textContent = `${state.currentSentence.translation}${punctuation}`;
  setFeedback(els.sentenceFeedback, "Собери английскую фразу в правильном порядке.");
  els.sentenceBuild.innerHTML = state.sentenceAnswer.length
    ? state.sentenceAnswer
        .map((word, index) => `<button class="word-chip" data-answer-index="${index}" type="button">${word}</button>`)
        .join("")
    : `<span class="voice-note">Нажимай слова снизу.</span>`;
  els.sentenceBank.innerHTML = state.sentenceBank
    .map((word, index) => `<button class="word-chip" data-bank-index="${index}" type="button">${word}</button>`)
    .join("");

  els.sentenceBuild.querySelectorAll(".word-chip[data-answer-index]").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.answerIndex);
      const [word] = state.sentenceAnswer.splice(index, 1);
      state.sentenceBank.push(word);
      renderSentence();
    });
  });

  els.sentenceBank.querySelectorAll(".word-chip[data-bank-index]").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.bankIndex);
      const [word] = state.sentenceBank.splice(index, 1);
      state.sentenceAnswer.push(word);
      renderSentence();
    });
  });
}

function checkSentenceAnswer() {
  if (!state.currentSentence) return;
  if (state.sentenceSolved) {
    setFeedback(els.sentenceFeedback, "Это предложение уже засчитано. Нажми «Следующая».");
    return;
  }
  const answer = state.sentenceAnswer.join(" ");
  const correct = state.currentSentence.sentence;
  const isCorrect = answer === correct;

  if (isCorrect) {
    state.sentenceSolved = true;
    state.progress.xp += 12;
    state.progress.gamesPlayed = (state.progress.gamesPlayed || 0) + 1;
    state.progress.totalReviews += 1;
    state.progress.daily[getTodayKey()] = (state.progress.daily[getTodayKey()] || 0) + 1;
    updateStreak(getTodayKey());
    saveProgress();
    renderStats();
    setFeedback(els.sentenceFeedback, `Верно: ${correct}. +12 XP`, "success");
  } else {
    setFeedback(els.sentenceFeedback, `Пока нет. Правильно: ${correct}.`, "error");
  }
}

function pairTrainingPool() {
  const exercises = stagedExercises(state.pairs, 6);
  const visuals = pictureWordPool();
  const vocabulary = quizTrainingPool();
  const keys = new Map(vocabulary.map((item) => [`${item.word}|${item.translation}`, item]));
  const curated = exercises.filter((item) => keys.has(`${item.word}|${item.translation}`));
  const dictionaryIds = new Set(state.words.map((item) => item.id));
  const pool = [...new Map([...curated, ...visuals, ...vocabulary.filter((item) => dictionaryIds.has(item.id))]
    .map((item) => [`${item.word}|${item.translation}`, item])).values()];
  return pool.length ? pool : exercises;
}

function chooseNextPairs() {
  state.currentPairs = drawGameItems("pairs", pairTrainingPool(), 6,
    (item, selected) => !selected.some((other) => other.word === item.word || other.translation === item.translation));
  state.pairWordsOrder = shuffle([...state.currentPairs]);
  state.pairsMessage = "";
  state.pairsFeedbackStatus = "neutral";
  state.selectedPairImage = null;
  state.selectedPairWord = null;
  state.matchedPairs = new Set();
}

function renderPairs() {
  if (!state.currentPairs.length) return;

  const images = state.currentPairs;
  const words = state.pairWordsOrder;

  els.pairImages.innerHTML = images
    .map(
      (item) =>
        `<button class="pair-card${pairClass(item.id, "image")}" data-pair-image="${item.id}" type="button">${hasConcreteVisual(item) ? `<strong aria-hidden="true">${visualFor(item)}</strong>` : ""}<span>${item.translation}</span></button>`,
    )
    .join("");
  els.pairWords.innerHTML = words
    .map(
      (item) =>
        `<button class="pair-word${pairClass(item.id, "word")}" data-pair-word="${item.id}" type="button">${item.word}</button>`,
    )
    .join("");

  els.pairImages.querySelectorAll(".pair-card").forEach((button) => {
    button.addEventListener("click", () => selectPairImage(button.dataset.pairImage));
  });
  els.pairWords.querySelectorAll(".pair-word").forEach((button) => {
    button.addEventListener("click", () => selectPairWord(button.dataset.pairWord));
  });

  const matchedCount = state.matchedPairs.size;
  const pairsMessage =
    state.pairsMessage ||
    (matchedCount === state.currentPairs.length
      ? `Набор готов. +${matchedCount * 4} XP`
      : `Найдено пар: ${matchedCount}/${state.currentPairs.length}`);
  const pairsStatus = state.pairsMessage
    ? state.pairsFeedbackStatus
    : matchedCount === state.currentPairs.length
      ? "success"
      : "neutral";
  setFeedback(els.pairsFeedback, pairsMessage, pairsStatus);
}

function chooseNextBlank() {
  if (!state.blanks.length) return;
  [state.currentBlank] = drawGameItems("blank", stagedExercises(state.blanks));
  state.blankAnswered = false;
}

function renderBlank() {
  if (!state.currentBlank) return;

  els.blankTheme.textContent = state.currentBlank.theme;
  els.blankTemplate.textContent = state.currentBlank.template;
  els.blankTranslation.textContent = state.currentBlank.translation;
  setFeedback(els.blankFeedback, "Выбери слово для пропуска.");
  renderAnswerOptions(els.blankOptions, "blank-option", "blankAnswer", shuffle(state.currentBlank.options), handleBlankAnswer);
}

function renderInstallCard() {
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  if (isStandalone) {
    els.installText.textContent = "Приложение уже открыто как установленная PWA.";
    els.installButton.hidden = true;
    return;
  }

  if (state.deferredInstallPrompt) {
    els.installText.textContent = "Можно установить EnglishFlow как отдельное приложение.";
    els.installButton.hidden = false;
    return;
  }

  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (isIOS) {
    els.installText.textContent = "iPhone: нажми «Поделиться», затем «На экран Домой».";
  } else {
    els.installText.textContent = "Android/Chrome: открой меню браузера и выбери «Установить приложение» или «Добавить на главный экран».";
  }
  els.installButton.hidden = true;
}

function handleBlankAnswer(button) {
  if (state.blankAnswered || !state.currentBlank) return;
  state.blankAnswered = true;

  const isCorrect = button.dataset.blankAnswer === state.currentBlank.answer;
  button.classList.add(isCorrect ? "correct" : "wrong");

  els.blankOptions.querySelectorAll(".blank-option").forEach((optionButton) => {
    optionButton.disabled = true;
    if (optionButton.dataset.blankAnswer === state.currentBlank.answer) {
      optionButton.classList.add("correct");
    }
  });

  if (isCorrect) {
    state.progress.xp += 8;
    state.progress.gamesPlayed = (state.progress.gamesPlayed || 0) + 1;
    setFeedback(els.blankFeedback, `Верно: ${state.currentBlank.template.replace("___", state.currentBlank.answer)}. +8 XP`, "success");
  } else {
    state.progress.xp += 2;
    state.progress.gamesPlayed = (state.progress.gamesPlayed || 0) + 1;
    setFeedback(els.blankFeedback, `Почти. Правильно: ${state.currentBlank.answer}. +2 XP`, "error");
  }

  state.progress.totalReviews += 1;
  state.progress.daily[getTodayKey()] = (state.progress.daily[getTodayKey()] || 0) + 1;
  updateStreak(getTodayKey());
  saveProgress();
  renderStats();
}

function chooseNextPicture() {
  const pool = pictureWordPool();
  if (!pool.length) return;
  [state.currentPicture] = drawGameItems("picture", pool);
  state.pictureAnswered = false;
}

function renderPicture() {
  if (!state.currentPicture) return;

  const options = buildWordOptions(state.currentPicture);
  els.pictureTheme.textContent = state.currentPicture.theme;
  els.picturePrompt.textContent = visualFor(state.currentPicture);
  setFeedback(els.pictureFeedback, "Выбери английское слово.");
  renderAnswerOptions(els.pictureOptions, "quiz-option", "pictureAnswer", options, handlePictureAnswer);
}

function buildWordOptions(target) {
  const translations = new Set(translationKeys(target.translation));
  const distractors = [...new Set([
    ...shuffle(pictureWordPool()), ...shuffle(quizTrainingPool()),
  ].filter((item) => item.word !== target.word && !translationKeys(item.translation).some((key) => translations.has(key)) && visualFor(item) !== visualFor(target))
    .map((item) => item.word))].slice(0, 3);
  return shuffle([target.word, ...distractors]);
}

function handlePictureAnswer(button) {
  if (state.pictureAnswered || !state.currentPicture) return;
  state.pictureAnswered = true;

  const isCorrect = button.dataset.pictureAnswer === state.currentPicture.word;
  button.classList.add(isCorrect ? "correct" : "wrong");

  els.pictureOptions.querySelectorAll(".quiz-option").forEach((optionButton) => {
    optionButton.disabled = true;
    if (optionButton.dataset.pictureAnswer === state.currentPicture.word) {
      optionButton.classList.add("correct");
    }
  });

  if (isCorrect) {
    addStudyProgress(9);
    setFeedback(els.pictureFeedback, `Верно: ${visualFor(state.currentPicture)} — ${state.currentPicture.word}. +9 XP`, "success");
  } else {
    addStudyProgress(2);
    setFeedback(els.pictureFeedback, `Почти. Правильно: ${state.currentPicture.word}. +2 XP`, "error");
  }
}

function chooseNextWordBuild() {
  const pool = pictureWordPool().filter((item) => /^[a-z]{3,8}$/.test(item.word));
  if (!pool.length) return;
  [state.currentWordBuild] = drawGameItems("word-build", pool);
  state.wordBuildAnswer = [];
  state.wordBuildBank = shuffle(state.currentWordBuild.word.split(""));
  state.wordBuildSolved = false;
}

function renderWordBuild() {
  if (!state.currentWordBuild) return;

  const targetLength = state.currentWordBuild.word.length;
  els.wordBuildTheme.textContent = state.currentWordBuild.theme;
  els.wordBuildPrompt.textContent = visualFor(state.currentWordBuild);
  setFeedback(els.wordBuildFeedback, "Собери слово из букв.");
  els.letterSlots.innerHTML = Array.from({ length: targetLength }, (_, index) => {
    const letter = state.wordBuildAnswer[index] || "";
    return `<button class="letter-slot${letter ? " filled" : ""}" data-letter-slot="${index}" type="button">${letter}</button>`;
  }).join("");
  els.letterBank.innerHTML = state.wordBuildBank
    .map((letter, index) => `<button class="letter-chip" data-letter-index="${index}" type="button">${letter}</button>`)
    .join("");

  els.letterSlots.querySelectorAll(".letter-slot[data-letter-slot]").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.letterSlot);
      const [letter] = state.wordBuildAnswer.splice(index, 1);
      if (letter) state.wordBuildBank.push(letter);
      renderWordBuild();
    });
  });

  els.letterBank.querySelectorAll(".letter-chip[data-letter-index]").forEach((button) => {
    button.addEventListener("click", () => {
      if (state.wordBuildAnswer.length >= targetLength) return;
      const index = Number(button.dataset.letterIndex);
      const [letter] = state.wordBuildBank.splice(index, 1);
      state.wordBuildAnswer.push(letter);
      renderWordBuild();
    });
  });
}

function checkWordBuildAnswer() {
  if (!state.currentWordBuild) return;
  if (state.wordBuildSolved) {
    setFeedback(els.wordBuildFeedback, "Это слово уже засчитано. Нажми «Следующее».");
    return;
  }

  const answer = state.wordBuildAnswer.join("");
  const correct = state.currentWordBuild.word;

  if (answer === correct) {
    state.wordBuildSolved = true;
    addStudyProgress(11);
    setFeedback(els.wordBuildFeedback, `Верно: ${correct}. +11 XP`, "success");
  } else if (answer.length < correct.length) {
    setFeedback(els.wordBuildFeedback, "Добавь все буквы, потом проверь.");
  } else {
    setFeedback(els.wordBuildFeedback, `Пока нет. Правильно: ${correct}.`, "error");
  }
}

function addStudyProgress(xp) {
  state.progress.xp += xp;
  state.progress.gamesPlayed = (state.progress.gamesPlayed || 0) + 1;
  state.progress.totalReviews += 1;
  state.progress.daily[getTodayKey()] = (state.progress.daily[getTodayKey()] || 0) + 1;
  updateStreak(getTodayKey());
  saveProgress();
  renderStats();
}

function pairClass(id, type) {
  if (state.matchedPairs.has(id)) return " matched";
  if (type === "image" && state.selectedPairImage === id) return " selected";
  if (type === "word" && state.selectedPairWord === id) return " selected";
  return "";
}

function selectPairImage(id) {
  if (state.matchedPairs.has(id)) return;
  state.selectedPairImage = id;
  checkPairSelection();
  renderPairs();
}

function selectPairWord(id) {
  if (state.matchedPairs.has(id)) return;
  state.selectedPairWord = id;
  checkPairSelection();
  renderPairs();
}

function checkPairSelection() {
  if (!state.selectedPairImage || !state.selectedPairWord) return;

  if (state.selectedPairImage === state.selectedPairWord) {
    state.matchedPairs.add(state.selectedPairImage);
    const pair = state.currentPairs.find((item) => item.id === state.selectedPairImage);
    state.pairsMessage = pair ? `Верно: ${pair.translation} — ${pair.word}. +4 XP` : "Верно. +4 XP";
    state.pairsFeedbackStatus = "success";
    state.progress.xp += 4;
    state.progress.gamesPlayed = (state.progress.gamesPlayed || 0) + 1;
    state.progress.totalReviews += 1;
    state.progress.daily[getTodayKey()] = (state.progress.daily[getTodayKey()] || 0) + 1;
    updateStreak(getTodayKey());
    saveProgress();
    renderStats();
  } else {
    state.pairsMessage = "Не пара. Попробуй ещё раз.";
    state.pairsFeedbackStatus = "error";
  }

  state.selectedPairImage = null;
  state.selectedPairWord = null;
}

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function renderActivityBars() {
  const days = Array.from({ length: 7 }, (_, offset) => {
    const date = new Date(Date.now() - (6 - offset) * DAY_MS);
    const key = toDateKey(date);
    return { key, label: date.toLocaleDateString("ru-RU", { weekday: "short" }) };
  });

  const max = Math.max(10, ...days.map((day) => state.progress.daily[day.key] || 0));
  els.activityBars.innerHTML = days
    .map((day) => {
      const count = state.progress.daily[day.key] || 0;
      const height = Math.max(10, Math.round((count / max) * 120));
      return `<div class="activity-bar"><span style="height:${height}px"></span><strong>${count}</strong><small>${day.label}</small></div>`;
    })
    .join("");
}

function renderWeakList() {
  const weakWords = state.words
    .map((word) => ({ word, progress: state.progress.words[word.id] }))
    .filter((item) => item.progress && item.progress.mistakes > 0)
    .sort((a, b) => b.progress.mistakes - a.progress.mistakes)
    .slice(0, 8);

  if (!weakWords.length) {
    els.weakList.innerHTML = `<div class="weak-pill"><span>Пока нет слабых слов</span><strong>0</strong></div>`;
    return;
  }

  els.weakList.innerHTML = weakWords
    .map(
      (item) =>
        `<div class="weak-pill"><span>${item.word.word} — ${item.word.translation}</span><strong>${item.progress.mistakes}</strong></div>`,
    )
    .join("");
}

function updateStreak(today) {
  const last = state.progress.lastStudyDate;
  if (last === today) return;

  const yesterday = toDateKey(new Date(Date.now() - DAY_MS));
  state.progress.streak = last === yesterday ? state.progress.streak + 1 : 1;
  state.progress.bestStreak = Math.max(state.progress.bestStreak, state.progress.streak);
  state.progress.lastStudyDate = today;
}

function loadProgress() {
  return normalizeProgress(initialProfile.progress);
}

function normalizeProgress(progress = {}) {
  const defaults = {
    xp: 0,
    streak: 0,
    bestStreak: 0,
    totalReviews: 0,
    gamesPlayed: 0,
    lastStudyDate: null,
    daily: {},
    words: {},
  };

  return { ...defaults, ...(progress || {}) };
}

function saveProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
  saveCurrentProfile();
}

function loadVoiceSettings() {
  return normalizeVoiceSettings(initialProfile.voiceSettings);
}

function normalizeVoiceSettings(settings = {}) {
  const defaults = {
    mode: "male",
    voiceURI: "",
  };

  const saved = { ...defaults, ...(settings || {}) };
  if (!["male", "female"].includes(saved.mode)) saved.mode = "male";
  return saved;
}

function loadAppSettings() {
  return normalizeAppSettings(initialProfile.appSettings);
}

function normalizeAppSettings(settings = {}) {
  const defaults = {
    hintMode: "novice",
    themeMode: "light",
  };

  const saved = { ...defaults, ...(settings || {}) };
  if (!["always", "novice", "never"].includes(saved.hintMode)) saved.hintMode = "novice";
  if (!["light", "dark", "auto"].includes(saved.themeMode)) saved.themeMode = "light";
  return saved;
}

function saveAppSettings() {
  localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(state.appSettings));
  saveCurrentProfile();
}

function saveVoiceSettings() {
  localStorage.setItem(VOICE_SETTINGS_KEY, JSON.stringify(state.voiceSettings));
  saveCurrentProfile();
}

function loadActiveProfile() {
  const profiles = ensureProfiles();
  const activeId = localStorage.getItem(ACTIVE_PROFILE_KEY) || profiles[0].id;
  const profile = profiles.find((item) => item.id === activeId) || profiles[0];
  localStorage.setItem(ACTIVE_PROFILE_KEY, profile.id);
  return normalizeProfile(profile);
}

function ensureProfiles() {
  const profiles = loadProfiles();
  if (profiles.length) return profiles;

  const profile = createProfileRecord("Мой профиль", {
    progress: readLegacyJson(STORAGE_KEY, {}),
    voiceSettings: readLegacyJson(VOICE_SETTINGS_KEY, {}),
    appSettings: readLegacyJson(APP_SETTINGS_KEY, {}),
  });
  saveProfiles([profile]);
  localStorage.setItem(ACTIVE_PROFILE_KEY, profile.id);
  return [profile];
}

function loadProfiles() {
  try {
    const profiles = JSON.parse(localStorage.getItem(PROFILES_KEY) || "[]");
    return Array.isArray(profiles) ? profiles.map(normalizeProfile) : [];
  } catch {
    return [];
  }
}

function saveProfiles(profiles) {
  localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles.map(normalizeProfile)));
}

function createProfileRecord(name, data = {}) {
  return normalizeProfile({
    id: `profile-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    name,
    avatar: "🙂",
    ...data,
  });
}

function normalizeProfile(profile) {
  return {
    ...profile,
    id: profile.id || `profile-${Date.now()}`,
    name: profile.name || "Мой профиль",
    avatar: profile.avatar || "🙂",
    progress: normalizeProgress(profile.progress),
    voiceSettings: normalizeVoiceSettings(profile.voiceSettings),
    appSettings: normalizeAppSettings(profile.appSettings),
  };
}

function saveCurrentProfile() {
  if (!state?.profile) return;
  const profiles = loadProfiles();
  const current = normalizeProfile({
    ...state.profile,
    progress: state.progress,
    voiceSettings: state.voiceSettings,
    appSettings: state.appSettings,
  });
  const index = profiles.findIndex((profile) => profile.id === current.id);
  if (index >= 0) profiles[index] = current;
  else profiles.push(current);
  state.profile = current;
  saveProfiles(profiles);
}

function readLegacyJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
}

function getTodayKey() {
  return toDateKey(new Date());
}

function toDateKey(date) {
  return date.toISOString().slice(0, 10);
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker.register("sw.js").catch((error) => {
    console.warn("Service worker registration failed", error);
  });
}

function hideSplashScreen() {
  if (!els.splashScreen) return;
  els.splashScreen.classList.add("hide");
  els.splashScreen.setAttribute("inert", "");
  window.setTimeout(() => { els.splashScreen.hidden = true; }, 135);
}
