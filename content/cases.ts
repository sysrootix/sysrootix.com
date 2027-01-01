import type { Lang } from "./home"

export type Shot = { src: string; alt: string; w: number; h: number }
export type CaseText = {
  kind: string
  line: string
  title: string
  description: string
  h1: string
  lead: [string, string]
  role: string
  platforms: string
  alt: string
  task: string
  did: [string, string][]
  how: string[]
  howNote: string
  numbers: [string, string][]
  shots: Shot[]
}
export type Case = {
  slug: string
  name: string
  stack: string
  links: [string, string][]
  /** Тёмная или светлая обложка: от этого зависит рамка на ней. */
  ru: CaseText
  en: CaseText
}

const phone = (src: string, alt: string): Shot => ({ src: `/assets/app/${src}.webp`, alt, w: 720, h: 1617 })
const wide = (src: string, alt: string, w = 1600, h = 1000): Shot => ({ src: `/assets/case/${src}.webp`, alt, w, h })

export const cases: Case[] = [
  {
    slug: "bandito",
    name: "Bandito",
    stack: "Rust, TypeScript, SQLite, MCP",
    links: [["https://bandito.dev/", "bandito.dev"], ["https://github.com/sysrootix/bandito-dev", "GitHub"]],
    ru: {
      kind: "Свой продукт",
      line: "Одна память для Claude, Codex и Cursor. Хранится на вашем компьютере.",
      title: "Bandito: общая память для ИИ-помощников | кейс sysrootix",
      description: "Bandito хранит заметки и решения на вашем компьютере и отдаёт их Claude, Codex и Cursor через MCP. Открытый код, ядро на Rust. Как я это сделал.",
      h1: "Bandito",
      lead: ["Одна память для всех ИИ-помощников.", "Попросите Claude сохранить решение, и Cursor его уже знает. Заметки лежат обычными файлами на вашем компьютере."],
      role: "Идея, дизайн, код, сайт",
      platforms: "macOS, Windows, Linux",
      alt: "Енот за столом смотрит в ноутбук, на экране сайт Bandito",
      task: "Я каждый день работаю с несколькими ИИ-помощниками, и каждый начинал разговор с нуля. Решение, принятое вчера в Claude, приходилось заново объяснять Cursor. Нужна была общая память, которая не живёт в чужом облаке.",
      did: [
        ["Хранилище из обычных файлов", "Заметки лежат в Markdown. Их можно открыть в любом редакторе, положить в Git и забрать с собой."],
        ["Подключение помощников в одно нажатие", "Claude, Codex, Cursor и другие видят память через встроенный MCP-сервер. Закрытые папки для них не существуют."],
        ["Мгновенный поиск", "Ядро на Rust и SQLite отвечает раньше, чем помощник успевает спросить второй раз."],
        ["Сайт на нескольких языках", "С понятным объяснением, установкой и живой сценой с енотом."],
      ],
      how: ["Claude, Codex, Cursor", "MCP-сервер", "Ядро на Rust", "Markdown и SQLite"],
      howNote: "Всё это работает на компьютере владельца. Интернет нужен только самим помощникам.",
      numbers: [["3", "системы: macOS, Windows, Linux"], ["0 ₽", "бесплатно, код открыт"], ["1", "память на всех помощников"]],
      shots: [wide("shot-bandito", "Главная страница bandito.dev с енотом за рабочим столом")],
    },
    en: {
      kind: "Own product",
      line: "One memory for Claude, Codex and Cursor. It stays on your computer.",
      title: "Bandito: shared memory for AI assistants | sysrootix case",
      description: "Bandito keeps notes and decisions on your computer and serves them to Claude, Codex and Cursor over MCP. Open source, Rust core. How I built it.",
      h1: "Bandito",
      lead: ["One memory for every AI assistant.", "Ask Claude to save a decision and Cursor already knows it. Notes are plain files on your own computer."],
      role: "Idea, design, code, website",
      platforms: "macOS, Windows, Linux",
      alt: "A raccoon at a desk looking at a laptop with the Bandito website",
      task: "I work with several AI assistants every day, and each one started from zero. A decision made in Claude yesterday had to be explained to Cursor again. I needed shared memory that doesn't live in someone else's cloud.",
      did: [
        ["Storage made of plain files", "Notes are Markdown. Open them in any editor, keep them in Git, take them with you."],
        ["One-click connection", "Claude, Codex, Cursor and others see the memory through a built-in MCP server. Locked folders don't exist for them."],
        ["Instant search", "A core in Rust and SQLite answers before the assistant gets to ask twice."],
        ["A website in several languages", "With a clear explanation, setup steps and a live scene with a raccoon."],
      ],
      how: ["Claude, Codex, Cursor", "MCP server", "Rust core", "Markdown and SQLite"],
      howNote: "All of it runs on the owner's computer. Only the assistants themselves need the internet.",
      numbers: [["3", "systems: macOS, Windows, Linux"], ["$0", "free, open source"], ["1", "memory for every assistant"]],
      shots: [wide("shot-bandito", "The bandito.dev home page with a raccoon at a desk")],
    },
  },
  {
    slug: "ui",
    name: "sysrootix/ui",
    stack: "TypeScript, React, Tailwind, Base UI, Motion, MCP",
    links: [["https://ui.sysrootix.com/ru", "ui.sysrootix.com"]],
    ru: {
      kind: "Свой продукт",
      line: "89 компонентов для React. Этот сайт собран на них.",
      title: "sysrootix/ui: 89 компонентов для React | кейс sysrootix",
      description: "Библиотека интерфейсов sysrootix/ui: 89 компонентов React с продуманным движением, звуком и тёмной темой. Установка одной командой, подключение к ИИ.",
      h1: "sysrootix/ui",
      lead: ["Библиотека интерфейсов, на которой собран этот сайт.", "89 компонентов для React: кнопки, чаты, графики и карточки для ИИ-агентов. Код копируется в проект и остаётся вашим."],
      role: "Дизайн, код, документация",
      platforms: "Любой проект на React",
      alt: "Крупные тумблеры, ползунки и кнопки из светлого пластика на сером камне",
      task: "В каждом проекте я заново собирал одни и те же кнопки, окна и чаты. А интерфейсы, которые пишет ИИ, выглядели одинаково. Хотелось одного набора с характером, который поймут и человек, и агент.",
      did: [
        ["Компоненты с настоящим весом", "Кнопка проседает под пальцем, окно вырастает из того места, куда нажали. Движение можно прервать в любой момент."],
        ["Звук без файлов", "Щелчки считаются прямо в браузере. Послушать можно здесь: включите звук в шапке."],
        ["Установка одной командой", "npx sysrootix-ui add button. Код попадает в проект, и его можно менять."],
        ["Понимает ИИ", "У библиотеки свой MCP-сервер и правила дизайна. Агент берёт готовое, а не придумывает ещё одну кнопку."],
      ],
      how: ["Темы и правила", "89 компонентов", "CLI и MCP", "Ваш проект"],
      howNote: "Код копируется к вам целиком. Менять его или обновлять, решаете вы.",
      numbers: [["89", "компонентов"], ["7", "языков документации"], ["2", "темы: светлая и тёмная"]],
      shots: [wide("shot-ui2", "Страница карусели в документации sysrootix/ui, тёмная тема"), wide("shot-ui1", "Главная страница ui.sysrootix.com, светлая тема")],
    },
    en: {
      kind: "Own product",
      line: "89 React components. This site is built with them.",
      title: "sysrootix/ui: 89 React components | sysrootix case",
      description: "sysrootix/ui is an interface library: 89 React components with considered motion, sound and a dark theme. One command to install, ready for AI agents.",
      h1: "sysrootix/ui",
      lead: ["The interface library this site is built with.", "89 React components: buttons, chats, charts and cards for AI agents. The code is copied into your project and stays yours."],
      role: "Design, code, documentation",
      platforms: "Any React project",
      alt: "Large switches, sliders and buttons of pale plastic on grey stone",
      task: "I kept rebuilding the same buttons, dialogs and chats in every project, and interfaces written by AI all looked alike. I wanted one set with character that both a person and an agent can use.",
      did: [
        ["Components with real weight", "A button gives under your finger, a dialog grows from where you pressed. Any motion can be interrupted."],
        ["Sound without files", "Clicks are computed in the browser. Try it here: turn the sound on in the header."],
        ["One command to install", "npx sysrootix-ui add button. The code lands in your project and you can change it."],
        ["Made for AI too", "The library has its own MCP server and design rules. An agent takes what exists instead of inventing another button."],
      ],
      how: ["Theme and rules", "89 components", "CLI and MCP", "Your project"],
      howNote: "The code is copied to you in full. Whether to change or update it is up to you.",
      numbers: [["89", "components"], ["7", "documentation languages"], ["2", "themes: light and dark"]],
      shots: [wide("shot-ui2", "The carousel page in the sysrootix/ui docs, dark theme"), wide("shot-ui1", "The ui.sysrootix.com home page, light theme")],
    },
  },
  {
    slug: "5lb",
    name: "5LB",
    stack: "Rust, TypeScript, Expo, React, PostgreSQL, PHP, 1С",
    links: [["https://5lb.pro", "5lb.pro"], ["https://mobile.5lb.pro", "Приложение"]],
    ru: {
      kind: "Сеть спортивного питания",
      line: "Приложение, Telegram, CRM и бонусы, связанные с кассой.",
      title: "5LB: приложение, бонусы и CRM для сети магазинов | кейс sysrootix",
      description: "Кейс сети спортивного питания 5LB: приложение для iOS, Android, веба и Telegram, бонусы на Rust, CRM с рассылками и обмен с 1С.",
      h1: "5LB",
      lead: ["Вся цифровая часть сети спортивного питания.", "Одно приложение для телефона, браузера и Telegram, бонусы, CRM, сайт и связь с кассой."],
      role: "Архитектура, код, выкладка, поддержка",
      platforms: "iOS, Android, веб, Telegram",
      alt: "Приложение 5LB на телефоне в облаке оранжевого протеина",
      task: "Дать сети из Хабаровска своё приложение с бонусами и заказом, маркетингу дать CRM, и связать всё это с кассой и складом в 1С. Так, чтобы покупатель видел один баланс, где бы его ни открыл.",
      did: [
        ["Одно приложение на четыре площадки", "iOS, Android, веб и Telegram собираются из одного проекта на Expo. Мелкие правки доезжают до телефонов по воздуху."],
        ["Бонусный сервер на Rust", "Начисления, колесо призов, приглашения друзей, партнёрская программа и вход по коду. Касса и приложение спрашивают один источник."],
        ["CRM с рассылками", "Аудитории по покупкам, цепочки сообщений и ИИ-агент, которому можно написать задачу словами."],
        ["Сайт и заказ", "Каталог с остатками, бронь в магазине и оплата по СБП. Заказ сразу попадает в 1С."],
      ],
      how: ["Приложение, сайт, Telegram", "Сервер на Rust", "CRM", "1С и касса"],
      howNote: "Правила бонусов живут в одном месте. Поэтому цифры на кассе и в телефоне совпадают.",
      numbers: [["4", "площадки у одного приложения"], ["820", "тестов в CRM"], ["×4", "броней с сайта за месяц, с 21 до 87"]],
      shots: [
        phone("lb-card", "Профиль в Telegram-приложении 5LB: бонусная карта и колесо призов, данные вымышлены"),
        phone("lb-home", "Главный экран 5LB с баннером, поиском и балансом бонусов"),
        phone("lb-catalog", "Каталог 5LB с ценами, наличием и бонусами за покупку"),
        wide("shot-5lb", "Главная страница магазина 5lb.pro"),
      ],
    },
    en: {
      kind: "Sports nutrition chain",
      line: "An app, Telegram, CRM and loyalty connected to the till.",
      title: "5LB: app, loyalty and CRM for a store chain | sysrootix case",
      description: "5LB is a sports nutrition chain: one app for iOS, Android, web and Telegram, loyalty in Rust, a CRM with campaigns and a link to the ERP.",
      h1: "5LB",
      lead: ["The whole digital side of a sports nutrition chain.", "One app for the phone, the browser and Telegram, plus loyalty, CRM, a website and a link to the till."],
      role: "Architecture, code, releases, support",
      platforms: "iOS, Android, web, Telegram",
      alt: "The 5LB app on a phone in a cloud of orange protein powder",
      task: "Give a chain from Khabarovsk its own app with bonuses and ordering, give marketing a CRM, and connect it all to the tills and stock in 1C. Customers should see one balance wherever they open it.",
      did: [
        ["One app for four platforms", "iOS, Android, web and Telegram are built from a single Expo project. Small fixes reach phones over the air."],
        ["A loyalty server in Rust", "Bonuses, a prize wheel, referrals, a partner program and sign-in by code. The till and the app ask the same source."],
        ["A CRM with campaigns", "Audiences by purchases, message sequences and an AI agent you can give a task in plain words."],
        ["Website and orders", "A catalog with live stock, store pickup and payments. Orders go straight to the ERP."],
      ],
      how: ["App, website, Telegram", "Rust server", "CRM", "1C and the till"],
      howNote: "Loyalty rules live in one place, so the till and the phone always agree.",
      numbers: [["4", "platforms, one app"], ["820", "tests in the CRM"], ["×4", "pickups booked online in a month, 21 to 87"]],
      shots: [
        phone("lb-card", "The profile in the 5LB Telegram app: loyalty card and prize wheel, sample data"),
        phone("lb-home", "The 5LB home screen with a banner, search and bonus balance"),
        phone("lb-catalog", "The 5LB catalog with prices, stock and bonuses"),
        wide("shot-5lb", "The 5lb.pro store home page"),
      ],
    },
  },
  {
    slug: "medusa",
    name: "Medusa",
    stack: "Swift, TypeScript, React, Expo, Node.js, PostgreSQL, PHP, 1С",
    links: [["https://mda-medusa.ru", "mda-medusa.ru"], ["https://app.mda-platform.top", "Приложение"]],
    ru: {
      kind: "Сеть магазинов и франшиза",
      line: "54 000 человек копят бонусы, а касса сама считает скидки.",
      title: "Medusa: бонусная программа для сети из 40+ магазинов | кейс sysrootix",
      description: "Кейс сети Medusa: Telegram Mini App, приложение на SwiftUI, персональные скидки на кассе и соревнование продавцов. 54 000 участников программы.",
      h1: "Medusa",
      lead: ["Бонусная программа для сети и её франшизы.", "54 000 участников открывают карту в Telegram или приложении, а скидку на кассе применяет сама система."],
      role: "Архитектура, код, дизайн, поддержка",
      platforms: "Telegram, iOS, Android, веб",
      alt: "Бонусная карта Medusa на телефоне среди светящихся медуз",
      task: "Покупатель должен копить бонусы и получать свои скидки, а кассир не должен ничего вводить. И всё это в сети, где больше сорока магазинов и часть из них работает по франшизе.",
      did: [
        ["Telegram Mini App с характером", "Карта, акции, призы и магазины в одном месте. Стеклянная медуза и объёмные значки сделаны специально для неё."],
        ["Нативное приложение для iOS", "SwiftUI, виджет с балансом и команды Siri. Для Android сделана своя сборка на Expo."],
        ["Скидки, которые доходят до кассы", "Персональная скидка назначается в CRM, проходит через 1С и срабатывает на кассе без участия кассира."],
        ["Игра для продавцов", "Пятнадцать уровней, лиги магазинов и гонка новинок. Планы и премии продавец видит в телефоне."],
      ],
      how: ["Telegram, iOS, Android", "Сервер бонусов", "CRM", "1С и касса"],
      howNote: "Скидка проходит этот путь сама. Кассир просто считывает код с экрана.",
      numbers: [["40+", "магазинов"], ["54 000", "участников программы"], ["15", "уровней в игре для продавцов"]],
      shots: [
        phone("mda-card", "Бонусная карта в Telegram-приложении Medusa: баланс, статус и акции, данные вымышлены"),
        phone("mda-qr", "QR-код карты Medusa для кассы"),
        phone("mda-friend", "Приглашение друга в Medusa: по 300 бонусов каждому"),
      ],
    },
    en: {
      kind: "Store chain and franchise",
      line: "54,000 people collect bonuses and the till works out the discounts.",
      title: "Medusa: loyalty for a chain of 40+ stores | sysrootix case",
      description: "The Medusa chain: a Telegram Mini App, a SwiftUI app, personal discounts at the till and a game for staff. 54,000 members in the program.",
      h1: "Medusa",
      lead: ["A loyalty program for a chain and its franchise.", "54,000 members open their card in Telegram or the app, and the system applies the discount at the till by itself."],
      role: "Architecture, code, design, support",
      platforms: "Telegram, iOS, Android, web",
      alt: "The Medusa loyalty card on a phone among glowing jellyfish",
      task: "Customers should collect bonuses and get their own discounts while the cashier types nothing. And it has to work across more than forty stores, some of them franchised.",
      did: [
        ["A Telegram Mini App with character", "Card, offers, prizes and stores in one place. The glass jellyfish and the 3D icons were made just for it."],
        ["A native iOS app", "SwiftUI, a balance widget and Siri commands. Android has its own Expo build."],
        ["Discounts that reach the till", "A personal discount is set in the CRM, travels through 1C and works at the till without the cashier."],
        ["A game for the staff", "Fifteen levels, store leagues and a race for new products. Staff see plans and bonuses on their phones."],
      ],
      how: ["Telegram, iOS, Android", "Loyalty server", "CRM", "1C and the till"],
      howNote: "The discount travels this path on its own. The cashier only scans a code.",
      numbers: [["40+", "stores"], ["54,000", "program members"], ["15", "levels in the staff game"]],
      shots: [
        phone("mda-card", "The loyalty card in the Medusa Telegram app: balance, status and offers, sample data"),
        phone("mda-qr", "The Medusa card QR code for the till"),
        phone("mda-friend", "Inviting a friend to Medusa: 300 bonuses each"),
      ],
    },
  },
  {
    slug: "omut",
    name: "Omut",
    stack: "Swift, TDLib, Rust, PostgreSQL",
    links: [["https://omut.chat/ru/", "omut.chat"]],
    ru: {
      kind: "Свой продукт",
      line: "Telegram, WhatsApp и свой чат в одном приложении.",
      title: "Omut: мессенджер на Swift и Rust | кейс sysrootix",
      description: "Omut собирает Telegram, WhatsApp и собственный чат в одном приложении для iPhone, iPad и Mac. Swift, TDLib, сервер на Rust. Как он устроен.",
      h1: "Omut",
      lead: ["Мессенджер, который собирает переписки в одном месте.", "Telegram, WhatsApp и собственный чат в одном списке. Для iPhone, iPad и Mac, сейчас в бете."],
      role: "Идея, дизайн, приложение, сервер",
      platforms: "iPhone, iPad, Mac",
      alt: "Мессенджер Omut на телефоне у лесного омута",
      task: "Одни люди пишут в Telegram, другие в WhatsApp, и я всё время переключался между приложениями. Захотел один список, который ведёт себя так же быстро и привычно, как оригинал.",
      did: [
        ["Нативное приложение", "Один код на Swift для iPhone, iPad и Mac. Жесты, меню и прокрутка ведут себя так, как ждёшь от системы."],
        ["Три сети в одном списке", "Telegram подключён через официальную библиотеку TDLib, рядом WhatsApp и свой чат."],
        ["Сервер на Rust", "Сообщения, сессии и уведомления. Обновляется без остановки: новая версия поднимается рядом со старой."],
        ["Сайт на девяти языках", "Переводы, разметка для поиска и карта сайта собираются сами."],
      ],
      how: ["iPhone, iPad, Mac", "Шлюз на Rust", "Telegram, WhatsApp, Omut"],
      howNote: "Приложение видит одну ленту. Чем сети отличаются внутри, знает только сервер.",
      numbers: [["3", "сети в одном списке"], ["≈400", "тестов в приложении"], ["9", "языков у сайта"]],
      shots: [wide("shot-omut", "Главная страница omut.chat", 1440, 900)],
    },
    en: {
      kind: "Own product",
      line: "Telegram, WhatsApp and its own chat in one app.",
      title: "Omut: a messenger in Swift and Rust | sysrootix case",
      description: "Omut brings Telegram, WhatsApp and its own chat into one app for iPhone, iPad and Mac. Swift, TDLib and a Rust server. How it works.",
      h1: "Omut",
      lead: ["A messenger that keeps every conversation in one place.", "Telegram, WhatsApp and its own chat in a single list. For iPhone, iPad and Mac, now in beta."],
      role: "Idea, design, app, server",
      platforms: "iPhone, iPad, Mac",
      alt: "The Omut messenger on a phone by a forest whirlpool",
      task: "Some people write on Telegram, others on WhatsApp, and I kept switching between apps. I wanted one list that feels as quick and familiar as the original.",
      did: [
        ["A native app", "One Swift codebase for iPhone, iPad and Mac. Gestures, menus and scrolling behave the way the system taught you."],
        ["Three networks in one list", "Telegram runs on the official TDLib library, next to WhatsApp and Omut's own chat."],
        ["A Rust server", "Messages, sessions and notifications. It updates without stopping: the new version starts next to the old one."],
        ["A website in nine languages", "Translations, search markup and the sitemap build themselves."],
      ],
      how: ["iPhone, iPad, Mac", "Rust gateway", "Telegram, WhatsApp, Omut"],
      howNote: "The app sees one feed. Only the server knows how the networks differ.",
      numbers: [["3", "networks in one list"], ["≈400", "tests in the app"], ["9", "website languages"]],
      shots: [wide("shot-omut", "The omut.chat home page", 1440, 900)],
    },
  },
  {
    slug: "rootdesk",
    name: "RootDesk",
    stack: "Rust, TypeScript, Next.js, PostgreSQL",
    links: [["https://rootdesk.mda-platform.top/", "rootdesk.mda-platform.top"]],
    ru: {
      kind: "Рабочий инструмент",
      line: "Все вопросы покупателей в одном окне, с подсказками ИИ.",
      title: "RootDesk: единое окно поддержки для двух сетей | кейс sysrootix",
      description: "RootDesk собирает обращения из Telegram, WhatsApp, MAX и с сайта в одном окне. ИИ предлагает ответ, оператор отправляет. Rust и Next.js.",
      h1: "RootDesk",
      lead: ["Одно окно для всех вопросов покупателей.", "Telegram, WhatsApp, MAX и чат с сайта приходят в общий список. ИИ предлагает ответ, отправляет человек."],
      role: "Архитектура, дизайн, код",
      platforms: "Веб",
      alt: "Енот-телефонист в наушниках соединяет провода на старом коммутаторе",
      task: "Покупатели двух сетей писали куда удобно, а операторы держали открытыми четыре приложения. Часть вопросов терялась. Нужно было одно место, где видно всё и понятно, кто отвечает.",
      did: [
        ["Общий список обращений", "Четыре канала в одном окне. Оператор отвечает там же, ответ уходит туда, откуда написали."],
        ["Подсказка вместо пустого поля", "ИИ читает переписку и предлагает ответ. Отправить или поправить решает человек."],
        ["Две сети без путаницы", "Данные 5LB и Medusa разделены на уровне базы. Сотрудник видит только свою сеть."],
        ["Обновляется само", "Новое сообщение появляется через пару секунд, страницу перезагружать не нужно."],
      ],
      how: ["Telegram, WhatsApp, MAX, сайт", "Сервер на Rust", "Окно оператора", "Подсказки ИИ"],
      howNote: "Покупатели и цифры на экранах вымышленные. Настоящий кабинет открывается только сотрудникам.",
      numbers: [["4", "канала в одном окне"], ["2", "сети, данные разделены"], ["410", "тестов перед каждой выкладкой"]],
      shots: [wide("shot-rootdesk1", "Переписка в RootDesk: очередь обращений, диалог и карточка покупателя из CRM, данные вымышлены", 1440, 860), wide("shot-rootdesk2", "Статистика RootDesk: сколько обращений пришло и как быстро ответили, данные вымышлены", 1440, 860)],
    },
    en: {
      kind: "Internal tool",
      line: "Every customer question in one window, with AI suggestions.",
      title: "RootDesk: one support inbox for two chains | sysrootix case",
      description: "RootDesk brings messages from Telegram, WhatsApp, MAX and the website into one window. AI suggests a reply, a person sends it. Rust and Next.js.",
      h1: "RootDesk",
      lead: ["One window for every customer question.", "Telegram, WhatsApp, MAX and the website chat land in a shared list. AI suggests a reply, a person sends it."],
      role: "Architecture, design, code",
      platforms: "Web",
      alt: "A raccoon operator in a headset plugging cables into an old switchboard",
      task: "Customers of two chains wrote wherever it suited them, and the operators kept four apps open. Some questions got lost. They needed one place that shows everything and who is answering.",
      did: [
        ["A shared inbox", "Four channels in one window. The operator replies there and the answer goes back to where the question came from."],
        ["A suggestion, not a blank field", "AI reads the conversation and proposes a reply. A person decides to send or edit it."],
        ["Two chains, no mix-ups", "5LB and Medusa data are separated at the database level. Staff only see their own chain."],
        ["Updates itself", "A new message appears within a couple of seconds, no reload needed."],
      ],
      how: ["Telegram, WhatsApp, MAX, website", "Rust server", "Operator window", "AI suggestions"],
      howNote: "The customers and numbers on the screens are made up. Only staff can open the real one.",
      numbers: [["4", "channels in one window"], ["2", "chains, separated data"], ["410", "tests before every release"]],
      shots: [wide("shot-rootdesk1", "A RootDesk conversation: the queue, the dialog and the customer card from the CRM, sample data", 1440, 860), wide("shot-rootdesk2", "RootDesk statistics: how many requests came in and how fast they were answered, sample data", 1440, 860)],
    },
  },
]

export const caseBy = (slug: string) => cases.find((c) => c.slug === slug)!
export const caseText = (c: Case, lang: Lang) => c[lang]
/** Подписи ссылок, которые нужно перевести. */
export const linkLabel = (label: string, lang: Lang) => (lang === "en" && label === "Приложение" ? "App" : label)
