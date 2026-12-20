# Notes

## Feature 1

### Prompt

> проект на базі tvmaze API для пошуку серіалів. Для цього почни з того, що ініціюй GitHub репозиторій і почнемо створювати файли проекту. Стандартний стек React, TypeScript, мінімальна стилізація. Давай почнемо.

### Plan changes

None

### Plan

**пошук серіалів на базі TVmaze API**

#### Context
Користувач хоче почати новий проєкт: веб-застосунок для пошуку серіалів через публічний TVmaze API.
Стек: React + TypeScript, мінімальна стилізація через Tailwind CSS.
Стан зараз: `C:\Users\zirka\claude-playground` — локальний git (гілка `master`, 1 коміт, лише `NOTES.md`), remote немає, `gh` CLI не встановлено.
Рішення користувача: проєкт у корені `claude-playground`; GitHub-репозиторій користувач створює сам у браузері; стилі — Tailwind.

#### Кроки

##### 1. Scaffold (Vite, шаблон react-ts)
- Згенерувати проєкт у scratchpad: `npm create vite@latest tvmaze -- --template react-ts`, потім скопіювати файли в корінь репозиторію. Так `NOTES.md` і `.git` не зачіпаються (create-vite у непорожній папці питає про overwrite).
- `npm install`.
- Прибрати демо-вміст шаблону (лічильник, `App.css`, логотипи в `src/assets`).

##### 2. Tailwind CSS v4
- Залежності: `tailwindcss`, `@tailwindcss/vite` (dev).
- `vite.config.ts`: додати плагін `tailwindcss()`.
- `src/index.css`: лише `@import "tailwindcss";`.

##### 3. Тести (нові залежності — потребують згоди)
- `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event` — щоб покрити API-шар і пошук тестами з самого початку.
- `vite.config.ts`: блок `test` (environment `jsdom`, setup-файл). Скрипт `"test": "vitest"` у `package.json`.

##### 4. Код MVP
Структура `src/`:
- `api/tvmaze.ts` — `searchShows(query, signal)`: `GET https://api.tvmaze.com/search/shows?q=…`; повертає `Show[]`; кидає помилку при `!res.ok`.
- `types/tvmaze.ts` — типи `Show` (id, name, image: {medium, original} | null, premiered, genres, rating.average, summary, url) і `SearchResult` ({score, show}).
- `hooks/useDebouncedValue.ts` — debounce ~400 мс (ліміт TVmaze: 20 запитів / 10 с).
- `hooks/useShowSearch.ts` — стан `idle | loading | success | error`, скасування попереднього запиту через `AbortController`.
- `components/SearchBar.tsx` — контрольоване поле вводу.
- `components/ShowList.tsx`, `components/ShowCard.tsx` — сітка карток: постер (заглушка, якщо `image` = null), назва, рік, жанри, рейтинг, коротка анотація.
- `utils/stripHtml.ts` — `summary` з API містить HTML; показуємо як текст, без `dangerouslySetInnerHTML`.
- `App.tsx` — збирає все; стани «введіть запит», «завантаження», «нічого не знайдено», «помилка».
- Мова UI-тексту: англійська (шаблон Vite англійський). Змінимо, якщо скажете.

##### 5. Тести
- `api/tvmaze.test.ts` — правильний URL з `encodeURIComponent`, помилка при `!ok` (мок `fetch`).
- `utils/stripHtml.test.ts`.
- `App.test.tsx` — ввід запиту → показ карток (мок `fetch`), стан «нічого не знайдено».

##### 6. Git і GitHub
- `.gitignore` від Vite (node_modules, dist).
- Без коміту: спершу ви переглядаєте diff і просите закомітити (за вашими правилами).
- Після вашого запиту: коміт `feat: scaffold TVmaze show search app` → `git remote add origin <ваш URL>` → `git push -u origin master`.

#### Ваші дії
1. Створіть на github.com порожній репозиторій (без README, .gitignore і ліцензії).
2. Надішліть мені його URL.

#### Перевірка
- `npm run build` (tsc + vite build) — без помилок.
- `npm run lint` (ESLint з шаблону) — без помилок.
- `npx vitest run` — усі тести проходять.
- `npm run dev` → відкрити http://localhost:5173, ввести «girls» → з’являються картки; очистити поле → початковий стан; вимкнути мережу → повідомлення про помилку. Це ручна перевірка в браузері (тести її не замінюють).

#### Рішення, які я прийняв сам
- Гілка лишається `master` (GitHub за замовчуванням використовує `main`; можу перейменувати, якщо хочете).
- Vitest + Testing Library як тестовий стек — стандарт для Vite.
- Debounce замість кнопки «Search» — пошук під час введення, з урахуванням ліміту API.

### Code review

`/code-review` знайшов 5 проблем: 3 важливі й 2 дрібні. Я вирішила виправити всі.

1. `src/utils/stripHtml.ts` (важлива): абзаци опису й рядки після `<br>` зливалися без пробілу. Рішення: виправити.
2. `src/hooks/useShowSearch.ts` (важлива): після повернення до попереднього запиту одразу показувався старий результат або стара помилка, без «Loading…». Рішення: виправити.
3. `src/hooks/useShowSearch.ts` (важлива): після помилки не можна було повторити той самий пошук. Рішення: виправити.
4. `src/components/ShowCard.tsx` (дрібна): адреси посилань і постерів з API не перевірялися на `https://`. Claude радив не виправляти. Рішення: виправити.
5. `.gitignore` (дрібна): файли `.env` і `.env.*` не ігнорувалися. Рішення: виправити.

### After review

- Я попросила виправити всі знайдені помилки, і критичні, і некритичні.

### Browser check

- Відкрив http://localhost:5173: видно заголовок, поле пошуку й підказку «Type a show name to start searching.».
- Ввів «girls»: з'явилися 10 карток серіалів.
- Ввів «zzzzqx»: з'явився текст «No shows found.».
- Очистив поле: повернулася початкова підказка.
- Ввів «girls» під час штучного збою мережі (підміна `fetch` у вкладці): «Loading…», потім «Something went wrong: Failed to fetch» і кнопка «Retry».
- Відновив мережу й натиснув «Retry»: «Loading…», потім 10 карток.
- Перезавантажив сторінку: поле порожнє, видно початкову підказку.
- Клацнув назву «Girls» на картці: сторінка серіалу на TVmaze відкрилася в новій вкладці.
- Відкрив застосунок у фреймі завширшки 400 px і ввів «girls»: 2 колонки карток, горизонтальної прокрутки немає.
