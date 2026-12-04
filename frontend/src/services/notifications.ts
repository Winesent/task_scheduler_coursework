import {
  formatReminderLead,
  getReminderTriggerTime,
  getTaskOccurrenceDateTime,
  getTasksForDate,
} from '../domain/schedule'

import type { Task } from '@my-app/ui-library'

export type NotificationPermissionState = 'granted' | 'denied' | 'default' | 'unsupported'
export type NotificationChannel = 'browser' | 'in-app'

export interface ScheduledReminder {
  key: string
  taskId: string
  taskTitle: string
  taskTime: string
  date: string
  reminderMinutes: number
  triggerAt: Date
  occurrenceAt: Date
}

export interface DeliveredNotification {
  key: string
  taskId: string
  taskTitle: string
  taskTime: string
  reminderMinutes: number
  firedAt: string
  channel: NotificationChannel
  message: string
}

const REMINDER_GRACE_MS = 15 * 60_000
const MAX_TIMEOUT_MS = 24 * 60 * 60_000

export function buildReminderKey(taskId: string, date: string, time: string, reminderMinutes: number): string {
  return `${taskId}:${date}:${time}:${reminderMinutes}`
}

export function getNotificationPermission(): NotificationPermissionState {
  if (typeof globalThis.Notification === 'undefined') {
    return 'unsupported'
  }

  return globalThis.Notification.permission
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof globalThis.Notification === 'undefined') {
    return 'unsupported'
  }

  try {
    const permission = await globalThis.Notification.requestPermission()

    return permission
  } catch {
    return getNotificationPermission()
  }
}

export function getScheduledRemindersForDate(tasks: Task[], dateStr: string): ScheduledReminder[] {
  const dayTasks = getTasksForDate(tasks, dateStr).filter((task) => !task.completed)

  return dayTasks
    .map((task) => {
      const triggerAt = getReminderTriggerTime(task, dateStr)
      const occurrenceAt = getTaskOccurrenceDateTime(task, dateStr)

      if (!triggerAt || !occurrenceAt) {
        return null
      }

      return {
        key: buildReminderKey(task.id, dateStr, task.time, task.reminderMinutes),
        taskId: task.id,
        taskTitle: task.title,
        taskTime: task.time,
        date: dateStr,
        reminderMinutes: task.reminderMinutes,
        triggerAt,
        occurrenceAt,
      }
    })
    .filter((item): item is ScheduledReminder => item !== null)
}

export function getDueReminders(
  tasks: Task[],
  dateStr: string,
  now: Date,
  firedKeys: Set<string>,
): ScheduledReminder[] {
  const nowMs = now.getTime()

  return getScheduledRemindersForDate(tasks, dateStr).filter((reminder) => {
    if (firedKeys.has(reminder.key)) {
      return false
    }

    const triggerMs = reminder.triggerAt.getTime()
    const graceEndMs = reminder.occurrenceAt.getTime() + REMINDER_GRACE_MS

    return triggerMs <= nowMs && nowMs <= graceEndMs
  })
}

export function formatTimeFromDate(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')

  return `${hours}:${minutes}`
}

export function dispatchReminderNotification(
  reminder: ScheduledReminder,
  permission: NotificationPermissionState,
  now: Date = new Date(),
): DeliveredNotification {
  const leadText = formatReminderLead(reminder.reminderMinutes).toLowerCase()
  const message = `Задача «${reminder.taskTitle}» в ${reminder.taskTime} (${leadText}).`

  let channel: NotificationChannel = 'in-app'

  if (permission === 'granted' && typeof globalThis.Notification !== 'undefined') {
    try {
      new globalThis.Notification(`Напоминание: ${reminder.taskTitle}`, {
        body: `Запланировано на ${reminder.taskTime} (${leadText}).`,
        tag: reminder.key,
      })
      channel = 'browser'
    } catch {
      channel = 'in-app'
    }
  }

  return {
    key: reminder.key,
    taskId: reminder.taskId,
    taskTitle: reminder.taskTitle,
    taskTime: reminder.taskTime,
    reminderMinutes: reminder.reminderMinutes,
    firedAt: formatTimeFromDate(now),
    channel,
    message,
  }
}

export function scheduleUpcomingReminders(
  reminders: ScheduledReminder[],
  now: Date,
  firedKeys: Set<string>,
  onDue: (reminder: ScheduledReminder) => void,
): () => void {
  const timerIds: ReturnType<typeof setTimeout>[] = []
  const nowMs = now.getTime()

  for (const reminder of reminders) {
    if (firedKeys.has(reminder.key)) {
      continue
    }

    const delay = reminder.triggerAt.getTime() - nowMs

    if (delay > 0 && delay <= MAX_TIMEOUT_MS) {
      const id = setTimeout(() => {
        onDue(reminder)
      }, delay)

      timerIds.push(id)
    }
  }

  return () => {
    for (const id of timerIds) {
      clearTimeout(id)
    }
  }
}
