import type { RepeatMode, Weekday } from '../types'
import './components.css'

export interface RepeatRulePreviewProps {
  repeat: RepeatMode
  taskTitle?: string
  startDate?: string
  daysOfWeek?: Weekday[]
  reminderMinutes?: number
}

const repeatDescriptions: Record<RepeatMode, string> = {
  none: 'Однократная задача без автоматического повтора.',
  daily: 'Задача повторяется ежедневно в указанное время.',
  weekdays: 'Задача повторяется с понедельника по пятницу.',
  weekly: 'Задача повторяется еженедельно в выбранные дни недели.',
}

const repeatTitles: Record<RepeatMode, string> = {
  none: 'Без повтора',
  daily: 'Каждый день',
  weekdays: 'По будням',
  weekly: 'Раз в неделю',
}

const weekdayShortLabels: Record<Weekday, string> = {
  1: 'Пн',
  2: 'Вт',
  3: 'Ср',
  4: 'Чт',
  5: 'Пт',
  6: 'Сб',
  0: 'Вс',
}

const weekdayDisplayOrder: Weekday[] = [1, 2, 3, 4, 5, 6, 0]

function formatWeekdays(days: Weekday[]): string {
  const ordered = weekdayDisplayOrder.filter((day) => days.includes(day))

  return ordered.map((day) => weekdayShortLabels[day]).join(', ')
}

function formatReminderText(minutes: number): string {
  if (minutes <= 0) {
    return 'в момент начала'
  }

  return `за ${minutes} мин.`
}

export function RepeatRulePreview({
  repeat,
  taskTitle,
  startDate,
  daysOfWeek,
  reminderMinutes,
}: RepeatRulePreviewProps) {
  const showDays = (repeat === 'weekdays' || repeat === 'weekly') && daysOfWeek && daysOfWeek.length > 0

  return (
    <article className="repeat-preview">
      <div className="repeat-preview__header">
        <span className="repeat-badge">
          <span aria-hidden="true">↻</span> {repeatTitles[repeat]}
        </span>
        {taskTitle && <strong className="repeat-preview__title">{taskTitle}</strong>}
      </div>
      <p className="repeat-preview__description">{repeatDescriptions[repeat]}</p>
      {(startDate || showDays || reminderMinutes !== undefined) && (
        <div className="repeat-preview__meta">
          {startDate && <span>Дата начала: {startDate}</span>}
          {showDays && <span>Дни: {formatWeekdays(daysOfWeek)}</span>}
          {reminderMinutes !== undefined && <span>Напоминание: {formatReminderText(reminderMinutes)}</span>}
        </div>
      )}
    </article>
  )
}
