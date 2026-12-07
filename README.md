# LinguaAI Navigator

Умный каталог курсов и репетиторов по 20 самым изучаемым языкам (английский, испанский, французский, немецкий, китайский, японский, корейский, казахский…) с ИИ-навигатором.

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
| Каталог с мгновенными клиентскими фильтрами (язык, тип, уровень, цель, цена, поиск, сортировка) | `components/catalog.tsx` |
| 20 языков в одном реестре: название, флаг, цвет, экзамены, ключевые слова для ИИ. Новый язык = одна запись | `lib/languages.ts`, `components/flag.tsx` |
| Выбор языка с поиском (по-русски, на самом языке или по экзамену: TOPIK, HSK…) | `components/language-picker.tsx` |
| Избранное ❤ и сравнение до 3 вариантов (таблица, лучшие значения подсвечены), хранятся в браузере | `lib/saved.ts`, `components/saved-layer.tsx` |
| Подбор за 5 вопросов (язык → цель → уровень → формат → бюджет) → топ-3 | `components/quiz.tsx` |
| Кнопка «Поддержка» и виджет с двумя вкладками: ИИ-подбор и ИИ-поддержка по базе знаний; «Позвать оператора» создаёт обращение | `components/assistant.tsx`, `lib/support.ts`, `POST /api/support/chat` |
| Центр помощи `/support`: поиск по FAQ, темы, форма обращения | `components/pages/support-page.tsx` |
| Страница для школ и репетиторов `/partners` с заявкой на размещение | `components/pages/partners-page.tsx` |
| Политика конфиденциальности, соглашение, согласие под формами, cookie-уведомление, страницы 404 и ошибки | `components/pages/legal-page.tsx`, `app/not-found.tsx`, `app/error.tsx` |
| Заявки в кабинете разделены по типам: запись, поддержка, партнёр | `app/admin/page.tsx` |
| Карточки с 3D-наклоном, AI-плюсы/минусы, модалка «Подробнее» | `components/item-card.tsx`, `item-modal.tsx` |
| ИИ-агент: сам вызывает инструменты — ищет в каталоге, сравнивает, фильтрует страницу, добавляет в избранное, открывает карточки, записывает на курс и передаёт вопрос оператору. В чате видно каждое действие. OpenAI function calling, без ключа — встроенный планировщик с теми же инструментами | `lib/agent.ts`, `lib/agent-openai.ts`, `POST /api/agent`, `components/assistant.tsx` |
| Форма «Записаться» → заявки в кабинете + уведомление в Telegram | `components/lead-form.tsx`, `POST /api/leads` |
| Страницы курсов `/catalog/<slug>` и языков `/learn/english` (SEO, Schema.org, FAQ) | `app/catalog/[slug]`, `app/learn/[language]` |
| `sitemap.xml`, `robots.txt`, превью для соцсетей (OG-картинки с кириллицей) | `app/sitemap.ts`, `app/robots.ts`, `lib/og.tsx` |
| Кабинет `/admin`: KPI, CRUD карточек, заявки со статусами, генерация AI-выжимки, логи ИИ | `app/admin/page.tsx` |
| Светлая/тёмная тема, мобильная вёрстка | `app/globals.css`, `components/theme.tsx` |

## Переменные окружения

Контакты поддержки (`NEXT_PUBLIC_SUPPORT_EMAIL`, `NEXT_PUBLIC_SUPPORT_TELEGRAM`, `NEXT_PUBLIC_SUPPORT_WHATSAPP`) и название компании (`NEXT_PUBLIC_COMPANY_NAME`) показываются в виджете, центре помощи и подвале; пустые каналы скрываются. Тексты политики и соглашения — шаблоны: перед запуском их должен проверить юрист.

Все перечислены в `.env.example`: `NEXT_PUBLIC_SITE_URL` (для SEO), `OPENAI_API_KEY`, `ADMIN_TOKEN`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`. Все необязательные.

## Демо без сервера
`npm run build:demo` собирает статическую версию в `demo-dist/` (API и ИИ работают в браузере).

## Backend

- **Слой данных** `lib/db.ts` поверх двух хранилищ (`lib/store/`):
  - без настроек — `data/db.json` (атомарная запись);
  - с `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` — Supabase через REST, без SDK. Перед этим выполните `supabase/schema.sql` в SQL Editor.
  - Пустой каталог в обоих случаях автоматически заполняется 24 демо-карточками.
- **Заявки**: `POST /api/leads` — валидация, лимит 5/мин, скрытое поле-ловушка для ботов, уведомление в Telegram (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`).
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
| POST | `/api/leads` `{ item_id, name, contact, preferred_time?, message? }` | Заявка на запись |
| GET / PATCH | `/api/admin/leads`, `/api/admin/leads/:id` `{ status }` | Заявки и их статусы (admin) |
| GET | `/api/admin/stats`, `/api/admin/chats` | Аналитика и логи `ai_chats` (admin) |
| GET | `/api/health` | Статус и активный ИИ-движок |

Все названия школ и преподавателей в демо-данных вымышлены.
