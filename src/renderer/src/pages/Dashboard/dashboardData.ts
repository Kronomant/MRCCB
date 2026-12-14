export const MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro'
]

export interface DashboardSource {
  atendimentos: Atendimento[]
  prontuarios: Prontuario[]
  unities: Unity[]
  reunions: Reunion[]
}

export interface Totals {
  count: number
  markedReturned: number
  cash: number
  card: number
  clothes: number
  baskets: number
  basketCost: number
  unpricedBaskets: number
}

export interface UnityTotals extends Totals {
  id: string
  name: string
}

export const emptyTotals = (): Totals => ({
  count: 0,
  markedReturned: 0,
  cash: 0,
  card: 0,
  clothes: 0,
  baskets: 0,
  basketCost: 0,
  unpricedBaskets: 0
})

// Read the recorded calendar date without a UTC conversion moving it to another month.
export function calendarDate(value: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:$|T| )/.exec(value)
  if (!match) return null
  const [, y, m, d] = match
  const year = Number(y),
    month = Number(m) - 1,
    day = Number(d)
  const date = new Date(year, month, day)
  return date.getFullYear() === year && date.getMonth() === month && date.getDate() === day
    ? { year, month, day }
    : null
}

export function availableYears(atendimentos: Atendimento[], currentYear: number): number[] {
  return [
    ...new Set([
      currentYear,
      ...atendimentos.flatMap((a) => {
        const date = calendarDate(a.date)
        return date && date.year <= currentYear ? [date.year] : []
      })
    ])
  ].sort((a, b) => b - a)
}

export function expense(totals: Totals): number {
  return totals.cash + totals.card + totals.clothes + totals.basketCost
}

export function summarizeYear(
  source: DashboardSource,
  year: number,
  unity = 'all',
  now = new Date(),
  samePeriod = false
): YearSummary {
  const prontuarioMap = new Map(source.prontuarios.map((p) => [p.id, p.unityId]))
  const unityMap = new Map(source.unities.map((u) => [u.id, u.name]))
  const reunionMap = new Map(source.reunions.map((r) => [r.id, r]))
  const months = MONTHS.map(() => emptyTotals())
  const units = new Map<string, UnityTotals>(
    source.unities
      .filter((u) => unity === 'all' || unity === String(u.id))
      .map((u) => [String(u.id), { ...emptyTotals(), id: String(u.id), name: u.name }])
  )
  const total = emptyTotals()
  const limited = samePeriod || year === now.getFullYear()
  const lastMonth = limited ? now.getMonth() : 11
  const lastDay = limited ? Math.min(now.getDate(), new Date(year, lastMonth + 1, 0).getDate()) : 31
  let invalidDates = 0

  for (const atendimento of source.atendimentos) {
    const date = calendarDate(atendimento.date)
    if (!date) {
      invalidDates++
      continue
    }
    if (
      date.year !== year ||
      date.month > lastMonth ||
      (date.month === lastMonth && date.day > lastDay)
    )
      continue
    const unityId = prontuarioMap.get(atendimento.prontuarioId)
    const key = unityId !== undefined && unityMap.has(unityId) ? String(unityId) : 'unlinked'
    if (unity !== 'all' && key !== unity) continue
    if (!units.has(key)) units.set(key, { ...emptyTotals(), id: key, name: 'Sem casa vinculada' })
    const reunion = reunionMap.get(atendimento.reunionId)
    const basketQuantity = atendimento.foodBasketQuantity || 0
    const amounts: Totals = {
      count: 1,
      markedReturned: atendimento.devolvido ? 1 : 0,
      cash: atendimento.value || 0,
      card: atendimento.cardValue || 0,
      clothes: atendimento.clothesValue || 0,
      baskets: basketQuantity,
      basketCost: basketQuantity * (reunion?.basketValue ?? 0),
      unpricedBaskets: reunion ? 0 : basketQuantity
    }
    for (const target of [total, months[date.month], units.get(key)!]) {
      for (const field of Object.keys(amounts) as (keyof Totals)[]) target[field] += amounts[field]
    }
  }

  const elapsed = months.slice(0, lastMonth + 1)
  const max = Math.max(...elapsed.map((m) => m.count))
  const min = Math.min(...elapsed.map((m) => m.count))
  return {
    total,
    months,
    units: [...units.values()],
    lastMonth,
    lastDay,
    invalidDates,
    highestMonths: total.count ? elapsed.flatMap((m, i) => (m.count === max ? [i] : [])) : [],
    lowestMonths: total.count ? elapsed.flatMap((m, i) => (m.count === min ? [i] : [])) : []
  }
}

export interface YearSummary {
  total: Totals
  months: Totals[]
  units: UnityTotals[]
  lastMonth: number
  lastDay: number
  invalidDates: number
  highestMonths: number[]
  lowestMonths: number[]
}

export function percentageChange(current: number, previous: number): number | null {
  return previous === 0 ? null : ((current - previous) / previous) * 100
}
