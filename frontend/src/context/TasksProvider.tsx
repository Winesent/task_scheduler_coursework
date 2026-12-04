import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

import { createInitialTasks, TasksContext } from './tasksContext'
import { getTasksForDate, getTodayDateString } from '../domain/schedule'
import {
  buildReminderKey,
  dispatchReminderNotification,
  getDueReminders,
  getNotificationPermission,
  getScheduledRemindersForDate,
  requestNotificationPermission,
  scheduleUpcomingReminders,
  type DeliveredNotification,
  type NotificationPermissionState,
  type ScheduledReminder,
} from '../services/notifications'
import {
  loadFiredNotificationKeys,
  loadNotificationSettings,
  loadTasks,
  saveFiredNotificationKeys,
  saveNotificationSettings,
  saveTasks,
} from '../services/storage'

import type { NewTaskData, Task } from '@my-app/ui-library'

export interface TasksProviderProps {
  children: ReactNode
}

export function TasksProvider({ children }: TasksProviderProps) {
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayDateString())
  const [tasks, setTasks] = useState<Task[]>(() => {
    const today = getTodayDateString()

    return loadTasks(createInitialTasks(today), today)
  })
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(
    () => loadNotificationSettings().enabled,
  )
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermissionState>(
    () => getNotificationPermission(),
  )
  const [deliveredNotifications, setDeliveredNotifications] = useState<DeliveredNotification[]>([])
  const [activeBanner, setActiveBanner] = useState<DeliveredNotification | null>(null)
  const firedKeysRef = useRef<Set<string>>(new Set(loadFiredNotificationKeys()))

  useEffect(() => {
    saveTasks(tasks)
  }, [tasks])

  useEffect(() => {
    saveNotificationSettings({ enabled: notificationsEnabled })
  }, [notificationsEnabled])

  const fireReminder = useCallback(
    (reminder: ScheduledReminder) => {
      if (firedKeysRef.current.has(reminder.key)) {
        return
      }

      firedKeysRef.current.add(reminder.key)
      saveFiredNotificationKeys([...firedKeysRef.current])

      const delivered = dispatchReminderNotification(reminder, notificationPermission, new Date())

      setDeliveredNotifications((current) => [delivered, ...current])
      setActiveBanner(delivered)
    },
    [notificationPermission],
  )

  useEffect(() => {
    if (!notificationsEnabled) {
      return undefined
    }

    const today = getTodayDateString()
    const now = new Date()
    const dueReminders = getDueReminders(tasks, today, now, firedKeysRef.current)
    const todayReminders = getScheduledRemindersForDate(tasks, today)

    const immediateTimer = dueReminders.length > 0
      ? setTimeout(() => {
        for (const reminder of dueReminders) {
          fireReminder(reminder)
        }
      }, 0)
      : undefined

    const cancelUpcoming = scheduleUpcomingReminders(
      todayReminders,
      now,
      firedKeysRef.current,
      fireReminder,
    )

    const intervalId = setInterval(() => {
      const checkDate = getTodayDateString()
      const checkNow = new Date()
      const due = getDueReminders(tasks, checkDate, checkNow, firedKeysRef.current)

      for (const reminder of due) {
        fireReminder(reminder)
      }
    }, 30_000)

    return () => {
      if (immediateTimer !== undefined) {
        clearTimeout(immediateTimer)
      }

      cancelUpcoming()
      clearInterval(intervalId)
    }
  }, [tasks, notificationsEnabled, fireReminder])

  const tasksForSelectedDate = useMemo(
    () => getTasksForDate(tasks, selectedDate),
    [tasks, selectedDate],
  )

  function addTask(data: NewTaskData): Task {
    const newTask: Task = {
      ...data,
      id: globalThis.crypto?.randomUUID?.() ?? `task-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      completed: false,
      completedDates: [],
    }

    setTasks((current) => [...current, newTask])

    return newTask
  }

  function changeTaskCompletion(taskId: string, completed: boolean, date: string = selectedDate) {
    setTasks((current) => current.map((task) => {
      if (task.id !== taskId) {
        return task
      }

      const existingDates = task.completedDates ?? (task.completed ? [task.startDate] : [])
      const nextDates = completed
        ? Array.from(new Set([...existingDates, date]))
        : existingDates.filter((item) => item !== date)

      const nextCompleted = task.repeat === 'none'
        ? completed
        : nextDates.includes(selectedDate)

      return {
        ...task,
        completed: nextCompleted,
        completedDates: nextDates,
      }
    }))
  }

  async function requestPermission(): Promise<NotificationPermissionState> {
    const result = await requestNotificationPermission()

    setNotificationPermission(result)

    return result
  }

  function dismissBanner() {
    setActiveBanner(null)
  }

  function triggerTestNotification() {
    const today = getTodayDateString()
    const now = new Date()
    const pendingTask = tasksForSelectedDate.find((task) => !task.completed) ?? tasks[0]

    const sampleReminder: ScheduledReminder = {
      key: buildReminderKey(
        pendingTask ? pendingTask.id : 'demo',
        today,
        pendingTask ? pendingTask.time : '12:00',
        pendingTask ? pendingTask.reminderMinutes : 0,
      ) + `:test:${now.getTime()}`,
      taskId: pendingTask ? pendingTask.id : 'demo',
      taskTitle: pendingTask ? pendingTask.title : 'Тестовое напоминание',
      taskTime: pendingTask ? pendingTask.time : '12:00',
      date: today,
      reminderMinutes: pendingTask ? pendingTask.reminderMinutes : 0,
      triggerAt: now,
      occurrenceAt: now,
    }

    const delivered = dispatchReminderNotification(sampleReminder, notificationPermission, now)

    setDeliveredNotifications((current) => [delivered, ...current])
    setActiveBanner(delivered)
  }

  return (
    <TasksContext.Provider
      value={{
        tasks,
        selectedDate,
        setSelectedDate,
        tasksForSelectedDate,
        addTask,
        changeTaskCompletion,
        notificationsEnabled,
        setNotificationsEnabled,
        notificationPermission,
        requestPermission,
        deliveredNotifications,
        activeBanner,
        dismissBanner,
        triggerTestNotification,
      }}
    >
      {children}
    </TasksContext.Provider>
  )
}
