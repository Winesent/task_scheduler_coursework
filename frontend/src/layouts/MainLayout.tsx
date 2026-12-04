import { Link, Outlet } from 'react-router-dom'

import { AppNavigation } from '../components/AppNavigation'
import { useTasks } from '../context/tasksContext'
import { formatDisplayDate } from '../domain/schedule'

export function MainLayout() {
  const { selectedDate, activeBanner, dismissBanner } = useTasks()

  return (
    <main className="page-shell">
      <header className="page-header">
        <div className="brand-mark" aria-hidden="true">✓</div>
        <div>
          <p className="eyebrow">ВАШ ЛИЧНЫЙ ПЛАНИРОВЩИК</p>
          <h1>План на день</h1>
          <p className="page-subtitle">
            Планировщик задач с регулярными повторами и напоминаниями.
          </p>
        </div>
        <div className="date-pill" title={`Выбранная дата: ${selectedDate}`}>
          <span aria-hidden="true">◷</span> {formatDisplayDate(selectedDate)}
        </div>
      </header>

      <AppNavigation />

      {activeBanner && (
        <aside className="reminder-banner" role="status" aria-live="polite">
          <div className="reminder-banner__content">
            <strong>
              {activeBanner.channel === 'browser' ? 'Браузерное напоминание' : 'Напоминание в приложении'}
            </strong>
            <span>{activeBanner.message}</span>
          </div>
          <div className="reminder-banner__actions">
            <Link className="inline-action-link" to={`/tasks/${activeBanner.taskId}`}>
              Открыть задачу
            </Link>
            <button type="button" className="secondary-button" onClick={dismissBanner}>
              Закрыть
            </button>
          </div>
        </aside>
      )}

      <Outlet />

      <footer className="page-footer">
        Составлено с заботой о вашем времени
      </footer>
    </main>
  )
}
