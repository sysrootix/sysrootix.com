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

/** Кусок рассказа о себе: текст или маленькая картинка внутри строки. */
export type Story = string | { pic: string; round?: boolean; at?: string }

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
    lead: ["Делаю приложения, сайты, CRM и ботов.", "Целиком: от базы данных до кнопки, которую нажмёт ваш покупатель. Пишу на Rust, TypeScript и Swift."],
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
    play: "Оживить сцену", pause: "Остановить движение",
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
    title: "Обо мне",
    story: [
      "Привет, я Никита.", { pic: "/assets/face/hi.webp", round: true },
      "Живу в Хабаровске и один веду всю технику двух сетей магазинов:", { pic: "/assets/path/1.webp", at: "50% 22%" },
      "кассы, 1С, сайты, приложения и серверы. Вечерами делаю своё:", { pic: "/assets/case/bandito-s.webp", at: "40% 50%" },
      "память для ИИ-помощников,", { pic: "/assets/case/omut-s.webp", at: "20% 70%" },
      "мессенджер и библиотеку,", { pic: "/assets/path/6.webp", at: "50% 75%" },
      "на которой собран этот сайт. Стараюсь, чтобы всё просто работало, а вы про это и не вспоминали.",
    ] as Story[],
    facts: [
      ["50+", "магазинов работают на моих системах"],
      ["65 000+", "клиентов в базах лояльности"],
      ["20+", "систем работают прямо сейчас"],
    ] as [string, string][],
    activity: (n: string) => `${n} действий на GitHub за год`,
    activityNote: "Один квадрат это один день. Чем ярче, тем больше сделал.",
    activityLink: "Открыть профиль",
    day: (n: number) => `${n.toLocaleString("ru-RU")} за день`,
    less: "Меньше", more: "Больше", none: "Нет активности",
    pathTitle: "Как я к этому пришёл", pathBack: "Раньше", pathNext: "Дальше",
    path: [
      { time: "2024", title: "Взял на себя IT двух розничных сетей", text: "Кассы, 1С, сайты и серверы. Всё сразу.", alt: "Енот с отвёрткой в подсобке магазина среди спутанных проводов и старой кассы" },
      { time: "2025", title: "Боты, Mini App и приложение 5LB", text: "Бонусная карта переехала в телефон, у продавцов появился свой бот.", alt: "Енот за прилавком показывает смартфон с оранжевым экраном" },
      { time: "Весна 2026", title: "Бонусы 5LB переписаны на Rust", text: "Теперь приложение, сайт, Telegram и касса спрашивают один сервер.", alt: "Енот в кожаном фартуке затягивает болт на механизме из стальных и медных шестерёнок" },
      { time: "Лето 2026", title: "RootDesk и Omut", text: "Одно окно для вопросов покупателей двух сетей и свой мессенджер.", alt: "Енот в лодке собирает разноцветные бумажные кораблики на закате" },
      { time: "Осень 2026", title: "Bandito и открытая схема агентов", text: "Память для ИИ-помощников. Заодно показал всем, как сам работаю с агентами.", alt: "Енот на лесенке убирает карточку в большой картотечный шкаф, двое помощников подают новые" },
      { time: "Декабрь 2026", title: "Библиотека sysrootix/ui", text: "89 компонентов для React. На ней собран этот сайт.", alt: "Енот в шарфе полирует деревянный переключатель, на столе ряды кнопок и ползунков, за окном снег" },
    ],
  },
  stack: {
    title: "На чём пишу",
    lead: ["Ниже настоящий код.", "Это куски моих проектов, и прямо сейчас они работают."],
    tabs: "Языки",
    mapTitle: "Где это работает",
    mapText: "Нажмите на технологию и увидите, в каких проектах она работает.",
    source: "Исходник",
    langs: {
      rust: { title: "Серверы, которым нельзя падать", text: "На Rust работают бонусы 5LB, RootDesk и сервер Bandito. Этот кусок не даёт подбирать пароли: слишком частые запросы получают отказ." },
      ts: { title: "Веб, приложения и этот сайт", text: "React, Next.js и Expo. Этот кусок делает щелчок кнопки: звук рождается прямо в браузере, без аудиофайлов." },
      swift: { title: "iPhone и Mac", text: "На SwiftUI написаны приложение Medusa, Omut и CheckUsage. Этот кусок прикидывает, на сколько ещё хватит лимита ИИ-инструмента." },
      bash: { title: "Автоматика вокруг кода", text: "Этот скрипт не даёт ИИ-агенту сказать «готово», пока не пройдены все проверки. Он в открытом доступе, можно забрать себе." },
    },
    groups: [
      ["Языки", "Rust, TypeScript, Swift, PHP, 1С, Python"],
      ["Сервер", "axum, sqlx, Express, Fastify, Prisma, FastAPI"],
      ["Экраны", "React, Next.js, Expo, SwiftUI, Telegram Mini Apps"],
      ["Данные", "PostgreSQL, Redis, SQLite, Power BI"],
      ["Выкладка", "Docker, GitHub Actions, nginx, Caddy, Cloudflare"],
      ["ИИ", "Claude API, MCP, агенты"],
    ] as [string, string][],
  },
  cases: {
    title: "Кейсы",
    lead: ["Почти всё можно открыть и потрогать.", "Внутри рассказываю, зачем это понадобилось, что я сделал и как оно устроено."],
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
    lead: ["Четыре истории, где разницу видно сразу.", "Цифры из Яндекс Метрики, 1С и журналов серверов."],
    was: "было", now: "стало",
    items: [
      { big: "×4", title: "броней с сайта за месяц", text: "Раньше продвижением в поиске занималась платная компания. Теперь это делает ИИ-агент, а я проверяю.", a: 21, b: 87, unit: "" },
      { big: "−58%", title: "товаров без фотографии", text: "Агент сам нашёл снимки у производителей. Чего не нашёл, собрал в список для съёмки.", a: 419, b: 174, unit: "" },
      { big: "120×", title: "меньше мусора на сервере", text: "Сервер без конца повторял безнадёжную операцию и каждый раз записывал ошибку. Нашёл и остановил.", a: 60, b: 0.5, unit: " ГБ" },
      { big: "+300", title: "чеков в день вернулось", text: "Продажи просели, и я полез в данные. Оказалось, постоянным клиентам перестали давать бесплатную добавку. Её вернули, и люди вернулись тоже." },
    ] as Result[],
  },
  process: {
    title: "Как один успеваю за отдел",
    lead: ["Код пишут ИИ-агенты, а отвечаю за него я.", "Разбираю задачу, решаю, как всё устроить, и проверяю результат. Всё, что касается денег и бонусов, читаю сам до последней строки."],
    alt: "Четыре енота собирают на верстаке большой телефон: один ставит иконки пинцетом, другой смотрит в лупу, третий держит чертёж, четвёртый пишет код",
    demoTitle: "Попробуйте сами",
    demoText: "Утвердите план, и еноты возьмутся за работу. Здесь всё ускорено, настоящие задачи идут дольше.",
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
    lead: ["Можно взять что-то одно, можно всё сразу.", "Всё это я уже делал, и оно каждый день работает у настоящих магазинов."],
    more: "Подробнее",
  },
  faq: {
    title: "Частые вопросы",
    alt: "Енот за старой деревянной стойкой слушает телефонную трубку и держит карандаш над блокнотом",
    items: [
      ["Сколько это стоит?", "Зависит от объёма, поэтому наугад цифру не назову. Напишите, что нужно и что уже есть. Разобью работу на этапы, у каждого будет своя цена. Начать можно с одного."],
      ["Сколько времени займёт?", "Бот или простой сайт быстрее, приложение с бонусами и 1С дольше, его делаем по частям. Срок назову, когда разберусь в задаче. Первую рабочую часть вы потрогаете задолго до конца."],
      ["Вы работаете только с магазинами?", "Нет. В рознице у меня больше всего опыта, но свои продукты у меня совсем другие: мессенджер, приложения для Mac, игры. Если задача не моя, скажу сразу."],
      ["Можно ли работать удалённо?", "Да. Я живу в Хабаровске, на связи с 10:00 до 23:00 по местному времени. По Москве это с 3:00 до 16:00."],
      ["Код пишет ИИ. Это надёжно?", "Надёжно, если есть кому проверять. Каждая правка проходит тесты и отдельную проверку, а всё про деньги и бонусы я читаю сам. На этих системах каждый день работают больше пятидесяти магазинов."],
      ["Что останется у меня после работы?", "Всё: код, автоматическая выкладка и понятное описание. Если однажды позовёте другого разработчика, он сможет продолжить."],
    ] as [string, string][],
  },
  contact: {
    title: "Расскажите, что нужно сделать",
    lead: ["Пары предложений хватит.", "Остальное спрошу сам. Отвечаю в тот же день, с 10:00 до 23:00 по Хабаровску."],
    need: "Отметьте, что нужно",
    chips: ["Приложение", "Сайт", "Telegram Mini App", "Бот", "Бонусы и CRM", "Связка с 1С", "ИИ-агент", "Помощь с готовым проектом"],
    words: "Своими словами", placeholder: "Например: три магазина, хотим бонусы вместо скидок",
    preview: "Ваше сообщение", hi: "Привет! Пишу с сайта.", needs: "Нужно:", wait: "Хочу обсудить проект.",
    send: "Отправить в Telegram", copy: "Скопировать текст", copied: "Скопировано", failed: "Не получилось скопировать", or: "или письмом",
  },
  footer: {
    built: "Собрано на", privacy: "Посещения считаю без cookies и личных данных.",
    sceneAlt: "Енот сидит на набережной Амура рядом с закрытым ноутбуком и машет лапой",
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
    lead: ["I build apps, websites, CRMs and bots.", "All of it, from the database to the button your customer taps. I write Rust, TypeScript and Swift."],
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
    play: "Play the scene", pause: "Stop the motion",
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
        id: "stack", ask: "Your stack?", words: ["write in", "stack", "language", "rust", "typescript", "swift", "python", "php", "react", "tech"],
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
        id: "team", ask: "Open to a job?", words: ["team", "job", "hire", "hiring", "resume", "résumé", "cv", "position"],
        say: ["Tell me what you do and what needs to be done. I'm happy to talk if it's interesting.", "You can download my résumé right now."],
        link: ["/portfolio/resume-en.pdf", "Download résumé"],
      },
    ],
  },
  about: {
    title: "About me",
    story: [
      "Hi, I'm Nikita.", { pic: "/assets/face/hi.webp", round: true },
      "I live in Khabarovsk and run all the tech of two store chains on my own:", { pic: "/assets/path/1.webp", at: "50% 22%" },
      "tills, ERP, websites, apps and servers. In the evenings I build my own things:", { pic: "/assets/case/bandito-s.webp", at: "40% 50%" },
      "memory for AI assistants,", { pic: "/assets/case/omut-s.webp", at: "20% 70%" },
      "a messenger and the library", { pic: "/assets/path/6.webp", at: "50% 75%" },
      "this site is made with. I want it all to just work, so you never have to think about it.",
    ],
    facts: [["50+", "stores run on my systems"], ["65,000+", "customers in loyalty databases"], ["20+", "systems running right now"]],
    activity: (n) => `${n} contributions on GitHub in a year`,
    activityNote: "One square is one day. The brighter it is, the more I did.",
    activityLink: "Open the profile",
    day: (n) => `${n.toLocaleString("en-US")} that day`,
    less: "Less", more: "More", none: "No activity",
    pathTitle: "How I got here", pathBack: "Earlier", pathNext: "Later",
    path: [
      { time: "2024", title: "Took over the IT of two retail chains", text: "Tills, ERP, websites and servers. All at once.", alt: "A raccoon with a screwdriver in a shop back room among tangled cables and an old till" },
      { time: "2025", title: "Bots, Mini Apps and the 5LB app", text: "The loyalty card moved into the phone, and the staff got a bot of their own.", alt: "A raccoon behind a counter shows a smartphone with an orange screen" },
      { time: "Spring 2026", title: "5LB loyalty rewritten in Rust", text: "Now the app, the site, Telegram and the till all ask one server.", alt: "A raccoon in a leather apron tightens a bolt on a mechanism of steel and copper gears" },
      { time: "Summer 2026", title: "RootDesk and Omut", text: "One window for customer questions from two chains, and my own messenger.", alt: "A raccoon in a boat gathers colourful paper boats at sunset" },
      { time: "Autumn 2026", title: "Bandito and an open agent setup", text: "Memory for AI assistants. I also showed everyone how I work with agents.", alt: "A raccoon on a ladder files a card into a tall cabinet while two helpers pass more" },
      { time: "December 2026", title: "The sysrootix/ui library", text: "89 React components. This site is built with them.", alt: "A raccoon in a scarf polishes a wooden toggle, rows of controls on the table, snow outside" },
    ],
  },
  stack: {
    title: "What I write in",
    lead: ["This is real code.", "These are pieces of my projects, and they are running right now."],
    tabs: "Languages",
    mapTitle: "Where it runs",
    mapText: "Tap a technology to see which projects use it.",
    source: "Source",
    langs: {
      rust: { title: "Servers that must not fall over", text: "5LB loyalty, RootDesk and the Bandito server run on Rust. This piece stops password guessing: requests that come too often are refused." },
      ts: { title: "Web, apps and this site", text: "React, Next.js and Expo. This piece makes a button click: the sound is born in the browser, no audio files." },
      swift: { title: "iPhone and Mac", text: "The Medusa app, Omut and CheckUsage are written in SwiftUI. This piece works out how long an AI tool's limit will last." },
      bash: { title: "Automation around the code", text: "This script won't let an AI agent say \"done\" until every check has passed. It's open, take it if you like." },
    },
    groups: [
      ["Languages", "Rust, TypeScript, Swift, PHP, 1C, Python"],
      ["Server", "axum, sqlx, Express, Fastify, Prisma, FastAPI"],
      ["Screens", "React, Next.js, Expo, SwiftUI, Telegram Mini Apps"],
      ["Data", "PostgreSQL, Redis, SQLite, Power BI"],
      ["Delivery", "Docker, GitHub Actions, nginx, Caddy, Cloudflare"],
      ["AI", "Claude API, MCP, agents"],
    ],
  },
  cases: {
    title: "Work",
    lead: ["You can open and try almost all of it.", "Inside I tell why it was needed, what I did and how it works."],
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
    lead: ["Four stories where you see the difference at once.", "Numbers from Yandex Metrica, 1C and server logs."],
    was: "before", now: "after",
    items: [
      { big: "×4", title: "store pickups booked online", text: "A paid agency used to handle search. Now an AI agent does it and I check the work.", a: 21, b: 87, unit: "" },
      { big: "−58%", title: "products without a photo", text: "The agent found pictures at the manufacturers. What it couldn't find became a list for the photographer.", a: 419, b: 174, unit: "" },
      { big: "120×", title: "less junk on the server", text: "The server kept repeating a hopeless job and logged the error every time. I found it and stopped it.", a: 60, b: 0.5, unit: " GB" },
      { big: "+300", title: "receipts a day came back", text: "Sales slipped, so I dug into the data. Regulars had stopped getting a free extra. It was brought back, and so were the people." },
    ],
  },
  process: {
    title: "How one person keeps up",
    lead: ["AI agents write the code, I answer for it.", "I study the task, decide how it should work and check the result. I read every line that touches money myself."],
    alt: "Four raccoons assemble a large phone on a workbench: one places icons with tweezers, one looks through a magnifying glass, one holds a blueprint, one writes code",
    demoTitle: "Try it yourself",
    demoText: "Approve the plan and the raccoons get to work. This is sped up, real tasks take longer.",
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
    lead: ["Take one thing or all of them.", "I have built every one of these, and real stores use them every day."],
    more: "Ask about it",
  },
  faq: {
    title: "Common questions",
    alt: "A raccoon behind an old wooden desk listens to a telephone handset and holds a pencil over a notebook",
    items: [
      ["How much does it cost?", "It depends on the scope, so I won't guess. Tell me what you need and what you already have. I'll split the work into stages, each with its own price. You can start with one."],
      ["How long does it take?", "A bot or a simple site is quicker, an app with loyalty and ERP goes in stages. You get a date once I've studied the task, and a working part well before the end."],
      ["Do you only work with stores?", "No. Retail is where I have the most experience, but my own products are different: a messenger, Mac apps, games. If a task isn't for me, I'll say so."],
      ["Do you work remotely?", "Yes. I live in Khabarovsk, UTC+10, and I'm online from 10:00 to 23:00 local time. That's 0:00 to 13:00 UTC."],
      ["AI writes the code. Is that safe?", "It is, if someone checks it. Every change goes through tests and a separate review, and I read anything about money myself. More than fifty stores work on these systems every day."],
      ["What do I keep afterwards?", "Everything: the code, automatic releases and a clear description. If you hire another developer one day, they can carry on."],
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
    sceneAlt: "A raccoon sits on the Amur embankment next to a closed laptop and waves",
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
