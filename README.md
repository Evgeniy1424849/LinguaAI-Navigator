# LinguaAI Navigator

Умный каталог курсов и репетиторов английского 🇬🇧, испанского 🇪🇸 и французского 🇫🇷 с ИИ-навигатором.

## Запуск

```bash
npm install
cp .env.example .env.local   # опционально: OPENAI_API_KEY, ADMIN_TOKEN
npm run dev                  # http://localhost:3000
```

Без `OPENAI_API_KEY` работает встроенный локальный ИИ-движок (разбор запроса + скоринг), с ключом — `gpt-4o-mini`
(при ошибке OpenAI автоматически откатывается на локальный движок).

## Что внутри

| Часть | Где |
|---|---|
| 3D-hero: глобус + орбиты языков (React Three Fiber, drei), клик по планете = выбор языка | `components/hero-scene.tsx` |
| ИИ-строка поиска → топ-3 с причинами | `components/hero.tsx`, `POST /api/ai/search` |
| Каталог с мгновенными клиентскими фильтрами (тип, уровень, цель, цена, поиск, сортировка) | `components/catalog.tsx` |
| Карточки с 3D-наклоном, AI-плюсы/минусы, модалка «Подробнее» | `components/item-card.tsx`, `item-modal.tsx` |
| ИИ-консультант (виджет-чат со ссылками на карточки) | `components/assistant.tsx`, `POST /api/ai/chat` |
| Кабинет `/admin`: KPI, CRUD карточек, генерация AI-выжимки, логи запросов к ИИ | `app/admin/page.tsx` |
| Светлая/тёмная тема, мобильная вёрстка | `app/globals.css`, `components/theme.tsx` |

## Backend

- **Слой данных** `lib/db.ts` — репозиторий над `data/db.json` (создаётся и наполняется 24 демо-карточками при первом запуске, атомарная запись). Заменяется на Supabase без изменений в роутах; схема — `supabase/schema.sql` (индексы, GIN, RLS).
- **Валидация** — zod (`lib/schemas.ts`), единый формат ошибок `{ error, details }`.
- **Защита** — запись только с заголовком `x-admin-token` (`ADMIN_TOKEN`, по умолчанию `admin`); rate-limit 20 запросов/мин на IP для ИИ-эндпоинтов.

### API

| Метод | Путь | Описание |
|---|---|---|
| GET | `/api/items?language=&category=&level=&goal=&maxPrice=&q=&sort=` | Каталог с фильтрами |
| GET | `/api/items/:id` | Карточка |
| POST / PATCH / DELETE | `/api/items`, `/api/items/:id` | CRUD (admin) |
| POST | `/api/ai/search` `{ query }` | Топ-3 + распознанный интент |
| POST | `/api/ai/chat` `{ messages }` | Ответ консультанта + рекомендованные карточки |
| POST | `/api/ai/summary` `{ title, description, tags }` | Генерация «Плюсы / Минусы» (admin) |
| GET | `/api/admin/stats`, `/api/admin/chats` | Аналитика и логи `ai_chats` (admin) |
| GET | `/api/health` | Статус и активный ИИ-движок |

Все названия школ и преподавателей в демо-данных вымышлены.
