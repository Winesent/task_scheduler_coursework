export type RepeatMode = 'none' | 'daily' | 'weekdays' | 'weekly'

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

export interface Task {
  id: string
  title: string
  time: string
  startDate: string
  repeat: RepeatMode
  daysOfWeek: Weekday[]
  reminderMinutes: number
  completed: boolean
  completedDates?: string[]
}

export type NewTaskData = Omit<Task, 'id' | 'completed' | 'completedDates'>
