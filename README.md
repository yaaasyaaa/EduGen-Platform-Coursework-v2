# EduGen Platform

Курсовой проект: Образовательная платформа с генерацией заданий и автоматической проверкой для преподавателя с использованием Node.js (Express).

В рамках курсовой работы реализован MVP: авторизация преподавателя, конструктор вариантов (ручной и автоматический), прохождение теста студентом, серверная проверка ответов, просмотр и ручная корректировка результатов, статистика.

## Описание проекта
Репозиторий разделён на три пакета:
1. `ui-library` — библиотека переиспользуемых UI-компонентов (React + TypeScript).
2. `frontend` — основное приложение (React + TypeScript + Vite) с роутингом и логикой.
3. `backend` — серверная часть на Node.js (Express): банк заданий, варианты, проверка ответов, хранение результатов.

## Инструкция по запуску

Для запуска понадобятся **Node.js** и **npm**. Команды приведены для **PowerShell**.

### Первый запуск (один раз)

```powershell
cd ui-library
npm install
npm run build

cd ../frontend
npm install

cd ../backend
npm install
```

### Последующие запуски

Терминал 1 — сервер:
```powershell
cd backend
npm start
```
Сервер запустится на **http://localhost:3001**.  
Варианты и результаты сохраняются в `backend/db.json` (файл в `.gitignore`) и переживают перезапуск сервера. При повреждении файла создаётся резервная копия `db.json.broken`, а запись в файл отключается до ручного восстановления.

Терминал 2 — фронтенд:
```powershell
cd frontend
npm run dev
```
Откройте в браузере **http://localhost:5173**.  
Пароль для входа преподавателя: **123**. После входа в `localStorage` сохраняются `teacherSession` и `teacherToken` (`teacher-secret`), который передаётся в заголовке `Authorization: Bearer ...` для управляющих запросов к API.

## Проверка кода и тесты

**В папке `backend`:**
```powershell
npm run test
npm run test:coverage
npm run lint
```

**В папке `frontend`:**
```powershell
npm run test
npm run test:coverage
npm run lint
npm run build
```

**В папке `ui-library`:**
```powershell
npm run lint
npm run test:coverage
```

Актуальные показатели на момент сдачи:
- **backend:** 32 теста (Jest + Supertest), покрытие `app.js` — 97.41% Statements, 97.14% Lines, 100% Functions, 77.55% Branches;
- **frontend:** 44 теста (Jest + React Testing Library), 94.62% Statements, 96% Lines, 90.52% Functions, 81.37% Branches;
- **ui-library:** 19 тестов, 100% Statements / Branches / Functions / Lines;
- **линтинг:** `frontend`, `backend` и `ui-library` — без ошибок.

Покрытие проверяется через `coverageThreshold` в `frontend/jest.config.ts` и `ui-library/jest.config.ts`. Команда `npm run test:coverage` падает, если порог не пройден. В `frontend` заданы пороги 90/80/90/90 (Statements/Branches/Functions/Lines), в `ui-library` — 90/90/90/90.

## Скриншоты работы приложения

### Главная страница
![Главная страница](./1.png)

### Личный кабинет преподавателя
![Личный кабинет](./2.png)

### Конструктор вариантов (ручной и авто режимы)
![Конструктор вариантов](./3.png)
![Генерация вариантов](./7.png)

### Проверка работ и детальный просмотр ошибок
![Проверка работ](./4.png)

### Статистика
![Статистика](./5.png)

### Страница прохождения задания (для студента)
![Задание для студента](./6.png)