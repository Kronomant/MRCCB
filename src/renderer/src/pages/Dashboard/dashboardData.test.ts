import { describe, expect, it } from 'vitest'
import {
  availableYears,
  calendarDate,
  expense,
  percentageChange,
  summarizeYear,
  type DashboardSource
} from './dashboardData'

const now = new Date(2026, 5, 14)
const attendance = (id: number, date: string, extra: Partial<Atendimento> = {}): Atendimento =>
  ({
    id,
    date,
    prontuarioId: 1,
    reunionId: 1,
    value: 100,
    cardValue: 25,
    clothesValue: 10,
    foodBasketQuantity: 2,
    devolvido: false,
    ...extra
  }) as Atendimento

const source = (atendimentos: Atendimento[]): DashboardSource => ({
  atendimentos,
  prontuarios: [
    { id: 1, unityId: 1 },
    { id: 2, unityId: 2 }
  ] as Prontuario[],
  unities: [
    { id: 1, name: 'Central' },
    { id: 2, name: 'Jardim' }
  ] as Unity[],
  reunions: [
    { id: 1, basketValue: 50 },
    { id: 2, basketValue: 80 }
  ] as Reunion[]
})

describe('histórico anual do dashboard', () => {
  it('inclui janeiro, limita o ano atual à data de hoje e mantém 12 meses', () => {
    const result = summarizeYear(
      source([
        attendance(1, '2026-01-01'),
        attendance(2, '2026-06-14'),
        attendance(3, '2026-06-15'),
        attendance(4, '2026-12-31'),
        attendance(5, '2025-12-31')
      ]),
      2026,
      'all',
      now
    )
    expect(result.total.count).toBe(2)
    expect(result.months).toHaveLength(12)
    expect(result.months[0].count).toBe(1)
    expect(result.lastMonth).toBe(5)
    expect(result.lowestMonths).toEqual([1, 2, 3, 4])
    expect(result.highestMonths).toEqual([0, 5])
  })

  it('reconcilia casas, meses, valores e marcações, usando o preço de cada reunião', () => {
    const result = summarizeYear(
      source([
        attendance(1, '2025-01-01', { devolvido: true }),
        attendance(2, '2025-12-31', { prontuarioId: 2, reunionId: 2 })
      ]),
      2025,
      'all',
      now
    )
    expect(result.total).toMatchObject({
      count: 2,
      markedReturned: 1,
      cash: 200,
      card: 50,
      clothes: 20,
      basketCost: 260
    })
    expect(expense(result.total)).toBe(530)
    expect(result.units.reduce((sum, unit) => sum + expense(unit), 0)).toBe(530)
    expect(result.months.reduce((sum, month) => sum + month.count, 0)).toBe(2)
    expect(result.lastMonth).toBe(11)
    const filtered = summarizeYear(
      source([attendance(1, '2025-01-01'), attendance(2, '2025-02-01', { prontuarioId: 2 })]),
      2025,
      '2',
      now
    )
    expect(filtered.total.count).toBe(1)
    expect(filtered.units.map((u) => u.name)).toEqual(['Jardim'])
  })

  it('compara o mesmo dia e mês nos dois anos, incluindo a regra de ano bissexto', () => {
    const data = source([attendance(1, '2025-06-14'), attendance(2, '2025-06-15')])
    expect(summarizeYear(data, 2025, 'all', now, true).total.count).toBe(1)
    expect(summarizeYear(data, 2025, 'all', now, false).total.count).toBe(2)
    expect(summarizeYear(data, 2025, 'all', new Date(2024, 1, 29), true).lastDay).toBe(28)
  })

  it('preserva registros sem vínculo e informa cestas cujo preço não pode ser recuperado', () => {
    const result = summarizeYear(
      source([
        attendance(1, '2025-02-10', { prontuarioId: 999, reunionId: 999, cardValue: undefined }),
        attendance(2, '2025-02-30')
      ]),
      2025,
      'all',
      now
    )
    expect(result.total).toMatchObject({ count: 1, card: 0, unpricedBaskets: 2 })
    expect(result.units.find((u) => u.id === 'unlinked')?.count).toBe(1)
    expect(result.invalidDates).toBe(1)
  })

  it('valida datas sem deslocamento de fuso, lista os anos reais e evita percentuais sem base', () => {
    expect(calendarDate('2026-01-01T00:00:00Z')).toEqual({ year: 2026, month: 0, day: 1 })
    expect(calendarDate('2025-02-29')).toBeNull()
    expect(calendarDate('invalid')).toBeNull()
    expect(
      availableYears([attendance(1, '2024-12-31'), attendance(2, '2027-01-01')], 2026)
    ).toEqual([2026, 2024])
    expect(percentageChange(5, 0)).toBeNull()
    expect(percentageChange(0, 5)).toBe(-100)
    expect(percentageChange(15, 10)).toBe(50)
    expect(summarizeYear(source([]), 2026, 'all', now).lowestMonths).toEqual([])
  })
})
