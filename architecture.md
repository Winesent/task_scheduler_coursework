# Архитектурные требования (`architecture.md`)

**Тема курсовой работы:** Разработка планировщика задач на день с уведомлениями и регулярными повторами с использованием библиотеки React.

---

## 1. Структура проекта

Проект организован как монорепозиторий из двух самостоятельных пакетов на TypeScript (ES-модули, `"type": "module"`):

1. **`ui-library/` (`@my-app/ui-library`)** — библиотека переиспользуемых UI-компонентов, типов предметной области и общих стилей для планировщика задач. Собирается в ES-модуль (`dist/index.js`), файл стилей (`dist/index.css`) и файлы деклараций TypeScript (`dist/index.d.ts`).
2. **`frontend/` (`frontend`)** — основное клиентское веб-приложение (SPA) на React, которое реализует маршрутизацию, вычисление расписания на выбранный день, сервисы уведомлений и хранения в `localStorage`, управление состоянием задач и страницы работы с повторами и напоминаниями, используя компоненты и типы из `@my-app/ui-library`.

### Структура папок и файлов

#### Корневая директория

```text
.
├── README.md          # Описание проекта, инструкция по запуску и скриншоты
├── architecture.md    # Архитектурные требования проекта
├── mvp.md             # Функциональные требования к MVP
├── .gitignore         # Исключение node_modules, dist, coverage, временных и служебных папок
├── images/            # Скриншоты работы приложения
├── ui-library/        # Пакет библиотеки общих компонентов
└── frontend/          # Пакет основного приложения
```

#### `ui-library/`

```text
ui-library/
├── eslint.config.js               # Конфигурация ESLint (flat config)
├── jest.config.ts                 # Конфигурация Jest + пороги покрытия
├── package.json                   # Зависимости и скрипты библиотеки
├── tsconfig.json                  # Конфигурация TypeScript для разработки и тестов
├── tsconfig.build.json            # Конфигурация TypeScript для сборки
├── vite.config.ts                 # Конфигурация Vite (режим library + vite-plugin-dts)
├── src/
│   ├── index.ts                   # Публичная точка входа (экспорт компонентов и типов)
│   ├── setupTests.ts              # Подключение матчеров @testing-library/jest-dom
│   ├── types.ts                   # Модели данных: Task, RepeatMode, Weekday, NewTaskData
│   └── components/
│       ├── components.css         # Общие стили компонентов библиотеки
│       ├── NotificationBadge.tsx  # Индикатор статуса и счётчика уведомлений
│       ├── RepeatRulePreview.tsx  # Карточка предпросмотра правила регулярного повтора
│       ├── TaskForm.tsx           # Форма создания задачи (название, время, дата, повтор, дни недели, напоминание)
│       └── TaskList.tsx           # Список задач с группировкой по часам
└── tests/
    ├── NotificationBadge.test.tsx # Юнит-тесты для NotificationBadge
    ├── RepeatRulePreview.test.tsx # Юнит-тесты для RepeatRulePreview
    ├── TaskForm.test.tsx          # Юнит-тесты для TaskForm
    └── TaskList.test.tsx          # Юнит-тесты для TaskList
```

#### `frontend/`

```text
frontend/
├── eslint.config.js               # Конфигурация ESLint (flat config)
├── index.html                     # HTML-шаблон приложения
├── jest.config.ts                 # Конфигурация Jest + маппинг @my-app/ui-library на исходники
├── package.json                   # Зависимости и скрипты приложения
├── tsconfig.json                  # Корневой tsconfig
├── tsconfig.app.json              # Конфигурация TypeScript для исходников приложения
├── tsconfig.node.json             # Конфигурация TypeScript для Vite
├── vite.config.ts                 # Конфигурация сборщика Vite
├── public/
│   └── vite.svg                   # Иконка приложения
├── src/
│   ├── main.tsx                   # Точка входа, подключение стилей библиотеки и рендер App
│   ├── App.tsx                    # Корневой компонент с TasksProvider и BrowserRouter
│   ├── AppRoutes.tsx              # Декларация дерева маршрутов приложения
│   ├── setupTests.ts              # Настройка окружения тестов (jest-dom, TextEncoder)
│   ├── styles.css                 # Стили макета, навигации, выбора даты, баннеров и страниц
│   ├── domain/
│   │   └── schedule.ts            # Расчёт повторов, фильтрация задач на день, время напоминания
│   ├── services/
│   │   ├── storage.ts             # Сервис сохранения задач и настроек уведомлений в localStorage
│   │   └── notifications.ts       # Планировщик напоминаний (таймеры, Browser Notification API, fallback)
│   ├── context/
│   │   ├── tasksContext.ts        # Контекст задач, начальные данные и хук useTasks
│   │   └── TasksProvider.tsx      # Провайдер состояния, расписания, хранения и уведомлений
│   ├── layouts/
│   │   └── MainLayout.tsx         # Общий каркас страниц (шапка, навигация, баннер напоминаний, Outlet)
│   ├── components/
│   │   ├── AppNavigation.tsx      # Навигационное меню по маршрутам приложения
│   │   └── DaySummary.tsx         # Сводка дня (прогресс выполнения и статус уведомлений)
│   └── pages/
│       ├── TodayPage.tsx          # Главная страница: выбор даты, сводка и план на день
│       ├── CreateTaskPage.tsx     # Страница создания новой задачи
│       ├── TaskDetailsPage.tsx    # Страница карточки задачи (параметризованный маршрут)
│       ├── RepeatsPage.tsx        # Страница регулярных повторов и ближайших дат
│       ├── NotificationsPage.tsx  # Центр уведомлений: разрешения, очередь и журнал срабатываний
│       └── NotFoundPage.tsx       # Страница ошибки 404
└── tests/
    ├── App.test.tsx               # Интеграционные тесты маршрутизации, UC-1 и уведомлений
    ├── schedule.test.ts           # Юнит-тесты доменной логики расписания и повторов
    └── notifications.test.ts      # Юнит-тесты сервисов хранения и планировщика напоминаний
```

---

## 2. Используемые библиотеки и инструменты

### Основные зависимости (`frontend`)

| Библиотека | Версия (`package.json`) | Назначение |
| --- | --- | --- |
| `react` | `^19.3.0` | Построение компонентного пользовательского интерфейса |
| `react-dom` | `^19.3.0` | Рендеринг React-приложения в DOM браузера |
| `react-router-dom` | `^7.18.5` | Клиентская маршрутизация, вложенные layout-маршруты и параметры URL |
| `@my-app/ui-library` | `file:../ui-library` (`1.0.0`) | Локальная библиотека общих UI-компонентов, типов и стилей |

### Инструменты разработки, сборки, линтинга и тестирования (`ui-library` и `frontend`)

| Пакет | Версия (`package.json`) | Назначение |
| --- | --- | --- |
| `typescript` | `~5.9.3` | Статическая типизация исходного кода и тестов |
| `vite` | `^7.1.11` (`frontend`), `^7.1.7` (`ui-library`) | Сборка приложения и библиотеки, dev-сервер |
| `@vitejs/plugin-react` | `^5.0.4` | Поддержка React Fast Refresh и JSX в Vite |
| `vite-plugin-dts` | `^5.1.2` (`ui-library`) | Генерация `.d.ts` файлов при сборке библиотеки |
| `eslint` | `^9.36.0` | Статический анализ и контроль стиля кода |
| `typescript-eslint` | `^8.45.0` | Правила ESLint для TypeScript |
| `eslint-plugin-import` | `^2.32.0` | Контроль порядка и группировки ES6-импортов |
| `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` | `^7.37.5`, `^7.1.1`, `^0.5.7` | Правила качества React-компонентов и хуков |
| `jest`, `jest-environment-jsdom`, `ts-jest` | `^30.2.0`, `^30.2.0`, `^29.4.5` | Среда запуска модульных и интеграционных тестов |
| `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event` | `^16.3.0`, `~6.9.1`, `^14.6.1` | Тестирование компонентов с имитацией действий пользователя |
| `identity-obj-proxy` | `^3.0.0` | Мокирование импортов CSS-файлов в Jest |

---

## 3. Модель данных и архитектурные слои

### Модель задачи (`ui-library/src/types.ts`)

- `RepeatMode`: `'none' | 'daily' | 'weekdays' | 'weekly'`
- `Weekday`: `0 | 1 | 2 | 3 | 4 | 5 | 6` (где `0` — воскресенье, `1` — понедельник, ..., `6` — суббота)
- `Task`:
  - `id: string` — уникальный идентификатор задачи;
  - `title: string` — название задачи;
  - `time: string` — время выполнения в формате `ЧЧ:ММ` (`00:00–24:00`);
  - `startDate: string` — дата начала действия задачи/серии в формате `YYYY-MM-DD`;
  - `repeat: RepeatMode` — режим регулярного повтора;
  - `daysOfWeek: Weekday[]` — выбранные дни недели (для режимов `weekdays` и `weekly`);
  - `reminderMinutes: number` — за сколько минут до начала задачи отправлять напоминание (`0`, `5`, `15`, `30`);
  - `completed: boolean` — флаг выполнения для однократных задач;
  - `completedDates?: string[]` — список дат (`YYYY-MM-DD`), в которые повторяющаяся задача была выполнена.

### Доменный слой расписания (`frontend/src/domain/schedule.ts`)

Отвечает за развёртывание правил повторов в расписание конкретного дня без побочных эффектов:
- `isTaskScheduledForDate(task, dateStr)` — проверяет, попадает ли задача на указанную дату с учётом `startDate`, `repeat` и `daysOfWeek` (`none` — только в `startDate`; `daily` — каждый день начиная с `startDate`; `weekdays` и `weekly` — в выбранные дни недели не раньше `startDate`).
- `getTasksForDate(tasks, dateStr)` — формирует отсортированное по времени расписание на выбранный день с вычислением статуса `completed` для этой конкретной даты через `completedDates`.
- `getNextOccurrenceDate(task, fromDateStr)` — вычисляет ближайшую дату следующего выполнения повторяющейся задачи.
- `getReminderTriggerTime(task, dateStr)` — вычисляет точную дату и время срабатывания напоминания как `time - reminderMinutes`.

### Слой сервисов (`frontend/src/services/`)

1. **`storage.ts`** — персистентное хранение в `localStorage`:
   - `loadTasks` / `saveTasks` — сохранение и восстановление списка задач с валидацией и безопасной нормализацией сохранённых записей;
   - `loadNotificationSettings` / `saveNotificationSettings` — хранение состояния включения/отключения напоминаний;
   - `loadFiredNotificationKeys` / `saveFiredNotificationKeys` — защита от повторного срабатывания уже отправленных напоминаний.
2. **`notifications.ts`** — клиентский планировщик напоминаний:
   - `getNotificationPermission` / `requestNotificationPermission` — проверка и запрос разрешения Browser Notification API;
   - `getScheduledRemindersForDate` / `getDueReminders` — построение очереди напоминаний на день и отбор срабатывающих напоминаний в актуальном временном окне;
   - `scheduleUpcomingReminders` — постановка и очистка таймеров (`setTimeout`) до времени напоминания;
   - `dispatchReminderNotification` — отправка системного уведомления `new Notification(...)` при статусе `granted` или автоматический fallback во встроенный баннер приложения и журнал (`channel: 'in-app'`) при отказе (`denied`), отсутствии запроса (`default`) или неподдерживаемости API (`unsupported`).

---

## 4. Разрабатываемые компоненты

### В рамках `ui-library`

- **`TaskForm`** (`src/components/TaskForm.tsx`) — контролируемая форма создания задачи с полями названия, времени (`00:00–24:00`), даты начала (`startDate`), режима повтора (`none`, `daily`, `weekdays`, `weekly`), выбора дней недели (`daysOfWeek`) и времени напоминания (`reminderMinutes`), встроенной русскоязычной валидацией и очисткой после отправки.
- **`TaskList`** (`src/components/TaskList.tsx`) — список задач, сортирующий элементы по возрастанию времени, группирующий их по часам, отображающий чекбоксы выполнения, бейджи повтора и времени напоминания, а также пустое состояние.
- **`NotificationBadge`** (`src/components/NotificationBadge.tsx`) — компактный индикатор состояния напоминаний (включены/отключены) и количества активных уведомлений.
- **`RepeatRulePreview`** (`src/components/RepeatRulePreview.tsx`) — карточка предпросмотра правила регулярного повтора с отображением даты начала, выбранных дней недели и времени напоминания.

### В рамках `frontend`

- **`MainLayout`** (`src/layouts/MainLayout.tsx`) — общий каркас страниц с шапкой, индикатором выбранной даты, навигацией, всплывающим баннером сработавших напоминаний, областью вывода дочерних маршрутов (`Outlet`) и подвалом.
- **`AppNavigation`** (`src/components/AppNavigation.tsx`) — панель ссылок (`NavLink`) для переключения между основными разделами планировщика.
- **`DaySummary`** (`src/components/DaySummary.tsx`) — сводка прогресса выполнения задач за выбранный день с прогресс-баром и индикатором `NotificationBadge`.
- **`TasksProvider`** (`src/context/TasksProvider.tsx`) — провайдер состояния задач и выбранной даты, синхронизирующий данные с `localStorage` и управляющий таймерами и разрешениями сервиса уведомлений.
- **Страницы (`src/pages/`)**: `TodayPage`, `CreateTaskPage`, `TaskDetailsPage`, `RepeatsPage`, `NotificationsPage`, `NotFoundPage`.

---

## 5. Структура роутинга

Маршрутизация настроена с помощью `BrowserRouter`, `Routes` и `Route` в `AppRoutes.tsx`. Все страницы рендерятся внутри вложенного layout-маршрута `MainLayout`:

| Маршрут | Страница / компонент | Вложенность и параметры | Назначение |
| --- | --- | --- | --- |
| `/` | `TodayPage` | `index`-маршрут внутри `MainLayout` | Главная страница: выбор даты, сводка дня, расписание задач на выбранный день, ссылки на детали |
| `/tasks/new` | `CreateTaskPage` | Дочерний маршрут внутри `MainLayout` | Страница создания новой задачи с выбором даты, повтора, дней недели и напоминания |
| `/tasks/:taskId` | `TaskDetailsPage` | Параметризованный маршрут (`:taskId`) внутри `MainLayout` | Карточка конкретной задачи: статус на дату, время, дата начала, правило повтора и напоминание |
| `/repeats` | `RepeatsPage` | Дочерний маршрут внутри `MainLayout` | Список повторяющихся задач с предпросмотром правил и ближайшей датой выполнения |
| `/notifications` | `NotificationsPage` | Дочерний маршрут внутри `MainLayout` | Центр напоминаний: статус Browser Notification API, кнопка запроса/тестирования, очередь на сегодня и журнал срабатываний |
| `*` | `NotFoundPage` | Fallback-маршрут внутри `MainLayout` | Обработка несуществующих адресов (страница 404) |

**Защищённые маршруты:** в рамках первой версии (MVP) приложение работает локально в браузере без серверной авторизации и учётных записей, поэтому маршруты, требующие аутентификации, не предусмотрены.

---

## 6. Использование библиотеки общих компонентов основным приложением

1. **Подключение пакета:** `frontend` подключает библиотеку `@my-app/ui-library` через локальную файловую зависимость `"@my-app/ui-library": "file:../ui-library"` в `frontend/package.json`.
2. **Стили:** в `frontend/src/main.tsx` импортируется собранный файл стилей библиотеки `@my-app/ui-library/style.css`.
3. **Компоненты и типы:**
   - `TodayPage` импортирует и отображает `TaskList`;
   - `CreateTaskPage` импортирует и отображает `TaskForm`;
   - `DaySummary`, `TaskDetailsPage` и `NotificationsPage` импортируют и отображают `NotificationBadge`;
   - `TaskDetailsPage` и `RepeatsPage` импортируют и отображают `RepeatRulePreview`;
   - модели `Task`, `NewTaskData`, `Weekday` импортируются в `domain/schedule.ts`, `services/storage.ts`, `services/notifications.ts`, `TasksProvider`, `tasksContext` и `DaySummary`.
4. **Тестирование:** в `frontend/jest.config.ts` импорт `@my-app/ui-library` направлен через `moduleNameMapper` на исходный файл `../ui-library/src/index.ts`, а алиасы `react` и `react-dom` — на единый экземпляр React в `frontend/node_modules`, что позволяет запускать интеграционные тесты без дублирования React и до пересборки `dist/`.
