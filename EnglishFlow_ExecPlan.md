# Build EnglishFlow PWA Phase 1

This ExecPlan is a living document. The sections `Progress`, `Surprises & Discoveries`, `Decision Log`, and `Outcomes & Retrospective` must be kept up to date as work proceeds.

This repository contains `PLANS.md`, and this document must be maintained according to its requirements.

## Purpose / Big Picture

EnglishFlow should become an installable web app for one learner who studies English for 15 to 30 minutes per day. After Phase 1, the user can open the app, navigate between the main sections, study word cards, hear English pronunciation through the browser, mark whether they knew a word, and keep progress locally. The app should run locally for review now and later be deployable to static hosting so it works from a phone without the MacBook staying open.

## Progress

- [x] (2026-12-20) Подготовлен локальный кандидат v46 для полноэкранной тренировки словаря; рабочий сайт не обновлён.
- [x] (2026-06-04 12:21Z) Read `TZ_EnglishFlow_PWA.md` and `PLANS.md`.
- [x] (2026-06-04 12:21Z) Updated the technical specification to use OpenAI API instead of Claude API and to require a server-side proxy for secrets.
- [x] (2026-06-04 12:21Z) Added `AGENTS.md` with project rules, security decisions, and design direction.
- [x] (2026-06-04 12:21Z) Create the static PWA file structure.
- [x] (2026-06-04 12:21Z) Implement the Phase 1 card-learning experience.
- [x] (2026-06-04 12:21Z) Add the first 100 words in `data/words.json`.
- [x] (2026-06-04 12:21Z) Run a local server and verify the app in a browser.
- [x] (2026-06-04 12:21Z) Add local voice selection settings for browser speech synthesis.
- [x] (2026-06-04 12:21Z) Remove Auto voice mode and filter voice dropdown by male/female preference where browser voice names allow it.
- [x] (2026-06-04 12:21Z) Add the first working game, "Guess the translation", with Minecraft, car, travel, and base vocabulary.
- [x] (2026-06-04 12:21Z) Add sentence-building data and a working "Build the sentence" game.
- [x] (2026-06-04 12:21Z) Add fill-in-the-blank data and a working "Fill the blank" game.
- [x] (2026-06-04 12:21Z) Add picture/word matching data and a working tap-pairs game.
- [x] (2026-06-04 14:23Z) Prepare deployment files: README, deployment guide, `.gitignore`, and `.nojekyll`.
- [x] (2026-06-04 14:23Z) Initialize local Git repository, commit the MVP, and push `main` to `https://github.com/stealtva-byte/EnglishFlow_PWA.git`.
- [x] (2026-06-04 14:40Z) Add in-app phone install guidance and PNG PWA icons for mobile home screens.

## Surprises & Discoveries

- Observation: The repository initially contained only the technical specification and the execution-plan rules, so the app is being built from scratch.
  Evidence: `rg --files` returned `TZ_EnglishFlow_PWA.md` and `PLANS.md` before implementation began.

- Observation: The workspace is not yet a Git repository.
  Evidence: `git status --short` returned `fatal: not a git repository (or any of the parent directories): .git`.

- Observation: A cache-first service worker made CSS updates hard to see during local testing.
  Evidence: the mobile viewport initially kept the older one-column stats layout after CSS had changed. The service worker was changed to network-first with cache fallback and the asset version was bumped.

- Observation: The local browser exposed many English browser voices but did not provide an explicit gender field.
  Evidence: browser verification found 47 English voices, and the app inferred likely male/female matches from voice names such as Fred and Samantha.

- Observation: Voice filtering can only be as accurate as browser voice names.
  Evidence: the local browser did not expose a gender property, but after filtering, the male list contained Fred and the female list contained Samantha.

- Observation: Wordwall-style matching is useful as a mechanic reference for children, but the project should use its own vocabulary and layout.
  Evidence: the referenced Wordwall page is a body-parts activity; EnglishFlow now implements its own tap-pairs activity with body, Minecraft, car, travel, and food items.

- Observation: The local `gh` command is not installed and the GitHub browser session is not signed in, but Git credentials are available for HTTPS push.
  Evidence: `gh auth status` returned `command not found`, GitHub web redirected to login, and `git push -u origin main` succeeded.

- Observation: The available GitHub credential can push code but cannot create or update workflow files.
  Evidence: pushing `.github/workflows/pages.yml` was rejected because the token lacks `workflow` scope. The workflow commit was removed locally, leaving `main` aligned with `origin/main`.

- Observation: The first PWA manifest used only an SVG icon.
  Evidence: `manifest.json` listed `icons/icon.svg` only. PNG icons were added for broader mobile home-screen compatibility.

## Decision Log

- Decision: Use OpenAI API instead of Claude API for future AI feedback and dialogues.
  Rationale: The user asked to adapt the Claude-authored specification to OpenAI, and OpenAI gives a clean path for text feedback, dialogue, transcription, and speech generation.
  Date/Author: 2026-06-04 / Codex

- Decision: Use `gpt-5-mini` for pronunciation feedback and dialogues, with `gpt-5` reserved as an optional higher-quality tutor mode.
  Rationale: The user preferred quality over the cheapest option, while still keeping the app affordable for personal daily use.
  Date/Author: 2026-06-04 / Codex

- Decision: Keep API keys out of the frontend and require a server-side proxy.
  Rationale: A GitHub Pages PWA is public static code; any key shipped in frontend files can be copied by anyone who opens the app.
  Date/Author: 2026-06-04 / Codex

- Decision: Start with a Neuform-inspired but calmer light learning console design.
  Rationale: Neuform is a good reference for polished cards and navigation, but a daily learning app needs clearer hierarchy and less visual strain.
  Date/Author: 2026-06-04 / Codex

- Decision: Use a network-first service worker strategy for fetched assets.
  Rationale: This keeps offline fallback while allowing future deployed updates to reach the user faster than a strict cache-first strategy.
  Date/Author: 2026-06-04 / Codex

- Decision: Keep progress local-only without registration for the first usable version.
  Rationale: The user wants to share the app with family and a small group, and each person's browser/PWA can safely keep separate local progress. Account sync can be added later without blocking the current product.
  Date/Author: 2026-06-04 / Codex

- Decision: Add user-selectable browser voices before OpenAI TTS.
  Rationale: Browser voices are free and already differ by device; letting each person choose a pleasant available voice solves the immediate quality issue without adding API cost.
  Date/Author: 2026-06-04 / Codex

- Decision: Remove the Auto voice mode.
  Rationale: The user preferred a simpler choice between male and female voices, and Auto added ambiguity without much value.
  Date/Author: 2026-06-04 / Codex

- Decision: Add Minecraft, car, and travel vocabulary to the first game.
  Rationale: The user requested motivating themes for his son while keeping travel practice for the original EnglishFlow goal.
  Date/Author: 2026-06-04 / Codex

- Decision: Implement tap-pairs with taps rather than line drawing or drag-and-drop.
  Rationale: Tap-pairs are more reliable on phones and easier for children than precise line drawing in a mobile PWA.
  Date/Author: 2026-06-04 / Codex

- Decision: Keep sentence-building grammar simple for now.
  Rationale: A0-A2 learners benefit from word order patterns such as "I want...", "Where is...?", "Can I have...?", and "Do you have...?" before formal tense explanations.
  Date/Author: 2026-06-04 / Codex

- Decision: Complete the fourth game as fill-in-the-blank before moving to deployment.
  Rationale: The Games section had a visible placeholder for this mode, and completing it makes the first playable learning loop feel whole.
  Date/Author: 2026-06-04 / Codex

- Decision: Use manual GitHub Pages setup for the first remote launch.
  Rationale: The current GitHub credential cannot push workflow files, but the repository is pushed successfully and can be published from `main` via GitHub Pages settings.
  Date/Author: 2026-06-04 / Codex

- Decision: Add visible install instructions inside the Cards screen.
  Rationale: Users who receive the link need to know that EnglishFlow can be installed as a phone app, especially on iPhone where installation is hidden behind the Share menu.
  Date/Author: 2026-06-04 / Codex

## Outcomes & Retrospective

Phase 1 is implemented and browser-verified locally. The app has a static PWA shell, Neuform-inspired learning-console styling, 100 starter words, browser speech synthesis, card review actions, local progress persistence, placeholder sections for dialogues, a progress dashboard, saved voice selection, and four working games: "Guess the translation", "Build the sentence", "Fill the blank", and "Tap pairs". Desktop and mobile viewport checks passed with no console warnings or errors reported by the browser tool.

The MVP source is pushed to GitHub at `https://github.com/stealtva-byte/EnglishFlow_PWA.git`. GitHub Pages still needs to be enabled manually in repository settings because the current Git credential cannot create GitHub Actions workflow files.

GitHub Pages is now expected at `https://stealtva-byte.github.io/EnglishFlow_PWA/`. The app includes install guidance and mobile PNG icons.

## Context and Orientation

The repository root is `/Users/vyacheslavtyulenev/Documents/Codex/EnglishFlow_PWA`. The project is intentionally simple: there is no build step, no framework, and no package manager. The browser will load `index.html`, `style.css`, `app.js`, and JSON data files directly from a static server.

A PWA, or Progressive Web App, is a website that can be installed on a phone or desktop and can cache files for offline use. In this repo, `manifest.json` will describe the installable app, and `sw.js` will cache static files. `localStorage` is the browser's small local key-value database; EnglishFlow uses it for progress, XP, streaks, and card review history.

OpenAI API work is not part of Phase 1. When it is added, the frontend must call a proxy URL, not OpenAI directly with a secret key.

## Plan of Work

First create the static application files: `index.html`, `style.css`, `app.js`, `manifest.json`, `sw.js`, `config.js`, `data/words.json`, `data/phrases.json`, `data/dialogues.json`, and icon assets. The initial app should show four sections: Cards, Games, Dialogues, and Progress.

Then implement the Cards section as the main working feature. The card should show an English word, transcription, Russian translation, theme, and a simple visual association. It should speak the word using `SpeechSynthesis` with an English voice where available. The user should be able to reveal the translation, mark "knew" or "did not know", and move to the next word. Progress should be stored in `localStorage` immediately.

The Games and Dialogues sections can be useful placeholders in Phase 1, but they should already look like part of the product. The Progress section should display learned words, weak words, XP, current streak, daily goal, and a seven-day activity view using saved local data.

Finally run the app through a local static server, open it in the browser, and verify that the first learning loop works.

## Concrete Steps

Work from `/Users/vyacheslavtyulenev/Documents/Codex/EnglishFlow_PWA`.

Create or update the files with direct edits. Start the local server with:

    python3 -m http.server 4173

Then open:

    http://localhost:4173

Expected result: the EnglishFlow interface appears, the Cards tab is active, clicking the sound button speaks the English word if the browser supports speech synthesis, and clicking the self-rating buttons updates progress.

## Validation and Acceptance

Phase 1 is accepted when a human can perform this scenario:

Open `http://localhost:4173`, see the EnglishFlow interface, use the navigation to switch between Cards, Games, Dialogues, and Progress, return to Cards, reveal a translation, hear or attempt to hear pronunciation, mark the card as known or unknown, reload the page, and see the progress preserved.

The PWA acceptance is that `manifest.json` is linked from `index.html`, `sw.js` is registered, and the browser console does not show fatal errors during normal use.

## Idempotence and Recovery

The implementation is additive. Re-running the local server is safe. If local progress becomes confusing during testing, clear the browser's local storage for the localhost origin and reload. Do not delete source files to reset user progress.

## Artifacts and Notes

Key files after Phase 1 should include:

    index.html
    style.css
    app.js
    manifest.json
    sw.js
    config.js
    data/words.json
    data/phrases.json
    data/dialogues.json
    icons/icon.svg

## Interfaces and Dependencies

The app depends only on browser APIs: DOM APIs for rendering, `fetch` for loading JSON, `localStorage` for progress, `SpeechSynthesis` for text-to-speech, and Service Worker APIs for offline caching.

The future OpenAI proxy interface should expose public HTTPS endpoints such as `/api/pronunciation-feedback` and `/api/dialogue`. The exact proxy implementation will be planned in a later milestone.

## Revision Notes

2026-06-04: Created the initial ExecPlan after reading `PLANS.md`, adapting the project to OpenAI API, and confirming the Neuform-inspired design direction.

2026-06-04: Added the Phase 1 PWA source files and starter data. Browser verification remains the next step.

2026-06-04: Verified Phase 1 locally at `http://localhost:4173`. The card loop updates XP and daily progress, progress survives reload, the Progress section reflects saved data, and mobile layout uses compact stats plus bottom navigation.

2026-06-04: Recorded the product decision to keep progress local without login for now and add voice selection as the next improvement.

2026-06-04: Implemented voice selection. The Cards screen now has Auto/Male/Female preference buttons, a concrete device voice dropdown, a voice test button, and persisted voice settings.

2026-06-04: Removed Auto voice selection, filtered voice lists by selected male/female preference where possible, and added a working "Guess the translation" game with Minecraft, cars, travel, and base vocabulary.

2026-06-04: Added "Build the sentence" with simple statements and questions, plus "Tap pairs" with image/association-to-word matching inspired by school-style Wordwall exercises.

2026-06-04: Added "Fill the blank" with 20 short phrase prompts across base, cafe, travel, car, Minecraft, body, and politeness themes. Verified correct and incorrect answer feedback in the browser.

2026-06-04: Prepared deployment docs, initialized Git, committed the MVP, and pushed `main` to `stealtva-byte/EnglishFlow_PWA`. GitHub Pages publication remains a manual settings step.

2026-06-04: Added app-install polish: PNG icons, Apple touch icon, updated manifest entries, and an in-app install guidance card.

## EnglishFlow 2.0: объединение с личным словарём

### Progress

- [x] Сверены три референса и уточнение: книги с шапочкой постоянны, в плашке меняются только SVG-иконки этапов (палатка, самолёт, диалог, ракета).
- [x] Аудит проведён по EnglishFlow `df317a6` и FlowWords `1526fba`.
- [x] Локальная сборка: главная, меню, словарь, тренировки, статистика, настройки и резервная копия личного словаря.
- [ ] Проверить вход по коду и синхронизацию с явно выбранным тестовым аккаунтом, не меняя существующие данные.
- [ ] Сверить команды iPhone и проверить голосовой ввод на физическом iPhone, затем показать сборку к приёмке.
- [ ] После отдельного подтверждения: резервные копии, проверка импорта на копии, публикация на прежнем адресе и контроль прогресса.

### Surprises & Discoveries

Локальный main EnglishFlow был на 600 слов. Сборка сделана от актуального origin/main на 1500 слов, а не от старой рабочей копии. EnglishFlow хранит прогресс, профили, голос и тему в ключах `englishflow.*` в браузере. FlowWords использует локальное хранилище либо Supabase с входом по одноразовому коду; сервер уже хранит карточки, архив и попытки по учётной записи. Сессии и локальное хранилище на разных адресах не переносим как токены. Существующий FlowWords не имеет встроенного экспорта старых локальных данных. Нельзя считать пустой экран после смены адреса потерей или подтверждением отсутствия данных.

### Decision Log

- 2026-12-13: оставляем статический EnglishFlow и прежний адрес, без переноса основного обучения на Next.js и редактирования учебного движка. Движок, формы и голос FlowWords берём из кода существующего проекта в `words-src`; статический модуль `words/` подключается только при входе в раздел. Фрейм того же сайта изолирует стили и даёт наружной шапке управлять навигацией. Не добавляем второй PWA или платный сервер.
- 2026-12-13: на главной процент показывает накопительный прогресс до порога (492/600 = 82%), в подробностях — от начала текущего этапа (192/300 = 64%). Условия освоения, XP и стрик не изменены.
- 2026-12-13: новая сборка читает старые локальные ключи при наличии и пишет личный словарь атомарно отдельной записью `englishflow.personalWords.v1`. Копия JSON содержит настройки, карточки с архивом и попытки с исходными ID. Сначала валидируется весь файл; восстановление только в пустой локальный словарь, без перезаписи чужой истории. Облачные таблицы остаются на месте, не копируем их в новый проект. Облачное чтение с разбивкой на страницы не ограничивает историю первыми 5000 строками.
- 2026-12-13: рабочие версии не удалять. На старом адресе FlowWords аккаунты облака подключаются в новом интерфейсе повторным входом в тот же аккаунт. Если использовался локальный режим, сначала нужен экспорт старых ключей в том же браузере или установленной PWA, затем восстановление копии в тестовой сборке и сверка числа активных, архивных карточек и попыток. Для отката старое приложение сохраняется нетронутым; сначала выгрузить новые локальные записи, если они уже появились.

### Reproduce and validate

Использовать существующие зависимости FlowWords согласно его lockfile, не копировать секреты. Из корня EnglishFlow создать временную ссылку `words-src/node_modules` на `node_modules` рабочего проекта FlowWords. Запустить `node words-src/build.cjs`. Без переменных окружения модуль работает только локально. Для облачной проверки задать через окружение только публичные `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_ANON_KEY` нужного проекта; не использовать и не помещать в браузер ключ service role. Перед тестом убедиться, что не задействованы аккаунт владельца и живые записи.

Запустить `python3 -m http.server 4187 --bind 127.0.0.1` из корня EnglishFlow и открыть `http://127.0.0.1:4187/`. Быстрые переходы: `?words=words`, `?words=add`, `?words=training`, `?words=stats`. На опубликованном адресе сохранять исходную базу пути GitHub Pages. Не заменять старые команды, пока не проверены их реальные адреса и запуск на устройстве.

В изолированном профиле проверить 1500 карточек, фото и профиль, темы, главную на ширине 375, все переходы, настройки, словарь, длинные выражения, оба направления и сложности, запись статистики, JSON и перенос повторным запуском. Проверить, что попытки не меняют XP, стрик и карточки EnglishFlow. Сравнить учебный снимок до/после. Проверить два аккаунта в облаке, поведение без сети и голосовой ответ на физическом телефоне. Перед публикацией показать результат и запросить отдельное подтверждение.

### Outcomes & Retrospective

Локальный кандидат сохраняет разные режимы учебных данных и позволяет проверить новый интерфейс без подключения к рабочему аккаунту. В GitHub и рабочих приложениях ничего не опубликовано. Реальные данные владельца не читались и не переносились. Ограничения кандидата: полная двуязычность основной части, перенос локальных данных старого FlowWords, облачный вход и команды iPhone требуют отдельной проверки.

2026-12-13, визуальная правка: статичная иллюстрация на прозрачном фоне заменяет черновой SVG; светлая палитра личного словаря нейтрально-сиреневая. Меню открывается без прозрачности, словарь показывает текст сразу; проверочные скриншоты после окончания анимаций.

2026-12-13: кнопка-книжка рядом с переводом сохраняет текущую пару напрямую в личный словарь. Карточка, раскрытие перевода и учебный прогресс не меняются. Локальное сохранение и защита от дублей проверены в WebKit и Chromium; облачное сохранение использует существующую запись словаря и ждёт отдельной проверки.

2026-12-13, проверка перед выпуском: владелец видит «Локальный режим» в старом FlowWords. Не считать облачную копию актуальной. На копии опубликованного FlowWords протестирован экспорт JSON со всеми карточками, включая архивные, попытками и настройками, и восстановление в пустом личном словаре с сохранением XP и стрика EnglishFlow. Тестовый вход по одноразовому коду и пагинация 421 попытки проверены на имитации Supabase, не на реальной службе. Первый офлайн-вход в словарь проверен в Chromium, не подтвердился в WebKit при эмуляции отключения сети; требуется проверка на iPhone. Ни экспорт на старом адресе, ни EnglishFlow 2.0 не опубликованы.

2026-12-13, айдентика: фирменный знак с шапочкой, кисточкой и двумя волнами воссоздан SVG-контурами. Обновлены общая шапка, заставка, экран входа в личный словарь, favicon, manifest, Apple Touch Icon и метаданные предпросмотра. Фиолетовый учебный блок и его 3D-иллюстрация сохранены без изменений. Светлая и тёмная темы проверены на десктопе и в эмуляции iPhone 13 mini. Реальная замена иконки уже установленного PWA на iPhone ещё не проверена. Ничего не опубликовано, словарь FlowWords не переносим по последнему указанию владельца.

2026-12-13, релиз согласован для прежнего адреса EnglishFlow. Автоматический перенос локального словаря и сессии из отдельного FlowWords отключён по указанию владельца; рабочий FlowWords не обновляем. Новый словарь хранится отдельно. Облачный режим использует существующую публичную конфигурацию и требует явного входа. Прогресс EnglishFlow и URL установки не меняются.

2026-12-13, локальная правка после релиза 2.0: профиль на телефоне учитывает верхнюю и нижнюю безопасные зоны экрана и текущую высоту окна. Шапка с кнопкой закрытия остаётся на месте, прокручивается только содержимое. Аватары в шапке и профиле заполняют круг по центру без растягивания; старые фото не перезаписываются. Проверено в WebKit при 375×812, 320×568 и 812×375 с имитацией безопасных зон, в Chromium при 1440×900 и 375×812: закрытие, прокрутка на телефоне, загрузка вертикального и горизонтального PNG, тёмная тема и сохранение фото после перезагрузки. Физический iPhone не проверялся. Кэш приложения обновлён до v43; функциональный код, данные и адрес установки не изменены. Публикация этой правки на прежнем адресе отдельно согласована владельцем.

2026-12-18, кандидат v45: четыре экрана личного словаря занимают оставшуюся высоту окна после общей шапки и безопасного системного отступа. Убраны фиксированный вычет 152 px и минимальная высота фрейма; содержимое по-прежнему прокручивается внутри. В учебной карточке английское слово сравнивается с активными записями словаря без учёта регистра и краевых пробелов, даже при собственном переводе. При совпадении кнопка сразу показывает галочку и не записывает дубликат. При открытии учёбы чтение не изменяет словарь и не запускает перенос; для облака читается только список английских слов. После удаления или изменения записи отметка обновляется. Прогресс обучения, отдельный FlowWords, адрес и формат хранения неизменны. Проверить локальный сценарий и размеры в WebKit/Chromium командой `node scripts/englishflow-2/words-viewport-membership-check.cjs` на локальном сервере порта 4187; сценарий облачного чтения на синтетических ответах — `node scripts/englishflow-2/words-cloud-membership-check.cjs`. Физический iPhone и реальный облачный аккаунт не использовались. Публикация только после согласия владельца.

### 2026-12-20: кандидат v46, полноэкранная тренировка словаря

Цель: на iPhone 13 mini вопрос, четыре варианта и действия видны одновременно. На мобильном шапка скрывается только пока открыт сам вопрос, возвращается на итогах. Родительская страница передаёт фрейму всю динамическую высоту за вычетом безопасных зон; для экранной клавиатуры используется меньшая высота видимой части окна. Внутри только область вопроса может прокручиваться при необычно малой высоте или очень длинном содержимом. Под обратную связь предусмотрено место. Цвета, движок, запись попыток, словарь и прогресс не менялись.

Проверка из корня: запустить `python3 -m http.server 4187 --bind 127.0.0.1`, затем `EF_SCREENSHOTS=/tmp/EnglishFlow-Training-Screens node scripts/englishflow-2/words-fullscreen-training-check.cjs`. Сборка и тесты используют существующие зависимости FlowWords, без доступа к персональному словарю. Сценарий проверяет 24 последовательных вопроса WebKit 375×812 с имитацией безопасных зон, оба направления и уровня, имитацию диктовки и клавиатуры, длинные ответы, обратную связь, неизменность прогресса, сохранение итогов после перезагрузки, тёмную тему, Android, десктоп и запуск тренировки из офлайн-кэша Chromium. Физический iPhone PWA и реальный микрофон не проверялись.

Отдельный старый тест автоматического переноса FlowWords не проходит ни на v45, ни на кандидате, поскольку ожидает устаревшее поведение: открывается экран входа вместо импорта старых отдельных ключей. Это не регрессия тренировки. Действующий офлайн-запуск на сохранённом словаре проверен отдельно. Публикация кандидата требует согласия владельца.

### 2026-12-23: кандидат v47, переключение сложности в карточке тренировки

В v46 шестерёнка в «Сложность по умолчанию» была декоративной: карточка не содержала кнопки или обработчика нажатия. В кандидате вся карточка открывает два варианта «Легко» и «Сложно», выбранный вариант отмечен, после выбора карточка сворачивается. Используется существующая функция updateSettings; локальное сохранение, облачный контракт, движок и записи словаря не изменены. Увеличена версия кэша до 47, публичная конфигурация словаря сохранена из предыдущей сборки.

Проверка: на локальном сервере 4187 запустить `node scripts/englishflow-2/words-difficulty-check.cjs` и `node scripts/englishflow-2/words-fullscreen-training-check.cjs`. Три проверки переключателя (WebKit iPhone 13 mini светлая/тёмная тема, Chromium desktop) пройдены: открытие карточки, переключение туда и обратно, сохранение после перезагрузки, четыре варианта либо ввод, неизменность словаря и истории. Полноэкранный регрессионный прогон 60 ответов на пяти конфигурациях также прошёл, включая офлайн Chromium. Данные синтетические; физический iPhone и рабочий облачный аккаунт не использовались. Кандидат не опубликован.
