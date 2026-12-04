import { RepeatRulePreview } from '@my-app/ui-library'
import { Link } from 'react-router-dom'

import { useTasks } from '../context/tasksContext'
import { formatDisplayDate, getNextOccurrenceDate, getTodayDateString } from '../domain/schedule'

export function RepeatsPage() {
  const { tasks } = useTasks()
  const today = getTodayDateString()
  const recurringTasks = tasks.filter((task) => task.repeat !== 'none')

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">РЕГУЛЯРНЫЕ ПОВТОРЫ</p>
            <h2>Повторяющиеся задачи <span className="count-badge">{recurringTasks.length}</span></h2>
          </div>
          <Link className="inline-action-link" to="/tasks/new">
            ＋ Создать повторяющуюся задачу
          </Link>
        </div>

        {recurringTasks.length === 0 ? (
          <p className="stub-text">
            Повторяющихся задач пока нет. Создайте задачу с повтором, чтобы увидеть её серию.
          </p>
        ) : (
          <div className="repeats-grid">
            {recurringTasks.map((task) => {
              const nextDate = getNextOccurrenceDate(task, today)

              return (
                <div key={task.id} className="repeat-item">
                  <RepeatRulePreview
                    repeat={task.repeat}
                    taskTitle={`${task.time} — ${task.title}`}
                    startDate={task.startDate}
                    daysOfWeek={task.daysOfWeek}
                    reminderMinutes={task.reminderMinutes}
                  />
                  <div className="repeat-item__footer">
                    <span className="repeat-item__next">
                      {nextDate ? `Ближайшее выполнение: ${formatDisplayDate(nextDate)}` : 'Нет ближайших дат'}
                    </span>
                    <Link className="inline-action-link" to={`/tasks/${task.id}`}>
                      Открыть задачу →
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
