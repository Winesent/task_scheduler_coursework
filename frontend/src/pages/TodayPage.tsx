import { TaskList } from '@my-app/ui-library'
import { Link } from 'react-router-dom'

import { DaySummary } from '../components/DaySummary'
import { useTasks } from '../context/tasksContext'
import { formatDisplayDate, getTodayDateString, shiftDate } from '../domain/schedule'

export function TodayPage() {
  const {
    selectedDate,
    setSelectedDate,
    tasksForSelectedDate,
    changeTaskCompletion,
    notificationsEnabled,
  } = useTasks()
  const todayDate = getTodayDateString()

  return (
    <div className="page-stack">
      <section className="panel date-toolbar" aria-label="Выбор даты расписания">
        <div>
          <p className="eyebrow">РАСПИСАНИЕ НА ДЕНЬ</p>
          <strong>{formatDisplayDate(selectedDate)}</strong>
        </div>
        <div className="date-toolbar__controls">
          <button
            type="button"
            className="secondary-button"
            onClick={() => setSelectedDate(shiftDate(selectedDate, -1))}
          >
            ← Вчера
          </button>
          <input
            type="date"
            aria-label="Дата расписания"
            className="date-input"
            value={selectedDate}
            onChange={(event) => {
              if (event.currentTarget.value) {
                setSelectedDate(event.currentTarget.value)
              }
            }}
          />
          <button
            type="button"
            className="secondary-button"
            onClick={() => setSelectedDate(todayDate)}
            disabled={selectedDate === todayDate}
          >
            Сегодня
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={() => setSelectedDate(shiftDate(selectedDate, 1))}
          >
            Завтра →
          </button>
        </div>
      </section>

      <DaySummary tasks={tasksForSelectedDate} notificationsEnabled={notificationsEnabled} />

      <section className="tasks-section">
        <div className="section-heading tasks-heading">
          <div>
            <p className="eyebrow">ШАГ ЗА ШАГОМ</p>
            <h2>Расписание <span className="count-badge">{tasksForSelectedDate.length}</span></h2>
          </div>
          <Link className="inline-action-link" to="/tasks/new">
            ＋ Добавить задачу
          </Link>
        </div>
        <TaskList
          tasks={tasksForSelectedDate}
          onTaskCompleteChange={(taskId, completed) => changeTaskCompletion(taskId, completed, selectedDate)}
        />
      </section>

      {tasksForSelectedDate.length > 0 && (
        <section className="panel stub-panel" aria-label="Быстрый переход к деталям задач">
          <div className="section-heading">
            <div>
              <p className="eyebrow">КАРТОЧКИ ЗАДАЧ</p>
              <h2>Детали и напоминания</h2>
            </div>
          </div>
          <ul className="task-links-list">
            {tasksForSelectedDate.map((task) => (
              <li key={task.id}>
                <Link to={`/tasks/${task.id}`} className="task-detail-link">
                  <span>{task.time} — {task.title}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
