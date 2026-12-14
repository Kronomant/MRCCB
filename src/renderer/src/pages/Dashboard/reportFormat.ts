import { expense, MONTHS, type Totals, type YearSummary } from './dashboardData'

export const money = (value: number): string =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const number = (value: number): string => value.toLocaleString('pt-BR')
export const costs = [
  { key: 'cash', label: 'Espécie' },
  { key: 'card', label: 'Cartão' },
  { key: 'basketCost', label: 'Cestas' },
  { key: 'clothes', label: 'Roupas' }
] as const

export function periodLabel(year: number, summary: YearSummary): string {
  return `01/01/${year} a ${String(summary.lastDay).padStart(2, '0')}/${String(summary.lastMonth + 1).padStart(2, '0')}/${year}`
}

export function exportReport(
  reports: { year: number; summary: YearSummary }[],
  house: string
): void {
  const rows: (string | number)[][] = [
    [
      'Visão',
      'Ano',
      'Período',
      'Casa de oração / mês',
      'Atendimentos',
      'Sem devolução',
      'Devolvidos',
      'Espécie (R$)',
      'Cartão (R$)',
      'Cestas (R$)',
      'Roupas (R$)',
      'Gasto total (R$)',
      'Quantidade de cestas',
      'Cestas sem preço conhecido'
    ]
  ]
  const append = (
    kind: string,
    year: number,
    summary: YearSummary,
    label: string,
    totals: Totals
  ): void => {
    rows.push([
      kind,
      year,
      periodLabel(year, summary),
      label,
      totals.count,
      totals.count - totals.markedReturned,
      totals.markedReturned,
      ...costs.map(({ key }) => totals[key].toFixed(2).replace('.', ',')),
      expense(totals).toFixed(2).replace('.', ','),
      totals.baskets,
      totals.unpricedBaskets
    ])
  }
  reports.forEach(({ year, summary }) => {
    append('Total', year, summary, house, summary.total)
    summary.months
      .slice(0, summary.lastMonth + 1)
      .forEach((month, i) => append('Mês', year, summary, MONTHS[i], month))
    summary.units.forEach((unit) => append('Casa de oração', year, summary, unit.name, unit))
  })
  const csv = rows
    .map((row) =>
      row
        .map((value) => {
          const text = String(value)
          const safe = typeof value === 'string' && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text
          return `"${safe.replace(/"/g, '""')}"`
        })
        .join(';')
    )
    .join('\r\n')
  const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `dashboard-${reports.map((r) => r.year).join('-vs-')}.csv`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
