import { createContext, useContext } from 'react'

import { getWeekday } from '../domain/schedule'

import type {
  DeliveredNotification,
  NotificationPermissionState,
} from '../services/notifications'
import type { NewTaskData, Task } from '@my-app/ui-library'

export interface TasksContextValue {
  tasks: Task[]
  selectedDate: string
  setSelectedDate: (date: string) => void
  tasksForSelectedDate: Task[]
  addTask: (data: NewTaskData) => Task
  changeTaskCompletion: (taskId: string, completed: boolean, date?: string) => void
  notificationsEnabled: boolean
  setNotificationsEnabled: (enabled: boolean) => void
  notificationPermission: NotificationPermissionState
  requestPermission: () => Promise<NotificationPermissionState>
  deliveredNotifications: DeliveredNotification[]
  activeBanner: DeliveredNotification | null
  dismissBanner: () => void
  triggerTestNotification: () => void
}

export function createInitialTasks(baseDate: string): Task[] {
  const baseWeekday = getWeekday(baseDate)

  return [
    {
      id: 'task-1',
      title: 'Утренняя зарядка',
      time: '07:30',
      startDate: baseDate,
      repeat: 'daily',
      daysOfWeek: [],
      reminderMinutes: 15,
      completed: true,
      completedDates: [baseDate],
    },
    {
      id: 'task-2',
      title: 'Подготовить план на день',
      time: '08:15',
      startDate: baseDate,
      repeat: 'weekdays',
      daysOfWeek: [1, 2, 3, 4, 5],
      reminderMinutes: 15,
      completed: false,
      completedDates: [],
    },
    {
      id: 'task-3',
      title: 'Изучить TypeScript',
      time: '10:00',
      startDate: baseDate,
      repeat: 'none',
      daysOfWeek: [],
      reminderMinutes: 15,
      completed: false,
      completedDates: [],
    },
    {
      id: 'task-4',
      title: 'Обеденный перерыв',
      time: '13:00',
      startDate: baseDate,
      repeat: 'daily',
      daysOfWeek: [],
      reminderMinutes: 5,
      completed: false,
      completedDates: [],
    },
    {
      id: 'task-5',
      title: 'Позвонить другу',
      time: '18:30',
      startDate: baseDate,
      repeat: 'weekly',
      daysOfWeek: [baseWeekday],
      reminderMinutes: 30,
      completed: false,
      completedDates: [],
    },
  ]
}

export const TasksContext = createContext<TasksContextValue | null>(null)

export function useTasks(): TasksContextValue {
  const context = useContext(TasksContext)

  if (!context) {
    throw new Error('useTasks должен использоваться внутри TasksProvider')
  }

  return context
}
