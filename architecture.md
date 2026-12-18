# Архитектура курсового проекта: EduGen Platform

## 1. Структура проекта
Проект представляет собой монорепозиторий, состоящий из трёх независимых пакетов:
1. **`frontend`** — клиентское приложение (SPA) на React + TypeScript. Отвечает за интерфейс и маршрутизацию.
2. **`ui-library`** — переиспользуемая библиотека UI-компонентов.
3. **`backend`** — серверная часть на Node.js (Express): банк заданий, варианты, проверка ответов, хранение результатов.

### Структура `frontend`:
* `src/api/tasksApi.ts` — модуль HTTP-запросов к серверу через `fetch`.
* `src/api/taskApi.test.ts` — тесты API-слоя (Jest).
* `src/types/models.ts` — TypeScript-интерфейсы моделей (`Task`, `Variant`, `VariantAnswer`, `TaskCheckResult`, `VariantCheckResult`, `AnswerRecord`).
* `src/pages/` — страницы: `HomePage`, `LoginPage`, `DashboardPage`, `GeneratePage`, `CheckPage`, `StatsPage`, `TaskPage`, `NotFoundPage`, а также тесты `*.test.tsx` рядом с ними.
* `src/components/Layout.tsx` — общий каркас с навигацией; `Layout.test.tsx` — тесты.
* `src/auth/RequireAuth.tsx` — защита приватных маршрутов преподавателя.
* `src/App.tsx` — корневой компонент и роутинг; `App.test.tsx` — тесты.
* `src/main.tsx` — точка входа.
* `src/setupTests.ts` — настройка Jest DOM.

### Структура `ui-library`:
* `src/TaskCard/TaskCard.tsx` — карточка задания (+ `TaskCard.test.tsx`).
* `src/AnswerForm/AnswerForm.tsx` — форма ответа (+ `AnswerForm.test.tsx`).
* `src/ResultsTable/ResultsTable.tsx` — таблица результатов (+ `ResultsTable.test.tsx`).
* `src/Badge/StatusBadge.tsx` — бейдж статуса (+ `StatusBadge.test.tsx`).
* `src/Button/Button.tsx` — кнопка (+ `Button.test.tsx`).
* `src/Card/Card.tsx` — карточка (+ `Card.test.tsx`).
* `src/index.ts` — точка экспорта компонентов.

### Структура `backend`:
* `app.js` — Express-приложение: маршруты API, логика проверки ответов, загрузка/сохранение данных в `db.json`.
* `server.js` — точка входа, запускает `app.listen(3001)`.
* `tests/check.test.js` — тесты серверной проверки, вариантов и ручной корректировки (Jest + Supertest).
* `tests/db.test.js` — тесты загрузки/сохранения `db.json` (обработка отсутствующего и повреждённого файла).
* `eslint.config.js` — конфигурация ESLint (flat config).
* `db.json` — локальный файл хранения вариантов и результатов (в `.gitignore`).

## 2. Модели данных и API (серверная часть)

Серверная часть реализована на Node.js с использованием Express.

**Модели данных (TypeScript-интерфейсы на клиенте, `src/types/models.ts`):**
* **Task (Задание)**: `id`, `type` (`'test' | 'theory'`), `topic`, `question`, `options` (массив строк), `correctAnswer`, `explanation`.
* **Variant (Вариант)**: `id`, `title`, `topic`, `tasks`.
* **VariantAnswer**: `variantId`, `studentName`, `answers` (`Record<string, string>`).
* **TaskCheckResult**: `taskId`, `taskQuestion`, `taskType`, `options?`, `studentAnswer`, `correctAnswer`, `correct`, `explanation`.
* **VariantCheckResult**: `totalTasks`, `correctTasks`, `details`.
* **AnswerRecord (Результат)**: `id`, `variantTitle`, `studentName`, `result` (`VariantCheckResult`).

**Реализованные эндпоинты API:**
* `GET /api/tasks` — получение списка всех заданий из банка.
* `POST /api/variants` — создание варианта преподавателем.
* `GET /api/variants` — список созданных вариантов.
* `GET /api/variants/:id` — получение варианта по `id` (404, если не найден).
* `DELETE /api/variants/:id` — удаление варианта.
* `POST /api/check` — отправка ответов студентом. Сервер берёт задания **из сохранённого варианта по `variantId`**, а не из тела запроса, поэтому клиент не может подменить эталонные ответы. Тесты проверяются по индексу, теория — по длине (не менее 15 символов) и наличию ключевого слова. Возвращает детальный результат **без поля `correctAnswer`**.
* `GET /api/results` — получение преподавателем списка всех сданных работ (с `correctAnswer` в `details`, чтобы преподаватель видел правильный ответ).
* `PUT /api/results/:recordId/task/:taskId` — ручная корректировка статуса ответа преподавателем с пересчётом `correctTasks`.
* `DELETE /api/results` — сброс всей статистики.
* `GET /api/tasks` и `GET /api/variants/:id` возвращают задания **без поля `correctAnswer`** (функции `toPublicTask` / `toPublicVariant`), чтобы студент не мог подсмотреть правильный ответ.

**Хранение данных:** варианты и результаты сохраняются в `db.json` через `fs.writeFileSync` (`saveDb`) после каждого изменения и загружаются при старте через `fs.readFileSync` (`loadDb`). Путь к файлу привязан к директории модуля (`fileURLToPath`/`__dirname`), а не к текущей рабочей директории. Если `db.json` отсутствует — стартуем с пустыми массивами; если файл повреждён — он логируется, копируется в `db.json.broken`, после чего сервер продолжает работу с пустыми массивами. Данные переживают перезапуск сервера. В MVP используется файловое хранилище вместо полноценной СУБД.

## 3. Используемые библиотеки и их версии
**Frontend и UI-библиотека:**
* **React** `^19.3.0` и **React DOM** `^19.3.0`
* **React Router DOM** `^7.18.7` — клиентская маршрутизация.
* **TypeScript** `~5.9.3`
* **Vite** `^7.1.11` (в `frontend`) и `^7.1.7` (в `ui-library`).

**Backend:**
* **Node.js** (среда выполнения)
* **Express** `^5.3.0` — веб-фреймворк для API.
* **CORS** `^2.8.6` — для разрешения запросов с фронтенда.

**Dev-зависимости (тестирование и линтинг):**
* **Jest** `^30.2.0` (frontend/ui-library), **Jest** `^29.7.0` (backend)
* **Supertest** `^7.0.0` — HTTP-тесты бэкенда.
* **React Testing Library** `^16.3.0`, **Jest DOM** `~6.9.1`.
* **ESLint** `^9.36.0` (frontend/ui-library), **ESLint** `^10.17.0` (backend).

## 4. Разрабатываемые компоненты и страницы
**В библиотеке `ui-library`:**
* `Button`, `Card` — базовые элементы интерфейса.
* `TaskCard`, `AnswerForm`, `ResultsTable`, `StatusBadge` — специализированные компоненты для образовательного процесса.

**В приложении `frontend` (страницы):**
* `HomePage` (главная), `LoginPage` (авторизация), `DashboardPage` (личный кабинет), `GeneratePage` (генератор вариантов), `CheckPage` (проверка работ), `StatsPage` (статистика), `TaskPage` (прохождение теста студентом), `NotFoundPage` (404).

## 5. Структура роутинга
* `/` — `HomePage` (публичная).
* `/login` — `LoginPage` (публичная).
* `/dashboard`, `/generate`, `/check`, `/stats` — защищённые маршруты для преподавателя (обёрнуты в `RequireAuth`).
* `/task/:id` — `TaskPage` (публичная страница для студента по ссылке).
* `*` — `NotFoundPage` (обработка 404).

## 6. Использование библиотеки и клиент-серверное взаимодействие
Библиотека `ui-library` подключена в `frontend` через `package.json` как `"@edu-gen/ui-library": "file:../ui-library"` и импортируется по имени пакета.
Взаимодействие с сервером происходит через модуль `frontend/src/api/tasksApi.ts`, который использует нативный браузерный `fetch` для обмена JSON-данными с `backend` по адресу `http://localhost:3001`.

## 7. Тестирование и качество кода
* **Backend:** Jest + Supertest, **28 тестов** (`tests/check.test.js`, `tests/db.test.js`), покрытие `app.js` — **99.04% Statements / 98.93% Lines / 100% Functions / 76.74% Branches**; ESLint flat config (`eslint.config.js`) с правилами форматирования.
* **Frontend:** Jest + React Testing Library, **36 тестов** (страницы, компоненты, API-слой, роутинг), покрытие — **94.55% Statements / 95.95% Lines / 90.42% Functions / 81.11% Branches**; ESLint.
* **UI-библиотека:** Jest + React Testing Library, тесты на каждый компонент; ESLint.
* В `frontend/jest.config.ts` заданы `collectCoverageFrom` и `coverageThreshold` (Statements ≥ 80, Branches ≥ 60, Functions ≥ 80, Lines ≥ 80), поэтому `npm run test:coverage` падает при регрессии покрытия.
* Команды воспроизведения: `cd backend && npm run test:coverage`, `cd frontend && npm run test:coverage`, `cd ui-library && npm run test:coverage`.