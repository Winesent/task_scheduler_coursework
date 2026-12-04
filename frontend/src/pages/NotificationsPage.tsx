import { NotificationBadge } from '@my-app/ui-library'
import { Link } from 'react-router-dom'

import { useTasks } from '../context/tasksContext'
import { formatReminderLead, getTodayDateString } from '../domain/schedule'
import {
  formatTimeFromDate,
  getScheduledRemindersForDate,
  type NotificationPermissionState,
} from '../services/notifications'

const permissionLabels: Record<NotificationPermissionState, string> = {
  granted: 'Разрешены в браузере',
  denied: 'Отклонены пользователем',
  default: 'Разрешение ещё не запрошено',
  unsupported: 'Browser Notification API недоступен в этой среде',
}

export function NotificationsPage() {
  const {
    tasks,
    notificationsEnabled,
    setNotificationsEnabled,
    notificationPermission,
    requestPermission,
    deliveredNotifications,
    triggerTestNotification,
  } = useTasks()
  const today = getTodayDateString()
  const scheduledReminders = getScheduledRemindersForDate(tasks, today)

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ЦЕНТР НАПОМИНАНИЙ</p>
            <h2>Уведомления на сегодня</h2>
          </div>
          <NotificationBadge count={scheduledReminders.length} enabled={notificationsEnabled} />
        </div>

        <div className="notifications-controls">
          <div className="notifications-status-box">
            <strong>Статус Browser Notification API:</strong>{' '}
            <span>{permissionLabels[notificationPermission]}</span>
          </div>

          <div className="details-actions">
            <button
              type="button"
              className="button button--primary"
              onClick={() => setNotificationsEnabled(!notificationsEnabled)}
            >
              {notificationsEnabled ? 'Приостановить напоминания' : 'Включить напоминания'}
            </button>

            {notificationPermission !== 'granted' && notificationPermission !== 'unsupported' && (
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  void requestPermission()
                }}
              >
                Запросить разрешение браузера
              </button>
            )}

            <button
              type="button"
              className="secondary-button"
              onClick={triggerTestNotification}
            >
              Проверить уведомление сейчас
            </button>
          </div>

          {notificationPermission === 'denied' && (
            <p className="permission-note" role="status">
              Браузер запретил системные уведомления. Напоминания продолжат приходить как
              встроенные баннеры внутри приложения и фиксироваться в журнале ниже.
            </p>
          )}

          {notificationPermission === 'unsupported' && (
            <p className="permission-note" role="status">
              Текущий браузер или среда не поддерживает Notification API, поэтому используется
              встроенный центр уведомлений приложения.
            </p>
          )}
        </div>

        <p className="stub-text">
          Запланировано напоминаний по невыполненным задачам на сегодня: {scheduledReminders.length}.
        </p>

        {scheduledReminders.length === 0 ? (
          <p className="stub-text">На сегодня больше нет ожидающих напоминаний.</p>
        ) : (
          <ul className="task-links-list">
            {scheduledReminders.map((reminder) => (
              <li key={reminder.key} className="notification-row">
                <div>
                  <Link className="inline-action-link" to={`/tasks/${reminder.taskId}`}>
                    {reminder.taskTime} — {reminder.taskTitle}
                  </Link>
                  <div className="notification-row__meta">
                    {formatReminderLead(reminder.reminderMinutes)} · сработает в {formatTimeFromDate(reminder.triggerAt)}
                  </div>
                </div>
                <span className="notification-row__status">
                  {notificationsEnabled ? 'Запланировано' : 'На паузе'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel" aria-label="Журнал сработавших уведомлений">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ИСТОРИЯ СРАБАТЫВАНИЙ</p>
            <h2>Журнал уведомлений <span className="count-badge">{deliveredNotifications.length}</span></h2>
          </div>
        </div>

        {deliveredNotifications.length === 0 ? (
          <p className="stub-text">
            Пока ни одно напоминание не сработало в текущей сессии. Нажмите «Проверить уведомление сейчас»
            или дождитесь времени запланированной задачи.
          </p>
        ) : (
          <ul className="task-links-list">
            {deliveredNotifications.map((item) => (
              <li key={item.key} className="notification-row">
                <div>
                  <strong>{item.message}</strong>
                  <div className="notification-row__meta">
                    Время отправки: {item.firedAt}
                  </div>
                </div>
                <span className="notification-row__status">
                  {item.channel === 'browser' ? 'Браузер' : 'В приложении'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
