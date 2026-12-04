import { TaskForm } from '@my-app/ui-library'
import { Link, useNavigate } from 'react-router-dom'

import { useTasks } from '../context/tasksContext'

import type { NewTaskData } from '@my-app/ui-library'

export function CreateTaskPage() {
  const { addTask, selectedDate, notificationsEnabled, notificationPermission } = useTasks()
  const navigate = useNavigate()

  function handleCreateTask(data: NewTaskData) {
    const createdTask = addTask(data)

    navigate(`/tasks/${createdTask.id}`)
  }

  return (
    <div className="page-stack">
      <section className="panel form-panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">НЕ УПУСТИТЕ ВАЖНОЕ</p>
            <h2>Новая задача</h2>
          </div>
          <span className="heading-symbol" aria-hidden="true">＋</span>
        </div>
        <TaskForm onSubmit={handleCreateTask} defaultDate={selectedDate} />
      </section>

      <section className="panel stub-panel" aria-label="Информация о напоминаниях">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ПЛАНИРОВЩИК НАПОМИНАНИЙ</p>
            <h2>Как сработает напоминание</h2>
          </div>
        </div>
        <p className="stub-text">
          Напоминание сработает автоматически за выбранное количество минут до времени задачи.
          {notificationsEnabled
            ? notificationPermission === 'granted'
              ? ' Браузерные уведомления разрешены и активны.'
              : ' Если браузерные уведомления не разрешены, сработает встроенное уведомление внутри приложения.'
            : ' Напоминания сейчас отключены в центре уведомлений.'}
        </p>
        <Link className="inline-action-link" to="/notifications">
          Перейти в центр уведомлений →
        </Link>
      </section>
    </div>
  )
}
