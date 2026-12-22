import { EXAMPLE_ID_PREFIX } from "./example";
import type { Item } from "./types";
import { uniqueSlug } from "./slug";
import { LANGUAGE_INFO, type Language } from "./languages";

type SeedItem = Omit<Item, "id" | "created_at" | "slug">;

// Demo catalog. All names are fictional.
const seed: SeedItem[] = [
  // ───────── English ─────────
  {
    title: "Анна Ли — Business English для IT",
    language: "en", category: "tutor", level: "B1-B2", goals: ["work", "speaking"],
    price: 7000, price_unit: "lesson",
    description: "Индивидуальные уроки для разработчиков и PM: стендапы, код-ревью на английском, симуляции технических собеседований. 6 лет работы с командами из EPAM и Kaspi.",
    ai_summary: { pros: "Реальные кейсы из IT, моки собеседований, быстро снимает страх говорить на созвонах.", cons: "Мало свободных слотов вечером, не работает с нуля." },
    tags: ["Разговорный фокус", "IT-лексика", "Mock-интервью"],
    rating: 4.9, reviews_count: 128, link: "https://example.com/anna-li",
  },
  {
    title: "Skyline English School",
    language: "en", category: "school", level: "All", goals: ["work", "travel", "speaking"],
    price: 32000, price_unit: "month",
    description: "Онлайн-школа с мини-группами до 6 человек, платформой с домашними заданиями и разговорными клубами по выходным. Тест уровня бесплатно.",
    ai_summary: { pros: "Структурированная программа от A1 до C1, удобная платформа, клубы включены в цену.", cons: "Группы иногда переформируют, меньше индивидуального внимания." },
    tags: ["Мини-группы", "Платформа", "Клубы включены"],
    rating: 4.6, reviews_count: 412, link: "https://example.com/skyline",
  },
  {
    title: "IELTS Sprint 7.0+",
    language: "en", category: "exam_prep", level: "B1-B2", goals: ["exams", "relocation"],
    price: 95000, price_unit: "course",
    description: "8-недельный интенсив к IELTS Academic/General: 4 пробных теста, разбор Writing Task 2 экзаменатором, Speaking-симуляции 1-на-1.",
    ai_summary: { pros: "Проверка эссе экс-экзаменатором, 4 полных mock-теста, высокий средний балл выпускников (7.0).", cons: "Высокая нагрузка — 10+ часов в неделю, не подходит ниже B1." },
    tags: ["Подготовка к IELTS", "Mock-тесты", "Writing"],
    rating: 4.8, reviews_count: 236, link: "https://example.com/ielts-sprint",
  },
  {
    title: "James O'Connor — носитель из Дублина",
    language: "en", category: "tutor", level: "B1-B2", goals: ["speaking", "relocation"],
    price: 12000, price_unit: "lesson",
    description: "Разговорная практика с носителем: произношение, идиомы, small talk и культурные нюансы. Подходит перед переездом в UK/Ireland.",
    ai_summary: { pros: "Отличный упор на произношение и живую речь, гибкое расписание.", cons: "Дороже среднего, мало грамматики и структуры." },
    tags: ["Носитель языка", "Произношение", "Разговорный фокус"],
    rating: 4.7, reviews_count: 89, link: "https://example.com/james",
  },
  {
    title: "Talk Tuesday Club",
    language: "en", category: "club", level: "B1-B2", goals: ["speaking"],
    price: 2500, price_unit: "lesson",
    description: "Разговорный клуб в Zoom: 90 минут, 8–10 участников, модератор и тема недели — от tech-новостей до кино.",
    ai_summary: { pros: "Дёшево, дружелюбная атмосфера, отлично снимает языковой барьер.", cons: "Нет обратной связи по ошибкам, качество зависит от группы." },
    tags: ["Разговорный фокус", "Онлайн", "Недорого"],
    rating: 4.4, reviews_count: 301, link: "https://example.com/talk-tuesday",
  },
  {
    title: "Дина Сейткали — английский с нуля",
    language: "en", category: "tutor", level: "A1-A2", goals: ["travel", "kids"],
    price: 4500, price_unit: "lesson",
    description: "Мягкий старт для взрослых и подростков: грамматика через диалоги, много игровых форматов, объяснения на русском и казахском.",
    ai_summary: { pros: "Терпеливая, объясняет с нуля на родном языке, доступная цена.", cons: "Не подходит для подготовки к экзаменам и продвинутого уровня." },
    tags: ["С нуля", "Для подростков", "Недорого"],
    rating: 4.8, reviews_count: 154, link: "https://example.com/dina",
  },
  {
    title: "Advanced C1 Masterclass",
    language: "en", category: "school", level: "C1-C2", goals: ["work", "exams"],
    price: 45000, price_unit: "month",
    description: "Продвинутый курс: академическое письмо, дебаты, подготовка к CAE/CPE. Группы до 5 человек с преподавателями CELTA/DELTA.",
    ai_summary: { pros: "Сильные преподаватели с DELTA, редкий фокус на C1–C2, дебаты.", cons: "Строгий входной тест, мало гибкости в расписании." },
    tags: ["C1–C2", "CAE/CPE", "Дебаты"],
    rating: 4.7, reviews_count: 67, link: "https://example.com/c1-master",
  },
  {
    title: "Teen English Lab",
    language: "en", category: "school", level: "A1-A2", goals: ["kids", "exams"],
    price: 28000, price_unit: "month",
    description: "Курс для подростков 12–17 лет: проектная работа, подготовка к KET/PET, отчёты для родителей каждый месяц.",
    ai_summary: { pros: "Ежемесячные отчёты родителям, проектный формат, интересно подросткам.", cons: "Только групповые занятия, фиксированное расписание после школы." },
    tags: ["Для подростков", "KET/PET", "Отчёты родителям"],
    rating: 4.5, reviews_count: 188, link: "https://example.com/teen-lab",
  },

  // ───────── Spanish ─────────
  {
    title: "Lucía Martín — испанский для путешествий",
    language: "es", category: "tutor", level: "A1-A2", goals: ["travel", "speaking"],
    price: 4800, price_unit: "lesson",
    description: "Носитель из Валенсии. Быстрый старт с нуля: ситуации в аэропорту, ресторане, отеле. Через 10 уроков — уверенный базовый разговор.",
    ai_summary: { pros: "Носитель с методикой для новичков, практичная лексика для поездок, тёплая подача.", cons: "Мало свободных мест на утреннее время." },
    tags: ["Носитель языка", "С нуля", "Путешествия"],
    rating: 4.9, reviews_count: 97, link: "https://example.com/lucia",
  },
  {
    title: "Hola Academy",
    language: "es", category: "school", level: "All", goals: ["travel", "relocation", "speaking"],
    price: 26000, price_unit: "month",
    description: "Онлайн-школа испанского: группы по уровням A1–C1, латиноамериканский и европейский вариант на выбор, мобильное приложение для повторения.",
    ai_summary: { pros: "Выбор варианта испанского, хорошее приложение, гибкие тарифы.", cons: "Преподаватели меняются между модулями." },
    tags: ["Мини-группы", "Приложение", "LatAm / España"],
    rating: 4.5, reviews_count: 263, link: "https://example.com/hola-academy",
  },
  {
    title: "DELE B2 Intensivo",
    language: "es", category: "exam_prep", level: "B1-B2", goals: ["exams", "relocation"],
    price: 85000, price_unit: "course",
    description: "10-недельная подготовка к DELE B2 по формату Института Сервантеса: все 4 части экзамена, 3 пробных теста, разбор эссе.",
    ai_summary: { pros: "Точно по формату Сервантеса, высокий процент сдачи (92%), разбор письменных заданий.", cons: "Интенсивный темп, нужен уверенный B1 на старте." },
    tags: ["Подготовка к DELE", "Mock-тесты", "Сервантес"],
    rating: 4.8, reviews_count: 74, link: "https://example.com/dele-b2",
  },
  {
    title: "Café con Charla",
    language: "es", category: "club", level: "B1-B2", goals: ["speaking"],
    price: 2000, price_unit: "lesson",
    description: "Уютный разговорный клуб: носители из Мексики и Аргентины, темы о культуре, музыке и кино, 6–8 участников.",
    ai_summary: { pros: "Самый доступный способ говорить с носителями, разные акценты.", cons: "Нет системной программы, начинающим будет сложно." },
    tags: ["Разговорный фокус", "Носитель языка", "Недорого"],
    rating: 4.6, reviews_count: 142, link: "https://example.com/cafe-charla",
  },
  {
    title: "Мадина Ахметова — испанский для релокации",
    language: "es", category: "tutor", level: "A1-A2", goals: ["relocation", "work"],
    price: 5500, price_unit: "lesson",
    description: "Сама переехала в Барселону: язык + бытовые сценарии (банк, аренда, NIE, врачи). Объясняет на русском.",
    ai_summary: { pros: "Личный опыт релокации, практичные бытовые сценарии, объяснения на русском.", cons: "Не носитель, слабее в продвинутой грамматике." },
    tags: ["Релокация", "С нуля", "Бытовые сценарии"],
    rating: 4.7, reviews_count: 58, link: "https://example.com/madina",
  },
  {
    title: "Spanish for Tech",
    language: "es", category: "school", level: "B1-B2", goals: ["work"],
    price: 34000, price_unit: "month",
    description: "Курс для IT-специалистов, работающих с командами в Испании и LatAm: созвоны, документация, переговоры.",
    ai_summary: { pros: "Узкая IT-специализация, реальные кейсы из LatAm-проектов.", cons: "Редкие наборы — раз в 2 месяца." },
    tags: ["IT-лексика", "Бизнес", "Мини-группы"],
    rating: 4.4, reviews_count: 41, link: "https://example.com/spanish-tech",
  },
  {
    title: "Carlos Ruiz — продвинутый испанский",
    language: "es", category: "tutor", level: "C1-C2", goals: ["exams", "work"],
    price: 9500, price_unit: "lesson",
    description: "Филолог из Мадрида, экзаменатор DELE. Стилистика, академическое письмо, подготовка к DELE C1/C2.",
    ai_summary: { pros: "Экзаменатор DELE, глубокий разбор стилистики, высокий уровень.", cons: "Требовательный подход, нет занятий для начинающих." },
    tags: ["Носитель языка", "DELE C1/C2", "Экзаменатор"],
    rating: 4.9, reviews_count: 36, link: "https://example.com/carlos",
  },
  {
    title: "Español Junior",
    language: "es", category: "school", level: "A1-A2", goals: ["kids"],
    price: 22000, price_unit: "month",
    description: "Испанский для подростков: песни, сериалы, проекты. Группы по возрасту 11–13 и 14–17.",
    ai_summary: { pros: "Увлекательный формат через поп-культуру, деление по возрасту.", cons: "Медленный темп грамматики, только группы." },
    tags: ["Для подростков", "С нуля", "Игровой формат"],
    rating: 4.5, reviews_count: 83, link: "https://example.com/espanol-junior",
  },

  // ───────── French ─────────
  {
    title: "Camille Dubois — французский с носителем",
    language: "fr", category: "tutor", level: "All", goals: ["speaking", "relocation"],
    price: 8500, price_unit: "lesson",
    description: "Носитель из Лиона, сертифицированный преподаватель FLE. Произношение, разговорная практика, адаптация к жизни во Франции.",
    ai_summary: { pros: "Сертификат FLE, ставит французское произношение, гибкий подход к любому уровню.", cons: "Объясняет только на французском/английском." },
    tags: ["Носитель языка", "Произношение", "FLE"],
    rating: 4.9, reviews_count: 112, link: "https://example.com/camille",
  },
  {
    title: "Bonjour Online",
    language: "fr", category: "school", level: "All", goals: ["travel", "speaking", "relocation"],
    price: 29000, price_unit: "month",
    description: "Онлайн-школа французского с курсами от A1 до C1, интерактивными уроками и ежемесячным вебинаром с носителем.",
    ai_summary: { pros: "Полная линейка уровней, интерактивные материалы, вебинары с носителями.", cons: "Домашние задания проверяются с задержкой до 3 дней." },
    tags: ["Мини-группы", "Платформа", "Вебинары"],
    rating: 4.5, reviews_count: 198, link: "https://example.com/bonjour",
  },
  {
    title: "DELF B2 Express",
    language: "fr", category: "exam_prep", level: "B1-B2", goals: ["exams", "relocation"],
    price: 90000, price_unit: "course",
    description: "Интенсив к DELF B2 для поступления во французские вузы и иммиграции в Канаду: 3 пробных экзамена, тренировка production orale.",
    ai_summary: { pros: "Фокус на устной части, подходит для Canada Express Entry, пробные экзамены.", cons: "Высокая цена, мало занятий по аудированию." },
    tags: ["Подготовка к DELF", "Канада", "Mock-тесты"],
    rating: 4.7, reviews_count: 64, link: "https://example.com/delf-b2",
  },
  {
    title: "Le Club Parisien",
    language: "fr", category: "club", level: "B1-B2", goals: ["speaking"],
    price: 3000, price_unit: "lesson",
    description: "Разговорный клуб по четвергам: дискуссии о французском кино, гастрономии и новостях с модератором-носителем.",
    ai_summary: { pros: "Модератор-носитель, интересные культурные темы, уютная группа.", cons: "Только одна встреча в неделю, быстро заканчиваются места." },
    tags: ["Разговорный фокус", "Носитель языка", "Культура"],
    rating: 4.6, reviews_count: 77, link: "https://example.com/club-parisien",
  },
  {
    title: "Айгерим Нурланова — французский с нуля",
    language: "fr", category: "tutor", level: "A1-A2", goals: ["travel", "kids"],
    price: 4000, price_unit: "lesson",
    description: "Выпускница Сорбонны. Понятная грамматика и произношение для начинающих, работает с подростками и взрослыми.",
    ai_summary: { pros: "Самая доступная цена в категории, объясняет на русском, опыт с подростками.", cons: "Мало разговорной практики с носителями." },
    tags: ["С нуля", "Недорого", "Для подростков"],
    rating: 4.8, reviews_count: 91, link: "https://example.com/aigerim",
  },
  {
    title: "Français des Affaires",
    language: "fr", category: "school", level: "B1-B2", goals: ["work"],
    price: 38000, price_unit: "month",
    description: "Деловой французский: переговоры, презентации, письма. Подготовка к DFP Affaires от Торгово-промышленной палаты Парижа.",
    ai_summary: { pros: "Признанный сертификат DFP, реальные бизнес-кейсы.", cons: "Узкий фокус, мало бытовой лексики." },
    tags: ["Бизнес", "DFP", "Мини-группы"],
    rating: 4.4, reviews_count: 29, link: "https://example.com/fr-affaires",
  },
  {
    title: "TCF Canada Bootcamp",
    language: "fr", category: "exam_prep", level: "B1-B2", goals: ["exams", "relocation"],
    price: 75000, price_unit: "course",
    description: "6-недельный буткемп к TCF Canada для иммиграции: стратегии на каждую секцию, ежедневные тренировки онлайн.",
    ai_summary: { pros: "Заточен под иммиграцию в Квебек/Канаду, ежедневная практика, стратегии.", cons: "Очень плотный график, нужен минимум B1." },
    tags: ["TCF Canada", "Релокация", "Интенсив"],
    rating: 4.6, reviews_count: 52, link: "https://example.com/tcf-bootcamp",
  },
  {
    title: "Pierre Lambert — французский C1/C2",
    language: "fr", category: "tutor", level: "C1-C2", goals: ["exams", "work"],
    price: 11000, price_unit: "lesson",
    description: "Носитель из Парижа, экзаменатор DALF. Литература, академическое письмо, подготовка к DALF C1/C2.",
    ai_summary: { pros: "Экзаменатор DALF, глубокая работа с письмом и стилем.", cons: "Высокая цена, расписание только по будням." },
    tags: ["Носитель языка", "DALF", "Экзаменатор"],
    rating: 4.8, reviews_count: 24, link: "https://example.com/pierre",
  },
];

// Two demo entries (native tutor + online school) for every other language. All names are fictional.
const EXTRA: [Language, string, string, number, number, number, string, number, number, number][] = [
  // lang, tutor name, from (genitive city), tutor price, rating, reviews, school, price/month, rating, reviews
  ["de", "Lukas Becker", "Мюнхена", 7500, 4.8, 112, "Deutsch Plus Online", 30000, 4.6, 284],
  ["it", "Giulia Romano", "Болоньи", 7000, 4.9, 76, "Ciao Italia School", 27000, 4.5, 143],
  ["pt", "Mariana Costa", "Лиссабона", 6500, 4.7, 58, "Olá Português Online", 25000, 4.5, 97],
  ["zh", "Ли Мэй", "Ханчжоу", 8000, 4.9, 134, "Panda Chinese Academy", 33000, 4.7, 312],
  ["ja", "Юки Танака", "Осаки", 8500, 4.8, 91, "Sakura Nihongo School", 32000, 4.6, 205],
  ["ko", "Пак Джи Ын", "Пусана", 7000, 4.9, 167, "Hangeul Online Lab", 28000, 4.7, 389],
  ["ar", "Амира Хассан", "Каира", 6500, 4.7, 49, "Al-Bayan Arabic Online", 26000, 4.5, 88],
  ["tr", "Элиф Йылдыз", "Измира", 5500, 4.8, 83, "Merhaba Türkçe", 22000, 4.6, 171],
  ["ru", "Ольга Смирнова", "Санкт-Петербурга", 6000, 4.9, 102, "Privet Russian School", 24000, 4.6, 156],
  ["kk", "Айгуль Сарсенова", "Алматы", 4500, 4.9, 141, "Qazaq Til Online", 18000, 4.7, 263],
  ["uz", "Дильноза Каримова", "Ташкента", 4000, 4.8, 37, "Salom Uzbek School", 16000, 4.5, 52],
  ["hi", "Прия Шарма", "Джайпура", 6000, 4.7, 29, "Namaste Hindi Online", 21000, 4.4, 41],
  ["pl", "Агнешка Новак", "Кракова", 5500, 4.8, 64, "Polski Start", 22000, 4.6, 119],
  ["nl", "Sanne de Vries", "Утрехта", 8000, 4.7, 33, "Dutch Direct", 31000, 4.5, 47],
  ["uk", "Оксана Коваль", "Львова", 4500, 4.8, 45, "Mova Online", 17000, 4.5, 63],
  ["sv", "Erik Lindqvist", "Гётеборга", 8500, 4.7, 27, "Hej Svenska", 32000, 4.5, 38],
  ["el", "Элени Пападопулу", "Салоник", 7000, 4.8, 31, "Ellinika Online", 26000, 4.5, 44],
];

function extraSeed(): SeedItem[] {
  return EXTRA.flatMap(([lang, tutor, from, tPrice, tRating, tReviews, school, sPrice, sRating, sReviews]) => {
    const info = LANGUAGE_INFO[lang];
    const low = info.label.toLowerCase();
    const firstExam = info.exams !== "—" ? info.exams.split(/[,(]/)[0].trim() : null;
    return [
      {
        title: `${tutor} — ${low} с носителем`,
        language: lang, category: "tutor", level: "All",
        goals: firstExam ? ["speaking", "travel", "exams"] : ["speaking", "travel"],
        price: tPrice, price_unit: "lesson",
        description: `Носитель языка из ${from}. Разговорная практика, постановка произношения и грамматика по коммуникативной методике.${firstExam ? ` Готовит к ${firstExam}.` : ""} Занятия онлайн, объяснения на английском и простом русском.`,
        ai_summary: { pros: "Носитель языка, живая разговорная практика, гибкое расписание.", cons: "С полного нуля без русского языка бывает сложно, мало вечерних слотов." },
        tags: ["Носитель языка", "Разговорный фокус", ...(firstExam ? [firstExam] : [])],
        rating: tRating, reviews_count: tReviews, link: "",
      },
      {
        title: school,
        language: lang, category: "school", level: "All",
        goals: ["travel", "work", "speaking"],
        price: sPrice, price_unit: "month",
        description: `Онлайн-школа: ${low} язык с нуля до B2. Мини-группы до 6 человек, интерактивная платформа с домашними заданиями, разговорный клуб раз в неделю. Объяснения на русском.`,
        ai_summary: { pros: "Понятная программа по уровням, объяснения на русском, клуб включён в цену.", cons: "Расписание групп фиксированное, меньше индивидуального внимания." },
        tags: ["Мини-группы", "С нуля", "На русском"],
        rating: sRating, reviews_count: sReviews, link: "",
      },
    ] satisfies SeedItem[];
  });
}

export function buildSeed(): Item[] {
  const base = Date.UTC(2026, 9, 1);
  const taken = new Set<string>();
  return [...seed, ...extraSeed()].map((s, i) => {
    const slug = uniqueSlug(s.title, taken);
    taken.add(slug);
    return {
      ...s,
      slug,
      // deterministic UUIDs so the same seed works in Postgres (uuid column) and JSON
      id: `${EXAMPLE_ID_PREFIX}${String(i + 1).padStart(12, "0")}`,
      created_at: new Date(base + i * 36e5 * 31).toISOString(),
    };
  });
}
