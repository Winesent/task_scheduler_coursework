import { NotificationBadge, RepeatRulePreview } from '@my-app/ui-library'
import { Link, useParams } from 'react-router-dom'

import { useTasks } from '../context/tasksContext'
import { formatDisplayDate, formatReminderLead, isTaskCompletedOnDate } from '../domain/schedule'

export function TaskDetailsPage() {
  const { taskId } = useParams<{ taskId: string }>()
  const { tasks, selectedDate, changeTaskCompletion, notificationsEnabled } = useTasks()
  const task = tasks.find((item) => item.id === taskId)

  if (!task) {
    return (
      <section className="panel stub-panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ЗАДАЧА НЕ НАЙДЕНА</p>
            <h2>Задача с идентификатором «{taskId}» не найдена</h2>
          </div>
        </div>
        <p className="stub-text">
          Возможно, задача была удалена или открыта неверная ссылка.
        </p>
        <Link className="inline-action-link" to="/">
          ← Вернуться к плану на день
        </Link>
      </section>
    )
  }

  const completed = isTaskCompletedOnDate(task, selectedDate)

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">КАРТОЧКА ЗАДАЧИ</p>
            <h2>{task.title}</h2>
          </div>
          <NotificationBadge count={completed ? 0 : 1} enabled={notificationsEnabled && !completed} />
        </div>

        <dl className="details-grid">
          <div>
            <dt>Время выполнения</dt>
            <dd>{task.time}</dd>
          </div>
          <div>
            <dt>Дата начала</dt>
            <dd>{formatDisplayDate(task.startDate)}</dd>
          </div>
          <div>
            <dt>Напоминание</dt>
            <dd>{formatReminderLead(task.reminderMinutes)}</dd>
          </div>
          <div>
            <dt>Статус на {formatDisplayDate(selectedDate)}</dt>
            <dd>{completed ? 'Выполнена' : 'Запланирована'}</dd>
          </div>
        </dl>

        <div className="details-actions">
          <button
            type="button"
            className="button button--primary"
            onClick={() => changeTaskCompletion(task.id, !completed, selectedDate)}
          >
            {completed ? 'Вернуть в план' : 'Отметить выполненной'}
          </button>
          <Link className="inline-action-link" to="/">
            ← Назад к расписанию
          </Link>
        </div>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">РЕГУЛЯРНЫЙ ПОВТОР</p>
            <h2>Правило повторения</h2>
          </div>
        </div>
        <RepeatRulePreview
          repeat={task.repeat}
          taskTitle={task.title}
          startDate={task.startDate}
          daysOfWeek={task.daysOfWeek}
          reminderMinutes={task.reminderMinutes}
        />
      </section>
    </div>
  )
}
