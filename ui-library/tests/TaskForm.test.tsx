import { describe, expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { TaskForm } from '../src/components/TaskForm'

describe('TaskForm', () => {
  test('показывает поля названия, времени, даты начала, повтора и напоминания', () => {
    render(<TaskForm onSubmit={jest.fn()} defaultDate="2026-12-04" />)
    expect(screen.getByLabelText('Название задачи')).toBeInTheDocument()
    expect(screen.getByLabelText('Время')).toBeInTheDocument()
    expect(screen.getByLabelText('Дата начала')).toHaveValue('2026-12-04')
    expect(screen.getByLabelText('Повтор')).toBeInTheDocument()
    expect(screen.getByLabelText('Напоминание')).toHaveValue('15')
  })

  test('показывает ошибку для пустого названия и некорректного времени', () => {
    const onSubmit = jest.fn()

    render(<TaskForm onSubmit={onSubmit} defaultDate="2026-12-04" />)
    fireEvent.change(screen.getByLabelText('Время'), { target: { value: '99:99' } })
    fireEvent.click(screen.getByRole('button', { name: /Добавить задачу/ }))
    expect(screen.getByText('Введите название задачи.')).toBeInTheDocument()
    expect(screen.getByText('Введите время в формате 00:00–24:00.')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  test('показывает ошибку при отсутствии времени и некорректной дате', () => {
    const onSubmit = jest.fn()

    render(<TaskForm onSubmit={onSubmit} defaultDate="2026-12-04" />)
    fireEvent.change(screen.getByLabelText('Название задачи'), { target: { value: 'Почитать' } })
    fireEvent.change(screen.getByLabelText('Дата начала'), { target: { value: '' } })
    fireEvent.click(screen.getByRole('button', { name: /Добавить задачу/ }))
    expect(screen.getByText('Укажите время выполнения.')).toBeInTheDocument()
    expect(screen.getByText('Укажите корректную дату начала.')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  test('валидирует выбор хотя бы одного дня недели при повторе раз в неделю', async () => {
    const user = userEvent.setup()
    const onSubmit = jest.fn()

    render(<TaskForm onSubmit={onSubmit} defaultDate="2026-12-04" />)
    await user.type(screen.getByLabelText('Название задачи'), 'Созвон')
    await user.type(screen.getByLabelText('Время'), '10:00')
    await user.selectOptions(screen.getByLabelText('Повтор'), 'weekly')
    expect(screen.getByRole('checkbox', { name: 'Пт' })).toBeChecked()

    await user.click(screen.getByRole('checkbox', { name: 'Пт' }))
    await user.click(screen.getByRole('button', { name: /Добавить задачу/ }))
    expect(screen.getByText('Выберите хотя бы один день недели.')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  test('передаёт очищенные данные с датой, днями недели и напоминанием и сбрасывает форму', async () => {
    const user = userEvent.setup()
    const onSubmit = jest.fn()

    render(<TaskForm onSubmit={onSubmit} defaultDate="2026-12-04" />)
    await user.type(screen.getByLabelText('Название задачи'), '  Купить хлеб  ')
    await user.type(screen.getByLabelText('Время'), '08:45')
    await user.selectOptions(screen.getByLabelText('Повтор'), 'weekdays')
    await user.selectOptions(screen.getByLabelText('Напоминание'), '5')
    await user.click(screen.getByRole('button', { name: /Добавить задачу/ }))

    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Купить хлеб',
      time: '08:45',
      startDate: '2026-12-04',
      repeat: 'weekdays',
      daysOfWeek: [1, 2, 3, 4, 5],
      reminderMinutes: 5,
    })
    expect(screen.getByLabelText('Название задачи')).toHaveValue('')
    expect(screen.getByLabelText('Время')).toHaveValue('')
    expect(screen.getByLabelText('Дата начала')).toHaveValue('2026-12-04')
    expect(screen.getByLabelText('Повтор')).toHaveValue('none')
    expect(screen.getByLabelText('Напоминание')).toHaveValue('15')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  test('позволяет выбрать ежедневный повтор', async () => {
    const user = userEvent.setup()

    render(<TaskForm onSubmit={jest.fn()} />)
    await user.selectOptions(screen.getByLabelText('Повтор'), 'daily')
    expect(screen.getByLabelText('Повтор')).toHaveValue('daily')
  })
})
