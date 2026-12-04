import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import { AppRoutes } from '../src/AppRoutes'
import { TasksProvider } from '../src/context/TasksProvider'

function renderWithRoute(initialEntry = '/') {
  return render(
    <TasksProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <AppRoutes />
      </MemoryRouter>
    </TasksProvider>,
  )
}

describe('MVP планировщика задач', () => {
  const originalNotification = globalThis.Notification

  beforeEach(() => {
    localStorage.clear()
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-12-04T09:00:00'))
  })

  afterEach(() => {
    jest.useRealTimers()
    globalThis.Notification = originalNotification
  })

  test('показывает план на выбранный день и пересчитывает расписание при смене даты', () => {
    renderWithRoute('/')
    expect(screen.getByRole('heading', { name: 'План на день' })).toBeInTheDocument()
    expect(screen.getByText('Утренняя зарядка')).toBeInTheDocument()
    expect(screen.getByText('Подготовить план на день')).toBeInTheDocument()
    expect(screen.getByText('1 из 5 задач выполнено')).toBeInTheDocument()
    expect(screen.getByText('Уведомления вкл.')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Завтра →' }))
    expect(screen.queryByText('Подготовить план на день')).not.toBeInTheDocument()
    expect(screen.queryByText('Изучить TypeScript')).not.toBeInTheDocument()
    expect(screen.getByText('Утренняя зарядка')).toBeInTheDocument()
    expect(screen.getByText('0 из 2 задач выполнено')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Сегодня' }))
    expect(screen.getByText('1 из 5 задач выполнено')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '← Вчера' }))
    expect(screen.getByText('Пока нет задач')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Дата расписания'), { target: { value: '2026-12-04' } })
    expect(screen.getByText('1 из 5 задач выполнено')).toBeInTheDocument()
  })

  test('выполняет основной сценарий создания задачи с датой, повтором и напоминанием и сохраняет в localStorage', () => {
    const firstRender = renderWithRoute('/')

    fireEvent.click(screen.getByRole('link', { name: 'Новая задача' }))
    expect(screen.getByRole('heading', { name: 'Новая задача' })).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Название задачи'), { target: { value: 'Созвон с командой' } })
    fireEvent.change(screen.getByLabelText('Время'), { target: { value: '11:20' } })
    fireEvent.change(screen.getByLabelText('Дата начала'), { target: { value: '2026-12-04' } })
    fireEvent.change(screen.getByLabelText('Повтор'), { target: { value: 'weekdays' } })
    fireEvent.change(screen.getByLabelText('Напоминание'), { target: { value: '5' } })
    fireEvent.click(screen.getByRole('button', { name: /Добавить задачу/ }))

    expect(screen.getByRole('heading', { name: 'Созвон с командой' })).toBeInTheDocument()
    expect(screen.getByText('11:20')).toBeInTheDocument()
    expect(screen.getByText('За 5 мин.')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('link', { name: 'Повторы' }))
    expect(screen.getByText('11:20 — Созвон с командой')).toBeInTheDocument()

    firstRender.unmount()

    renderWithRoute('/')
    expect(screen.getByText('Созвон с командой')).toBeInTheDocument()
  })

  test('обновляет отметку выполнения и сводку на главной странице', () => {
    renderWithRoute('/')
    fireEvent.click(screen.getByRole('checkbox', { name: 'Отметить задачу «Подготовить план на день» как выполненную' }))
    expect(screen.getByText('2 из 5 задач выполнено')).toBeInTheDocument()
  })

  test('обрабатывает отказ в браузерных уведомлениях и запускает встроенное напоминание по таймеру', async () => {
    const mockNotification = jest.fn()

    Object.defineProperty(mockNotification, 'permission', { value: 'default', configurable: true })
    Object.defineProperty(mockNotification, 'requestPermission', {
      value: jest.fn(async () => 'denied' as NotificationPermission),
    })
    Object.defineProperty(globalThis, 'Notification', {
      configurable: true,
      writable: true,
      value: mockNotification,
    })

    renderWithRoute('/notifications')
    expect(screen.getByRole('heading', { name: 'Уведомления на сегодня' })).toBeInTheDocument()

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Запросить разрешение браузера' }))
    })

    expect(screen.getByText(/Браузер запретил системные уведомления/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Проверить уведомление сейчас' }))
    expect(screen.getByText('Напоминание в приложении')).toBeInTheDocument()

    act(() => {
      jest.advanceTimersByTime(45 * 60_000)
    })

    expect(screen.getAllByText(/Изучить TypeScript/).length).toBeGreaterThanOrEqual(2)

    fireEvent.click(screen.getByRole('button', { name: 'Закрыть' }))
    fireEvent.click(screen.getByRole('button', { name: 'Приостановить напоминания' }))
    expect(screen.getByText('Уведомления выкл.')).toBeInTheDocument()
  })

  test('показывает сообщение, если задача по id не найдена, и страницу 404', () => {
    const missingTaskRender = renderWithRoute('/tasks/non-existent')

    expect(screen.getByRole('heading', { name: /не найдена/ })).toBeInTheDocument()
    missingTaskRender.unmount()

    renderWithRoute('/unknown-page')
    expect(screen.getByRole('heading', { name: 'Страница не найдена' })).toBeInTheDocument()
  })
})
