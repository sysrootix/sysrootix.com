// Тексты главной на двух языках. Факты и цифры только подтверждённые, правила в CLAUDE.md.
export type Lang = "ru" | "en"

export const SITE = "https://sysrootix.com"
export const TELEGRAM = "https://t.me/sysrootix"
export const MAIL = "root@sysrootix.com"
export const GITHUB = "https://github.com/sysrootix"

/** Ссылка на чат с готовым текстом сообщения. */
export const telegram = (text: string) => `${TELEGRAM}?text=${encodeURIComponent(text)}`
/** Адрес страницы на нужном языке. Услуги и поддержка есть только на русском. */
export const href = (lang: Lang, path: string) => (lang === "en" ? `/en${path}` : path)

export type Reply = { id: string; ask: string; words: string[]; say: string[]; link?: [href: string, label: string] }

const ru = {
  locale: "ru_RU",
  title: "Никита Терехин (sysrootix): разработчик приложений, сайтов и CRM",
  description:
    "Я Никита Терехин, разработчик из Хабаровска. Пишу на Rust, TypeScript и Swift, один веду IT двух розничных сетей и делаю свои продукты. Кейсы, стек и услуги.",
  skip: "К содержанию",
  nav: [
    ["about", "Обо мне"],
    ["stack", "Стек"],
    ["cases", "Кейсы"],
    ["process", "Как работаю"],
    ["services", "Услуги"],
  ] as [string, string][],
  ui: {
    write: "Написать", menu: "Меню", close: "Закрыть", home: "На главную", lang: "English", langShort: "EN",
    light: "Светлая тема", dark: "Тёмная тема", soundOn: "Включить звуки", soundOff: "Выключить звуки",
    search: "Найти на сайте", searchPlaceholder: "Кейс, услуга или раздел", nothing: "Ничего не нашлось", sections: "Разделы", cases: "Кейсы",
    services: "Услуги", actions: "Действия", switchTheme: "Сменить тему", copyMail: "Скопировать почту", copied: "Почта скопирована", copyFailed: "Не получилось скопировать", openTelegram: "Написать в Telegram",
    found: (n: number) => `Найдено: ${n}`,
  },
  hero: {
    place: "Хабаровск",
    h1: ["Никита Терехин.", "Один за весь IT-отдел."],
    lead: ["Пишу на Rust, TypeScript и Swift.", "Делаю приложения, сайты, CRM и ботов целиком: от базы данных до экрана в телефоне."],
    write: "Написать мне",
    cases: "Смотреть кейсы",
    hello: "Привет! Пишу с сайта.",
    sky: { label: "Время суток за окном", morning: "Утро", day: "День", evening: "Вечер", night: "Ночь" },
    alt: {
      morning: "Енот работает за ноутбуком у окна, над Амуром рассвет",
      day: "Енот работает за ноутбуком у окна, за окном ясный день и мост через Амур",
      evening: "Енот работает за ноутбуком у окна, над Амуром закат",
      night: "Енот спит на закрытом ноутбуке, за окном ночной Амур",
    },
    online: "на связи", asleep: "сплю, отвечу после 10:00", early: "отвечу после 10:00",
  },
  chat: {
    title: "Никита",
    label: "Разговор с Никитой",
    greet: {
      morning: "Доброе утро! Я Никита. Спросите что-нибудь, расскажу про себя и про работу.",
      day: "Привет! Я Никита. Спросите что-нибудь, расскажу про себя и про работу.",
      evening: "Добрый вечер! Я Никита. Спросите что-нибудь, расскажу про себя и про работу.",
      night: "В Хабаровске ночь, я сплю. Но ответы на частые вопросы оставил здесь.",
    },
    shown: "Вот несколько моих работ:",
    placeholder: "Ваш вопрос",
    send: "Отправить",
    typing: "Печатает",
    note: "Ответы написаны заранее",
    handoff: "На это у меня здесь заготовки нет. Отправьте вопрос в Telegram, там отвечу сам.",
    handoffLink: "Отправить в Telegram",
    replies: [
      {
        id: "who", ask: "Кто вы?", words: ["кто ты", "кто вы", "о себе", "обо мне", "расскажи", "зовут"],
        say: ["Разработчик из Хабаровска. Веду весь IT двух розничных сетей, это больше 50 магазинов.", "Параллельно делаю своё: память для ИИ-помощников, мессенджер и библиотеку компонентов. Этот сайт собран на ней."],
        link: ["#about", "Подробнее обо мне"],
      },
      {
        id: "stack", ask: "На чём пишете?", words: ["на чем", "на чём", "стек", "язык", "rust", "typescript", "swift", "python", "php", "react", "технолог"],
        say: ["Сервер чаще на Rust, веб и приложения на TypeScript, iOS и Mac на Swift.", "Ещё Python, PHP и 1С, когда так устроен проект."],
        link: ["#stack", "Посмотреть мой код"],
      },
      {
        id: "work", ask: "Что вы сделали?", words: ["сделал", "кейс", "работы", "проект", "портфолио", "пример"],
        say: ["Бонусы, приложения и CRM для двух сетей магазинов. Свои продукты: Bandito, Omut и sysrootix/ui.", "Почти всё можно открыть и потрогать."],
        link: ["#cases", "Открыть кейсы"],
      },
      {
        id: "price", ask: "Сколько стоит?", words: ["стоит", "цена", "цену", "стоимост", "бюджет", "сколько", "дорого", "срок"],
        say: ["Зависит от объёма, поэтому цифру с потолка не назову.", "Опишите задачу: разобью на этапы, у каждого будет своя цена. Начать можно с одного."],
        link: ["#contact", "Описать задачу"],
      },
      {
        id: "team", ask: "Пойдёте к нам в команду?", words: ["команд", "ваканс", "работу", "нанять", "резюме", "найм", "офис"],
        say: ["Расскажите, чем занимаетесь и что нужно сделать. Интересное обсужу.", "Резюме можно скачать прямо сейчас."],
        link: ["/portfolio/resume.pdf", "Скачать резюме"],
      },
    ] as Reply[],
  },
  about: {
    title: "Кто я и что делаю",
    lead: ["Я разработчик, который отвечает за результат целиком.", "Разбираюсь, что мешает бизнесу, проектирую, пишу, выкладываю и чиню. Один веду всю технику двух розничных сетей, а вечерами делаю свои продукты."],
    facts: [
      ["50+", "магазинов работают на моих системах"],
      ["65 000+", "клиентов в базах лояльности"],
      ["20+", "систем в проде"],
    ] as [string, string][],
    activity: (n: string) => `${n} действий на GitHub за год`,
    activityNote: "Коммиты, ревью и задачи. Квадрат показывает один день.",
    activityLink: "Открыть профиль",
    day: (n: number) => `${n.toLocaleString("ru-RU")} за день`,
    less: "Меньше", more: "Больше", none: "Нет активности",
    pathTitle: "Как я к этому пришёл",
    path: [
      { time: "2024", title: "Взял на себя IT двух розничных сетей", text: "Касса, 1С, сайты и серверы." },
      { time: "2025", title: "Боты, Mini App и приложение 5LB", text: "Бонусная карта переехала в телефон, продавцы получили рабочего бота." },
      { time: "Весна 2026", title: "Бонусы 5LB переписаны на Rust", text: "Один сервер для приложения, сайта, Telegram и кассы." },
      { time: "Лето 2026", title: "RootDesk и Omut", text: "Общее окно поддержки для двух сетей и свой мессенджер." },
      { time: "Осень 2026", title: "Bandito и открытая схема агентов", text: "Память для ИИ-помощников. Рядом выложил то, как сам работаю с агентами." },
      { time: "Декабрь 2026", title: "Библиотека sysrootix/ui", text: "89 компонентов для React. На ней собран этот сайт." },
    ],
  },
  stack: {
    title: "На чём пишу",
    lead: ["Код на вкладках настоящий.", "Он взят из моих репозиториев и работает прямо сейчас."],
    tabs: "Языки",
    source: "Исходник",
    langs: {
      rust: { title: "Серверы, которым нельзя падать", text: "На Rust работают бонусы 5LB, RootDesk и сервер Bandito. Здесь ограничение частоты запросов: не даёт подбирать пароли и бережёт память." },
      ts: { title: "Веб, приложения и этот сайт", text: "React, Next.js и Expo. Здесь фильтр звука из sysrootix/ui: щелчки кнопок считаются в браузере, без единого аудиофайла." },
      swift: { title: "iPhone и Mac", text: "На SwiftUI написаны приложение Medusa, Omut и CheckUsage. Здесь прогноз, на сколько хватит лимита ИИ-инструмента." },
      bash: { title: "Автоматика вокруг кода", text: "Этот хук не даёт ИИ-агенту сказать «готово», пока проверки красные. Лежит в открытой схеме claude-agent-team." },
    },
    groups: [
      ["Ещё языки", "Python, PHP, 1С, SQL"],
      ["Сервер", "axum, sqlx, Express, Fastify, Prisma, FastAPI"],
      ["Экраны", "React, Next.js, Expo, SwiftUI, Telegram Mini Apps"],
      ["Данные", "PostgreSQL, Redis, Power BI"],
      ["Выкладка", "Docker, GitHub Actions, nginx, Caddy, Cloudflare"],
      ["ИИ", "Claude API, MCP, агенты"],
    ] as [string, string][],
  },
  cases: {
    title: "Кейсы",
    lead: ["Свои продукты и работа на заказ.", "Внутри каждого: что было нужно, что я сделал и как это устроено."],
    open: "Открыть кейс",
    moreTitle: "И ещё несколько",
    more: [
      { name: "CheckUsage", text: "Остаток лимитов ИИ-инструментов в строке меню Mac", url: "https://github.com/sysrootix/check-usage", img: "checkusage" },
      { name: "Полчища", text: "3D-игра в браузере: двадцать минут против орды", url: "https://sysrootix.github.io/polchisha/", img: "polchisha" },
      { name: "sysrootix.watch", text: "Личный кинотеатр с совместным просмотром", url: "https://sysrootix.watch/", img: "watch" },
      { name: "katana.exe", text: "3D-игра на этом сайте: рубите баги, не заденьте прод", url: "/game.html", img: "katana" },
    ],
  },
  results: {
    title: "Было и стало",
    lead: ["Четыре случая, где разницу видно в цифрах.", "Данные из Яндекс Метрики, 1С и журналов серверов."],
    was: "было", now: "стало",
    items: [
      { big: "×4", title: "броней с сайта за месяц", text: "Раньше поиском занималась платная компания. Теперь его ведёт ИИ-агент под моим контролем.", a: 21, b: 87, unit: "" },
      { big: "−58%", title: "товаров без фотографии", text: "Агент сам нашёл снимки у производителей. Остальное ушло списком на съёмку.", a: 419, b: 174, unit: "" },
      { big: "120×", title: "меньше журналов на сервере", text: "Нашёл вечный повтор безнадёжных операций: он писал одну и ту же ошибку.", a: 60, b: 0.5, unit: " ГБ" },
      { big: "+300", title: "чеков в день вернулось", text: "По данным нашёл, почему сеть проседает: постоянным клиентам перестали развозить бесплатную добавку. Её вернули." },
    ] as Result[],
  },
  process: {
    title: "Как один успеваю за отдел",
    lead: ["Код пишет команда ИИ-агентов по моей схеме.", "Я разбираю задачу, проектирую и отвечаю за всё, что попадёт к людям. Деньги и бонусы читаю сам до последней строки."],
    alt: "Четыре енота собирают на верстаке большой телефон: один ставит иконки пинцетом, другой смотрит в лупу, третий держит чертёж, четвёртый пишет код",
    demoTitle: "Попробуйте сами",
    demoText: "Утвердите план, и агенты возьмутся за работу. Это показ схемы, настоящие задачи идут дольше.",
    plan: "Бонусная карта в Telegram",
    planText: "Покупатель открывает карту из чата, касса узнаёт его по коду.",
    approve: "Утвердить", again: "Показать ещё раз", view: "Весь план", hide: "Свернуть",
    steps: [
      { who: "green", role: "Архитектор", title: "Спроектировать вход и списание" },
      { who: "helmet", role: "Исполнитель", title: "Написать тесты и сервер" },
      { who: "headset", role: "Исполнитель", title: "Собрать экран карты" },
      { who: "loupe", role: "Ревьюер", title: "Проверить код и краевые случаи" },
      { who: "phone", role: "Выкладка", title: "Выложить и проверить на проде" },
    ],
    idle: "Ждёт вашего решения", working: "В работе", done: "В проде. Если проверка упадёт, система сама вернёт прошлую версию.",
    labels: { finished: "Всё сделано", done: "Готово", inProgress: "В работе", notStarted: "В очереди" },
    link: "Схема открыта на GitHub",
  },
  services: {
    title: "Чем могу помочь",
    lead: ["Можно взять что-то одно или всё сразу.", "Каждую из этих вещей я уже делал для работающего бизнеса."],
    more: "Подробнее",
  },
  faq: {
    title: "Частые вопросы",
    items: [
      ["Сколько это стоит?", "Зависит от объёма, поэтому цифру с потолка не называю. Напишите, что нужно и что уже есть: разобью на этапы, у каждого будет своя цена. Начать можно с одного."],
      ["Сколько времени займёт?", "Бот или простой сайт делаются быстрее, приложение с бонусами и 1С идёт этапами. Срок называю после разбора задачи, а первую рабочую часть вы увидите задолго до конца."],
      ["Вы работаете только с магазинами?", "Нет. В рознице у меня больше всего опыта, но свои продукты у меня совсем другие: мессенджер, приложения для Mac, игры. Если задача не моя, скажу сразу."],
      ["Можно ли работать удалённо?", "Да. Я живу в Хабаровске, на связи с 10:00 до 23:00 по местному времени. По Москве это с 3:00 до 16:00."],
      ["Код пишет ИИ. Это надёжно?", "Так же надёжно, как проверка вокруг него. Каждая правка проходит тесты и ревью, деньги и бонусы я проектирую и читаю сам. На этих системах каждый день работают больше пятидесяти магазинов."],
      ["Что останется у меня после работы?", "Репозиторий с кодом, автоматическая выкладка и описание, как всё устроено. Другой разработчик сможет продолжить."],
    ] as [string, string][],
  },
  contact: {
    title: "Расскажите, что нужно сделать",
    lead: ["Хватит пары предложений.", "Остальное спрошу сам. Отвечаю в тот же день, с 10:00 до 23:00 по Хабаровску."],
    need: "Отметьте, что нужно",
    chips: ["Приложение", "Сайт", "Telegram Mini App", "Бот", "Бонусы и CRM", "Связка с 1С", "ИИ-агент", "Помощь с готовым проектом"],
    words: "Своими словами", placeholder: "Например: три магазина, хотим бонусы вместо скидок",
    preview: "Ваше сообщение", hi: "Привет! Пишу с сайта.", needs: "Нужно:", wait: "Хочу обсудить проект.",
    send: "Отправить в Telegram", copy: "Скопировать текст", copied: "Скопировано", failed: "Не получилось скопировать", or: "или письмом",
  },
  footer: {
    built: "Собрано на", privacy: "Посещения считаю без cookies и личных данных.",
    resume: ["/portfolio/resume.pdf", "Резюме"], support: "Поддержать", read: "Почитать",
    articles: [["/public/stock-allocation-lab/", "Rust и Rattle: честный замер скорости"], ["/public/allvpn/", "Что внутри «50+ VPN»"]] as [string, string][],
  },
  casePage: {
    all: "Все кейсы", task: "Задача", did: "Что сделал", how: "Как устроено", numbers: "В цифрах", screens: "Как выглядит", next: "Следующий кейс",
    role: "Моя роль", platforms: "Где работает", stack: "На чём написано", zoom: "Увеличить", want: "Нужно похожее?", wantText: "Опишите задачу в паре предложений, отвечу в тот же день.", write: "Написать в Telegram",
    hello: (name: string) => `Привет! Посмотрел кейс ${name}, хочу обсудить похожую задачу.`,
  },
}

export type Result = { big: string; title: string; text: string; a?: number; b?: number; unit?: string }
export type Home = typeof ru

const en: Home = {
  locale: "en_US",
  title: "Nikita Terekhin (sysrootix): apps, websites and CRM developer",
  description:
    "I'm Nikita Terekhin, a developer from Khabarovsk. I write Rust, TypeScript and Swift, run the IT of two retail chains on my own and build my own products.",
  skip: "Skip to content",
  nav: [["about", "About"], ["stack", "Stack"], ["cases", "Work"], ["process", "Process"], ["services", "Services"]],
  ui: {
    write: "Message me", menu: "Menu", close: "Close", home: "Home", lang: "Русский", langShort: "RU",
    light: "Light theme", dark: "Dark theme", soundOn: "Turn sounds on", soundOff: "Turn sounds off",
    search: "Search the site", searchPlaceholder: "A project or a section", nothing: "Nothing found", sections: "Sections", cases: "Work",
    services: "Services", actions: "Actions", switchTheme: "Switch theme", copyMail: "Copy email", copied: "Email copied", copyFailed: "Could not copy", openTelegram: "Message on Telegram",
    found: (n) => `Found: ${n}`,
  },
  hero: {
    place: "Khabarovsk",
    h1: ["Nikita Terekhin.", "A one-person IT team."],
    lead: ["I write Rust, TypeScript and Swift.", "I build apps, websites, CRMs and bots end to end, from the database to the screen in your hand."],
    write: "Message me",
    cases: "See my work",
    hello: "Hi! I'm writing from your website.",
    sky: { label: "Time of day outside", morning: "Morning", day: "Day", evening: "Evening", night: "Night" },
    alt: {
      morning: "A raccoon works on a laptop by the window, sunrise over the Amur river",
      day: "A raccoon works on a laptop by the window on a clear day, a bridge over the Amur behind it",
      evening: "A raccoon works on a laptop by the window, sunset over the Amur river",
      night: "A raccoon sleeps on a closed laptop, the Amur river at night behind it",
    },
    online: "online", asleep: "asleep, back at 10:00", early: "back at 10:00",
  },
  chat: {
    title: "Nikita",
    label: "A chat with Nikita",
    greet: {
      morning: "Good morning! I'm Nikita. Ask me about myself or my work.",
      day: "Hi! I'm Nikita. Ask me about myself or my work.",
      evening: "Good evening! I'm Nikita. Ask me about myself or my work.",
      night: "It's night in Khabarovsk and I'm asleep. I left answers to common questions here.",
    },
    shown: "Here are a few things I made:",
    placeholder: "Your question",
    send: "Send",
    typing: "Typing",
    note: "These answers were written in advance",
    handoff: "I have no ready answer for that here. Send it on Telegram and I'll reply myself.",
    handoffLink: "Send on Telegram",
    replies: [
      {
        id: "who", ask: "Who are you?", words: ["who are", "about you", "yourself", "your name"],
        say: ["A developer from Khabarovsk. I run the entire IT of two retail chains, more than 50 stores.", "On the side I build my own things: memory for AI assistants, a messenger and a component library. This site is made with it."],
        link: ["#about", "More about me"],
      },
      {
        id: "stack", ask: "What do you write in?", words: ["write in", "stack", "language", "rust", "typescript", "swift", "python", "php", "react", "tech"],
        say: ["Servers are mostly Rust, web and apps are TypeScript, iOS and Mac are Swift.", "Also Python, PHP and 1C when a project calls for it."],
        link: ["#stack", "See my code"],
      },
      {
        id: "work", ask: "What have you built?", words: ["built", "case", "work", "project", "portfolio", "example"],
        say: ["Loyalty, apps and CRM for two store chains. My own products: Bandito, Omut and sysrootix/ui.", "You can open and try almost all of it."],
        link: ["#cases", "Open the work"],
      },
      {
        id: "price", ask: "What does it cost?", words: ["cost", "price", "budget", "how much", "expensive", "long"],
        say: ["It depends on the scope, so I won't make up a number.", "Describe the task: I'll split it into stages, each with its own price. You can start with one."],
        link: ["#contact", "Describe the task"],
      },
      {
        id: "team", ask: "Would you join our team?", words: ["team", "job", "hire", "hiring", "resume", "résumé", "cv", "position"],
        say: ["Tell me what you do and what needs to be done. I'm happy to talk if it's interesting.", "You can download my résumé right now."],
        link: ["/portfolio/resume-en.pdf", "Download résumé"],
      },
    ],
  },
  about: {
    title: "Who I am and what I do",
    lead: ["I'm a developer who owns the whole result.", "I find out what gets in the way of a business, design, write, release and repair. I run all the tech of two retail chains alone and build my own products in the evenings."],
    facts: [["50+", "stores run on my systems"], ["65,000+", "customers in loyalty databases"], ["20+", "systems in production"]],
    activity: (n) => `${n} contributions on GitHub in a year`,
    activityNote: "Commits, reviews and issues. One square is one day.",
    activityLink: "Open the profile",
    day: (n) => `${n.toLocaleString("en-US")} that day`,
    less: "Less", more: "More", none: "No activity",
    pathTitle: "How I got here",
    path: [
      { time: "2024", title: "Took over the IT of two retail chains", text: "Tills, ERP, websites and servers." },
      { time: "2025", title: "Bots, Mini Apps and the 5LB app", text: "The loyalty card moved into the phone, and staff got a working bot." },
      { time: "Spring 2026", title: "5LB loyalty rewritten in Rust", text: "One server for the app, the site, Telegram and the till." },
      { time: "Summer 2026", title: "RootDesk and Omut", text: "A shared support inbox for two chains and my own messenger." },
      { time: "Autumn 2026", title: "Bandito and an open agent setup", text: "Memory for AI assistants. I also published how I work with agents myself." },
      { time: "December 2026", title: "The sysrootix/ui library", text: "89 React components. This site is built with them." },
    ],
  },
  stack: {
    title: "What I write in",
    lead: ["The code in these tabs is real.", "It comes from my repositories and runs right now."],
    tabs: "Languages",
    source: "Source",
    langs: {
      rust: { title: "Servers that must not fall over", text: "5LB loyalty, RootDesk and the Bandito server run on Rust. This is a rate limiter: it stops password guessing and keeps memory in check." },
      ts: { title: "Web, apps and this site", text: "React, Next.js and Expo. This is a sound filter from sysrootix/ui: button clicks are computed in the browser, without a single audio file." },
      swift: { title: "iPhone and Mac", text: "The Medusa app, Omut and CheckUsage are written in SwiftUI. This forecasts how long an AI tool's limit will last." },
      bash: { title: "Automation around the code", text: "This hook won't let an AI agent say \"done\" while the checks are red. It's part of the open claude-agent-team setup." },
    },
    groups: [
      ["More languages", "Python, PHP, 1C, SQL"],
      ["Server", "axum, sqlx, Express, Fastify, Prisma, FastAPI"],
      ["Screens", "React, Next.js, Expo, SwiftUI, Telegram Mini Apps"],
      ["Data", "PostgreSQL, Redis, Power BI"],
      ["Delivery", "Docker, GitHub Actions, nginx, Caddy, Cloudflare"],
      ["AI", "Claude API, MCP, agents"],
    ],
  },
  cases: {
    title: "Work",
    lead: ["My own products and client work.", "Each one shows what was needed, what I did and how it fits together."],
    open: "Open the case",
    moreTitle: "And a few more",
    more: [
      { name: "CheckUsage", text: "AI tool limits in the Mac menu bar", url: "https://github.com/sysrootix/check-usage", img: "checkusage" },
      { name: "Polchishcha", text: "A 3D browser game: twenty minutes against the horde", url: "https://sysrootix.github.io/polchisha/", img: "polchisha" },
      { name: "sysrootix.watch", text: "A personal cinema with watch parties", url: "https://sysrootix.watch/", img: "watch" },
      { name: "katana.exe", text: "A 3D game on this site: slice bugs, don't hit prod", url: "/game.html", img: "katana" },
    ],
  },
  results: {
    title: "Before and after",
    lead: ["Four cases where the numbers show the difference.", "Data from Yandex Metrica, 1C and server logs."],
    was: "before", now: "after",
    items: [
      { big: "×4", title: "store pickups booked online", text: "A paid agency handled search before. Now an AI agent does it under my control.", a: 21, b: 87, unit: "" },
      { big: "−58%", title: "products without a photo", text: "The agent found pictures at the manufacturers. The rest became a list for the photographer.", a: 419, b: 174, unit: "" },
      { big: "120×", title: "fewer logs on the server", text: "I found an endless retry of hopeless jobs writing the same error again and again.", a: 60, b: 0.5, unit: " GB" },
      { big: "+300", title: "receipts a day came back", text: "The data showed why sales were slipping: regulars had stopped getting a free extra. It was brought back." },
    ],
  },
  process: {
    title: "How one person keeps up",
    lead: ["A team of AI agents writes the code my way.", "I study the task, design the system and answer for everything that reaches people. I read every line that touches money."],
    alt: "Four raccoons assemble a large phone on a workbench: one places icons with tweezers, one looks through a magnifying glass, one holds a blueprint, one writes code",
    demoTitle: "Try it yourself",
    demoText: "Approve the plan and the agents get to work. This demo shows the idea, real tasks take longer.",
    plan: "A loyalty card in Telegram",
    planText: "Customers open the card from a chat, the till knows them by a code.",
    approve: "Approve", again: "Show it again", view: "Full plan", hide: "Collapse",
    steps: [
      { who: "green", role: "Architect", title: "Design sign-in and redemption" },
      { who: "helmet", role: "Builder", title: "Write the tests and the server" },
      { who: "headset", role: "Builder", title: "Build the card screen" },
      { who: "loupe", role: "Reviewer", title: "Review the code and edge cases" },
      { who: "phone", role: "Release", title: "Ship it and check production" },
    ],
    idle: "Waiting for your decision", working: "In progress", done: "Live. If a check fails, the system returns to the previous version by itself.",
    labels: { finished: "All done", done: "Done", inProgress: "In progress", notStarted: "Queued" },
    link: "The setup is open on GitHub",
  },
  services: {
    title: "How I can help",
    lead: ["Take one piece or the whole chain.", "I have already built each of these for a working business."],
    more: "Ask about it",
  },
  faq: {
    title: "Common questions",
    items: [
      ["How much does it cost?", "It depends on the scope, so I won't make up a number. Tell me what you need and what you have: I'll split it into stages, each with its own price. You can start with one."],
      ["How long does it take?", "A bot or a simple site is quicker, an app with loyalty and ERP goes in stages. You get a date once I've studied the task, and a working part well before the end."],
      ["Do you only work with stores?", "No. Retail is where I have the most experience, but my own products are different: a messenger, Mac apps, games. If a task isn't for me, I'll say so."],
      ["Do you work remotely?", "Yes. I live in Khabarovsk, UTC+10, and I'm online from 10:00 to 23:00 local time. That's 0:00 to 13:00 UTC."],
      ["AI writes the code. Is that safe?", "As safe as the checks around it. Every change goes through tests and review, and I design and read anything about money myself. More than fifty stores work on these systems every day."],
      ["What do I keep afterwards?", "A repository with the code, automatic releases and a description of how it all works. Another developer can carry on."],
    ],
  },
  contact: {
    title: "Tell me what you need built",
    lead: ["A couple of sentences is enough.", "I'll ask the rest. I reply the same day, 10:00 to 23:00 in Khabarovsk (UTC+10)."],
    need: "Pick what you need",
    chips: ["Mobile app", "Website", "Telegram Mini App", "Bot", "Loyalty and CRM", "ERP integration", "AI agent", "Help with an existing project"],
    words: "In your own words", placeholder: "For example: three stores, we want bonuses instead of discounts",
    preview: "Your message", hi: "Hi! I'm writing from your website.", needs: "I need:", wait: "I'd like to discuss a project.",
    send: "Send on Telegram", copy: "Copy the text", copied: "Copied", failed: "Could not copy", or: "or by email",
  },
  footer: {
    built: "Built with", privacy: "Visits are counted without cookies or personal data.",
    resume: ["/portfolio/resume-en.pdf", "Résumé"], support: "Support", read: "Read",
    articles: [["/public/stock-allocation-lab/en/", "Rust vs Rattle: an honest benchmark"]],
  },
  casePage: {
    all: "All work", task: "The task", did: "What I did", how: "How it fits together", numbers: "In numbers", screens: "What it looks like", next: "Next case",
    role: "My role", platforms: "Runs on", stack: "Written in", zoom: "Enlarge", want: "Need something similar?", wantText: "Describe the task in a couple of sentences, I'll reply the same day.", write: "Message on Telegram",
    hello: (name) => `Hi! I saw the ${name} case and would like to discuss a similar project.`,
  },
}

export const home: Record<Lang, Home> = { ru, en }

/** Услуги на английском: отдельных страниц нет, строка ведёт в Telegram с готовым текстом. */
export const servicesEn: [string, string][] = [
  ["Mobile app", "Catalog, ordering, bonuses and push. iOS, Android and web from one project."],
  ["Telegram Mini Apps and bots", "A store, a loyalty card or a staff tool inside Telegram, nothing to install."],
  ["Loyalty and CRM", "Bonuses, audiences and campaigns that bring customers back."],
  ["ERP and till integration", "Website, app and till share the same prices, stock and discounts."],
  ["Websites and online stores", "Catalog, pickup, payments and pages people find in search."],
  ["AI agents", "An agent builds an audience, writes a report or fixes the catalog. A person approves anything risky."],
]

export const wallets: [string, string, string][] = [
  ["BTC", "bc1qs4v7w36lzer9m55c70hle0d44fupzhjf9anpfz", "btc"],
  ["ETH", "0xDc8B865945b4CDE36fe27c9B90541Fa7e986d939", "eth"],
  ["USDT TRC20", "TMpKUdqXVVfwroL4ehXkLsMyG4eMSBYXta", "usdt"],
  ["SOL", "DfweDGpSnivAdJz4PQPYHKjsgy2a8irTMiB6fFxEq54q", "sol"],
  ["TON и USDT TON", "UQCNXE2iml5v4GK-HHowYJBf9_AzAWVIch4uUjuk2HbuEeGJ", "ton"],
  ["DOGE", "DSV8tDr6gWE1qu2ssozo8neZLxa9QfmxzU", "doge"],
]
