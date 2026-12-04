import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals'

import {
  dispatchReminderNotification,
  getDueReminders,
  getNotificationPermission,
  requestNotificationPermission,
  scheduleUpcomingReminders,
  type ScheduledReminder,
} from '../src/services/notifications'
import {
  loadNotificationSettings,
  loadTasks,
  saveNotificationSettings,
  saveTasks,
  TASKS_STORAGE_KEY,
} from '../src/services/storage'

import type { Task } from '@my-app/ui-library'

const sampleTask: Task = {
  id: 't1',
  title: 'Созвон',
  time: '10:30',
  startDate: '2026-12-04',
  repeat: 'none',
  daysOfWeek: [],
  reminderMinutes: 15,
  completed: false,
  completedDates: [],
}

describe('services/storage и services/notifications', () => {
  const originalNotification = globalThis.Notification

  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    jest.useRealTimers()
    globalThis.Notification = originalNotification
  })

  test('сохраняет и загружает задачи и настройки уведомлений в localStorage', () => {
    expect(loadTasks([sampleTask], '2026-12-04')).toEqual([sampleTask])

    saveTasks([sampleTask])
    expect(loadTasks([], '2026-12-04')).toEqual([sampleTask])

    localStorage.setItem(TASKS_STORAGE_KEY, 'not-json')
    expect(loadTasks([sampleTask], '2026-12-04')).toEqual([sampleTask])

    saveNotificationSettings({ enabled: false })
    expect(loadNotificationSettings()).toEqual({ enabled: false })
  })

  test('корректно обрабатывает отсутствие Notification API, разрешение и отказ', async () => {
    Object.defineProperty(globalThis, 'Notification', {
      configurable: true,
      writable: true,
      value: undefined,
    })

    expect(getNotificationPermission()).toBe('unsupported')
    await expect(requestNotificationPermission()).resolves.toBe('unsupported')

    const reminder: ScheduledReminder = {
      key: 't1:2026-12-04:10:30:15',
      taskId: 't1',
      taskTitle: 'Созвон',
      taskTime: '10:30',
      date: '2026-12-04',
      reminderMinutes: 15,
      triggerAt: new Date('2026-12-04T10:15:00'),
      occurrenceAt: new Date('2026-12-04T10:30:00'),
    }

    const fallbackResult = dispatchReminderNotification(reminder, 'denied', new Date('2026-12-04T10:15:00'))

    expect(fallbackResult.channel).toBe('in-app')
    expect(fallbackResult.message).toContain('Созвон')

    const mockNotification = jest.fn()

    Object.defineProperty(mockNotification, 'permission', { value: 'granted' })
    Object.defineProperty(mockNotification, 'requestPermission', {
      value: jest.fn(async () => 'granted' as NotificationPermission),
    })
    Object.defineProperty(globalThis, 'Notification', {
      configurable: true,
      writable: true,
      value: mockNotification,
    })

    expect(getNotificationPermission()).toBe('granted')
    await expect(requestNotificationPermission()).resolves.toBe('granted')

    const browserResult = dispatchReminderNotification(reminder, 'granted', new Date('2026-12-04T10:15:00'))

    expect(browserResult.channel).toBe('browser')
    expect(mockNotification).toHaveBeenCalledTimes(1)
  })

  test('находит активные напоминания в окне срабатывания и планирует таймеры', () => {
    jest.useFakeTimers()
    const now = new Date('2026-12-04T10:16:00')
    const due = getDueReminders([sampleTask], '2026-12-04', now, new Set())

    expect(due).toHaveLength(1)
    expect(due[0].taskId).toBe('t1')

    const alreadyFired = getDueReminders([sampleTask], '2026-12-04', now, new Set([due[0].key]))

    expect(alreadyFired).toHaveLength(0)

    const onDue = jest.fn()
    const cancel = scheduleUpcomingReminders(
      [
        {
          ...due[0],
          triggerAt: new Date('2026-12-04T10:17:00'),
        },
      ],
      now,
      new Set(),
      onDue,
    )

    jest.advanceTimersByTime(60_000)
    expect(onDue).toHaveBeenCalledTimes(1)
    cancel()
  })
})
