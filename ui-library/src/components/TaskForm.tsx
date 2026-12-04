import { useState, type FormEvent } from 'react'

import type { NewTaskData, RepeatMode, Weekday } from '../types'
import './components.css'

export interface TaskFormProps {
  onSubmit: (task: NewTaskData) => void
  defaultDate?: string
}

const repeatOptions: { value: RepeatMode; label: string }[] = [
  { value: 'none', label: 'Без повтора' },
  { value: 'daily', label: 'Каждый день' },
  { value: 'weekdays', label: 'По будням' },
  { value: 'weekly', label: 'Раз в неделю' },
]

const reminderOptions: { value: number; label: string }[] = [
  { value: 0, label: 'В момент начала' },
  { value: 5, label: 'За 5 минут' },
  { value: 15, label: 'За 15 минут' },
  { value: 30, label: 'За 30 минут' },
]

const weekdayOptions: { value: Weekday; label: string }[] = [
  { value: 1, label: 'Пн' },
  { value: 2, label: 'Вт' },
  { value: 3, label: 'Ср' },
  { value: 4, label: 'Чт' },
  { value: 5, label: 'Пт' },
  { value: 6, label: 'Сб' },
  { value: 0, label: 'Вс' },
]

const defaultWorkdays: Weekday[] = [1, 2, 3, 4, 5]

function getTodayIsoDate(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function isValidTime(value: string): boolean {
  return /^(?:(?:[01]\d|2[0-3]):[0-5]\d|24:00)$/.test(value)
}

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)

  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

function getDateWeekday(dateValue: string): Weekday {
  if (!isValidIsoDate(dateValue)) {
    return 1
  }

  const [year, month, day] = dateValue.split('-').map(Number)

  return new Date(year, month - 1, day).getDay() as Weekday
}

export function TaskForm({ onSubmit, defaultDate }: TaskFormProps) {
  const initialDate = defaultDate && isValidIsoDate(defaultDate) ? defaultDate : getTodayIsoDate()
  const [title, setTitle] = useState('')
  const [time, setTime] = useState('')
  const [startDate, setStartDate] = useState(initialDate)
  const [repeat, setRepeat] = useState<RepeatMode>('none')
  const [daysOfWeek, setDaysOfWeek] = useState<Weekday[]>([])
  const [reminderMinutes, setReminderMinutes] = useState(15)
  const [errors, setErrors] = useState<{ title?: string; time?: string; startDate?: string; daysOfWeek?: string }>({})

  const needsWeekdays = repeat === 'weekdays' || repeat === 'weekly'

  function handleRepeatChange(nextRepeat: RepeatMode) {
    setRepeat(nextRepeat)

    if (nextRepeat === 'weekdays') {
      setDaysOfWeek(defaultWorkdays)
    } else if (nextRepeat === 'weekly') {
      setDaysOfWeek([getDateWeekday(startDate)])
    } else {
      setDaysOfWeek([])
    }
  }

  function handleWeekdayToggle(day: Weekday) {
    setDaysOfWeek((current) => (
      current.includes(day) ? current.filter((item) => item !== day) : [...current, day]
    ))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors: { title?: string; time?: string; startDate?: string; daysOfWeek?: string } = {}

    if (!title.trim()) {
      nextErrors.title = 'Введите название задачи.'
    }

    if (!time) {
      nextErrors.time = 'Укажите время выполнения.'
    } else if (!isValidTime(time)) {
      nextErrors.time = 'Введите время в формате 00:00–24:00.'
    }

    if (!startDate || !isValidIsoDate(startDate)) {
      nextErrors.startDate = 'Укажите корректную дату начала.'
    }

    if (needsWeekdays && daysOfWeek.length === 0) {
      nextErrors.daysOfWeek = 'Выберите хотя бы один день недели.'
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    const normalizedDays = needsWeekdays
      ? weekdayOptions.map((item) => item.value).filter((day) => daysOfWeek.includes(day))
      : []

    onSubmit({
      title: title.trim(),
      time,
      startDate,
      repeat,
      daysOfWeek: normalizedDays,
      reminderMinutes,
    })

    setTitle('')
    setTime('')
    setStartDate(initialDate)
    setRepeat('none')
    setDaysOfWeek([])
    setReminderMinutes(15)
    setErrors({})
  }

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <div className="task-form__field task-form__field--title">
        <label htmlFor="task-title">Название задачи</label>
        <input
          id="task-title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.currentTarget.value)}
          placeholder="Например, прочитать главу книги"
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'task-title-error' : undefined}
          required
        />
        {errors.title && (
          <p className="field-error" id="task-title-error" role="alert">
            {errors.title}
          </p>
        )}
      </div>

      <div className="task-form__field">
        <label htmlFor="task-time">Время</label>
        <input
          id="task-time"
          type="text"
          value={time}
          onChange={(event) => setTime(event.currentTarget.value)}
          placeholder="Например, 18:30"
          inputMode="text"
          maxLength={5}
          autoComplete="off"
          aria-invalid={Boolean(errors.time)}
          aria-describedby={errors.time ? 'task-time-error' : undefined}
          required
        />
        {errors.time && (
          <p className="field-error" id="task-time-error" role="alert">
            {errors.time}
          </p>
        )}
      </div>

      <div className="task-form__field">
        <label htmlFor="task-start-date">Дата начала</label>
        <input
          id="task-start-date"
          type="date"
          value={startDate}
          onChange={(event) => setStartDate(event.currentTarget.value)}
          aria-invalid={Boolean(errors.startDate)}
          aria-describedby={errors.startDate ? 'task-start-date-error' : undefined}
          required
        />
        {errors.startDate && (
          <p className="field-error" id="task-start-date-error" role="alert">
            {errors.startDate}
          </p>
        )}
      </div>

      <div className="task-form__field">
        <label htmlFor="task-repeat">Повтор</label>
        <select
          id="task-repeat"
          value={repeat}
          onChange={(event) => handleRepeatChange(event.currentTarget.value as RepeatMode)}
        >
          {repeatOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="task-form__field">
        <label htmlFor="task-reminder">Напоминание</label>
        <select
          id="task-reminder"
          value={reminderMinutes}
          onChange={(event) => setReminderMinutes(Number(event.currentTarget.value))}
        >
          {reminderOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {needsWeekdays && (
        <fieldset className="task-form__weekdays" aria-describedby={errors.daysOfWeek ? 'task-weekdays-error' : undefined}>
          <legend>Дни недели</legend>
          <div className="weekdays-grid">
            {weekdayOptions.map((day) => {
              const checked = daysOfWeek.includes(day.value)

              return (
                <label className={`weekday-chip${checked ? ' weekday-chip--active' : ''}`} key={day.value}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => handleWeekdayToggle(day.value)}
                    aria-label={day.label}
                  />
                  <span>{day.label}</span>
                </label>
              )
            })}
          </div>
          {errors.daysOfWeek && (
            <p className="field-error" id="task-weekdays-error" role="alert">
              {errors.daysOfWeek}
            </p>
          )}
        </fieldset>
      )}

      <button className="button button--primary task-form__submit" type="submit">
        <span aria-hidden="true">＋</span> Добавить задачу
      </button>
    </form>
  )
}
