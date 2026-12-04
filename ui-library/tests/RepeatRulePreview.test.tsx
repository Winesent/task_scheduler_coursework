import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'

import { RepeatRulePreview } from '../src/components/RepeatRulePreview'

describe('RepeatRulePreview', () => {
  test('показывает правило повтора, дату начала, дни недели и напоминание', () => {
    render(
      <RepeatRulePreview
        repeat="weekdays"
        taskTitle="Планёрка"
        startDate="2026-12-04"
        daysOfWeek={[1, 3, 5]}
        reminderMinutes={15}
      />,
    )
    expect(screen.getByText('По будням')).toBeInTheDocument()
    expect(screen.getByText('Планёрка')).toBeInTheDocument()
    expect(screen.getByText('Задача повторяется с понедельника по пятницу.')).toBeInTheDocument()
    expect(screen.getByText('Дата начала: 2026-12-04')).toBeInTheDocument()
    expect(screen.getByText('Дни: Пн, Ср, Пт')).toBeInTheDocument()
    expect(screen.getByText('Напоминание: за 15 мин.')).toBeInTheDocument()
  })

  test('работает без необязательных полей и при напоминании в момент начала', () => {
    render(<RepeatRulePreview repeat="none" reminderMinutes={0} />)
    expect(screen.getByText('Без повтора')).toBeInTheDocument()
    expect(screen.getByText('Однократная задача без автоматического повтора.')).toBeInTheDocument()
    expect(screen.getByText('Напоминание: в момент начала')).toBeInTheDocument()
  })
})
