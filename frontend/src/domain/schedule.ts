import type { Task, Weekday } from '@my-app/ui-library'

const weekdayNamesShort: Record<Weekday, string> = {
  0: 'вс',
  1: 'пн',
  2: 'вт',
  3: 'ср',
  4: 'чт',
  5: 'пт',
  6: 'сб',
}

const monthNamesGenitive = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
]

export function formatLocalDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export function parseLocalDate(dateStr: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return null
  }

  const [year, month, day] = dateStr.split('-').map(Number)
  const date = new Date(year, month - 1, day)

  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null
  }

  return date
}

export function getTodayDateString(now: Date = new Date()): string {
  return formatLocalDate(now)
}

export function shiftDate(dateStr: string, offsetDays: number): string {
  const parsed = parseLocalDate(dateStr) ?? new Date()
  const shifted = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate() + offsetDays)

  return formatLocalDate(shifted)
}

export function getWeekday(dateStr: string): Weekday {
  const parsed = parseLocalDate(dateStr)

  if (!parsed) {
    return 1
  }

  return parsed.getDay() as Weekday
}

export function formatDisplayDate(dateStr: string): string {
  const parsed = parseLocalDate(dateStr)

  if (!parsed) {
    return dateStr
  }

  const day = parsed.getDate()
  const month = monthNamesGenitive[parsed.getMonth()]
  const weekday = weekdayNamesShort[parsed.getDay() as Weekday]

  return `${day} ${month}, ${weekday}`
}

export function isTaskCompletedOnDate(task: Task, dateStr: string): boolean {
  if (task.repeat === 'none') {
    return task.completed || Boolean(task.completedDates?.includes(dateStr))
  }

  return Boolean(task.completedDates?.includes(dateStr))
}

export function isTaskScheduledForDate(task: Task, dateStr: string): boolean {
  if (!parseLocalDate(dateStr) || !parseLocalDate(task.startDate)) {
    return false
  }

  if (dateStr < task.startDate) {
    return false
  }

  if (task.repeat === 'none') {
    return dateStr === task.startDate
  }

  if (task.repeat === 'daily') {
    return true
  }

  const weekday = getWeekday(dateStr)

  if (task.repeat === 'weekdays') {
    if (task.daysOfWeek.length > 0) {
      return task.daysOfWeek.includes(weekday)
    }

    return weekday >= 1 && weekday <= 5
  }

  if (task.daysOfWeek.length > 0) {
    return task.daysOfWeek.includes(weekday)
  }

  return weekday === getWeekday(task.startDate)
}

function taskMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)

  return hours * 60 + minutes
}

export function getTasksForDate(tasks: Task[], dateStr: string): Task[] {
  return tasks
    .filter((task) => isTaskScheduledForDate(task, dateStr))
    .map((task) => ({
      ...task,
      completed: isTaskCompletedOnDate(task, dateStr),
    }))
    .sort((first, second) => taskMinutes(first.time) - taskMinutes(second.time))
}

export function getNextOccurrenceDate(task: Task, fromDateStr: string): string | null {
  if (!parseLocalDate(fromDateStr) || !parseLocalDate(task.startDate)) {
    return null
  }

  if (task.repeat === 'none') {
    return task.startDate >= fromDateStr ? task.startDate : null
  }

  const searchStart = fromDateStr >= task.startDate ? fromDateStr : task.startDate

  for (let offset = 0; offset < 14; offset += 1) {
    const candidate = shiftDate(searchStart, offset)

    if (isTaskScheduledForDate(task, candidate)) {
      return candidate
    }
  }

  return null
}

export function getTaskOccurrenceDateTime(task: Task, dateStr: string): Date | null {
  const parsed = parseLocalDate(dateStr)

  if (!parsed || !/^(?:(?:[01]\d|2[0-3]):[0-5]\d|24:00)$/.test(task.time)) {
    return null
  }

  const [hours, minutes] = task.time.split(':').map(Number)

  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), hours, minutes, 0, 0)
}

export function getReminderTriggerTime(task: Task, dateStr: string): Date | null {
  const occurrence = getTaskOccurrenceDateTime(task, dateStr)

  if (!occurrence) {
    return null
  }

  return new Date(occurrence.getTime() - task.reminderMinutes * 60_000)
}

export function formatReminderLead(reminderMinutes: number): string {
  if (reminderMinutes <= 0) {
    return 'В момент начала'
  }

  return `За ${reminderMinutes} мин.`
}
