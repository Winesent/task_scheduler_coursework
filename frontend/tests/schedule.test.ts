import { describe, expect, test } from '@jest/globals'

import {
  formatDisplayDate,
  formatReminderLead,
  getNextOccurrenceDate,
  getReminderTriggerTime,
  getTasksForDate,
  isTaskScheduledForDate,
  shiftDate,
} from '../src/domain/schedule'

import type { Task } from '@my-app/ui-library'

const baseTasks: Task[] = [
  {
    id: 'once',
    title: 'Разовая задача',
    time: '12:00',
    startDate: '2026-12-04',
    repeat: 'none',
    daysOfWeek: [],
    reminderMinutes: 15,
    completed: false,
    completedDates: [],
  },
  {
    id: 'daily',
    title: 'Ежедневная задача',
    time: '08:00',
    startDate: '2026-12-04',
    repeat: 'daily',
    daysOfWeek: [],
    reminderMinutes: 0,
    completed: false,
    completedDates: ['2026-12-04'],
  },
  {
    id: 'weekdays',
    title: 'Будняя задача',
    time: '09:30',
    startDate: '2026-12-04',
    repeat: 'weekdays',
    daysOfWeek: [1, 2, 3, 4, 5],
    reminderMinutes: 10,
    completed: false,
    completedDates: [],
  },
  {
    id: 'weekly',
    title: 'Еженедельная задача',
    time: '18:00',
    startDate: '2026-12-04',
    repeat: 'weekly',
    daysOfWeek: [5],
    reminderMinutes: 30,
    completed: false,
    completedDates: [],
  },
]

describe('domain/schedule', () => {
  test('разворачивает задачи в расписание на конкретный будний день и выходной', () => {
    const fridayTasks = getTasksForDate(baseTasks, '2026-12-04')

    expect(fridayTasks.map((task) => task.id)).toEqual(['daily', 'weekdays', 'once', 'weekly'])
    expect(fridayTasks[0].completed).toBe(true)

    const saturdayTasks = getTasksForDate(baseTasks, '2026-12-05')

    expect(saturdayTasks.map((task) => task.id)).toEqual(['daily'])
    expect(saturdayTasks[0].completed).toBe(false)

    const nextFridayTasks = getTasksForDate(baseTasks, '2026-12-11')

    expect(nextFridayTasks.map((task) => task.id)).toEqual(['daily', 'weekdays', 'weekly'])
  })

  test('не включает задачи до их даты начала и при невалидной дате', () => {
    expect(isTaskScheduledForDate(baseTasks[1], '2026-12-03')).toBe(false)
    expect(isTaskScheduledForDate(baseTasks[0], 'invalid-date')).toBe(false)
    expect(isTaskScheduledForDate(baseTasks[0], '2026-02-30')).toBe(false)

    const fallbackWeekdaysTask: Task = { ...baseTasks[2], daysOfWeek: [] }
    const fallbackWeeklyTask: Task = { ...baseTasks[3], daysOfWeek: [] }

    expect(isTaskScheduledForDate(fallbackWeekdaysTask, '2026-12-04')).toBe(true)
    expect(isTaskScheduledForDate(fallbackWeekdaysTask, '2026-12-05')).toBe(false)
    expect(isTaskScheduledForDate(fallbackWeeklyTask, '2026-12-11')).toBe(true)
  })

  test('вычисляет ближайшую дату повторения и время напоминания', () => {
    expect(getNextOccurrenceDate(baseTasks[2], '2026-12-05')).toBe('2026-12-07')
    expect(getNextOccurrenceDate(baseTasks[3], '2026-12-05')).toBe('2026-12-11')
    expect(getNextOccurrenceDate(baseTasks[0], '2026-12-05')).toBeNull()
    expect(getNextOccurrenceDate(baseTasks[0], 'invalid')).toBeNull()

    const trigger = getReminderTriggerTime(baseTasks[2], '2026-12-04')

    expect(trigger?.getHours()).toBe(9)
    expect(trigger?.getMinutes()).toBe(20)
    expect(getReminderTriggerTime({ ...baseTasks[0], time: 'bad' }, '2026-12-04')).toBeNull()
  })

  test('форматирует даты и подписи напоминаний', () => {
    expect(shiftDate('2026-12-04', 1)).toBe('2026-12-05')
    expect(formatDisplayDate('2026-12-04')).toBe('4 декабря, пт')
    expect(formatDisplayDate('bad-date')).toBe('bad-date')
    expect(formatReminderLead(0)).toBe('В момент начала')
    expect(formatReminderLead(15)).toBe('За 15 мин.')
  })
})
