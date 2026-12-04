import type { RepeatMode, Task, Weekday } from '@my-app/ui-library'

export const TASKS_STORAGE_KEY = 'task-scheduler:tasks:v1'
export const NOTIFICATION_SETTINGS_KEY = 'task-scheduler:notification-settings:v1'
export const FIRED_NOTIFICATIONS_KEY = 'task-scheduler:fired-notifications:v1'

export interface NotificationSettings {
  enabled: boolean
}

const validRepeatModes: RepeatMode[] = ['none', 'daily', 'weekdays', 'weekly']

function isValidWeekday(value: unknown): value is Weekday {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 6
}

function normalizeTask(raw: unknown, fallbackDate: string): Task | null {
  if (!raw || typeof raw !== 'object') {
    return null
  }

  const candidate = raw as Record<string, unknown>

  if (typeof candidate.id !== 'string' || typeof candidate.title !== 'string' || typeof candidate.time !== 'string') {
    return null
  }

  const repeat: RepeatMode = validRepeatModes.includes(candidate.repeat as RepeatMode)
    ? (candidate.repeat as RepeatMode)
    : 'none'

  const startDate = typeof candidate.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(candidate.startDate)
    ? candidate.startDate
    : fallbackDate

  const daysOfWeek = Array.isArray(candidate.daysOfWeek)
    ? candidate.daysOfWeek.filter(isValidWeekday)
    : []

  const reminderMinutes = typeof candidate.reminderMinutes === 'number' && candidate.reminderMinutes >= 0
    ? candidate.reminderMinutes
    : 15

  const completed = Boolean(candidate.completed)
  const completedDates = Array.isArray(candidate.completedDates)
    ? candidate.completedDates.filter((item): item is string => typeof item === 'string')
    : completed
      ? [startDate]
      : []

  return {
    id: candidate.id,
    title: candidate.title,
    time: candidate.time,
    startDate,
    repeat,
    daysOfWeek,
    reminderMinutes,
    completed,
    completedDates,
  }
}

function getSafeStorage(): Storage | null {
  try {
    return typeof globalThis.localStorage !== 'undefined' ? globalThis.localStorage : null
  } catch {
    return null
  }
}

export function loadTasks(fallbackTasks: Task[], fallbackDate: string): Task[] {
  const storage = getSafeStorage()

  if (!storage) {
    return fallbackTasks
  }

  try {
    const raw = storage.getItem(TASKS_STORAGE_KEY)

    if (!raw) {
      return fallbackTasks
    }

    const parsed: unknown = JSON.parse(raw)

    if (!Array.isArray(parsed)) {
      return fallbackTasks
    }

    const normalized = parsed
      .map((item) => normalizeTask(item, fallbackDate))
      .filter((item): item is Task => item !== null)

    return normalized.length > 0 || parsed.length === 0 ? normalized : fallbackTasks
  } catch {
    return fallbackTasks
  }
}

export function saveTasks(tasks: Task[]): void {
  const storage = getSafeStorage()

  if (!storage) {
    return
  }

  try {
    storage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks))
  } catch {
    // Игнорируем ошибку квоты или недоступности localStorage
  }
}

export function loadNotificationSettings(): NotificationSettings {
  const storage = getSafeStorage()

  if (!storage) {
    return { enabled: true }
  }

  try {
    const raw = storage.getItem(NOTIFICATION_SETTINGS_KEY)

    if (!raw) {
      return { enabled: true }
    }

    const parsed = JSON.parse(raw) as Partial<NotificationSettings>

    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
    }
  } catch {
    return { enabled: true }
  }
}

export function saveNotificationSettings(settings: NotificationSettings): void {
  const storage = getSafeStorage()

  if (!storage) {
    return
  }

  try {
    storage.setItem(NOTIFICATION_SETTINGS_KEY, JSON.stringify(settings))
  } catch {
    // Игнорируем ошибку квоты или недоступности localStorage
  }
}

export function loadFiredNotificationKeys(): string[] {
  const storage = getSafeStorage()

  if (!storage) {
    return []
  }

  try {
    const raw = storage.getItem(FIRED_NOTIFICATIONS_KEY)

    if (!raw) {
      return []
    }

    const parsed: unknown = JSON.parse(raw)

    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed.filter((item): item is string => typeof item === 'string')
  } catch {
    return []
  }
}

export function saveFiredNotificationKeys(keys: string[]): void {
  const storage = getSafeStorage()

  if (!storage) {
    return
  }

  try {
    storage.setItem(FIRED_NOTIFICATIONS_KEY, JSON.stringify(keys))
  } catch {
    // Игнорируем ошибку квоты или недоступности localStorage
  }
}
